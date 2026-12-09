import json
import logging
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import faiss
from sentence_transformers import SentenceTransformer
import numpy as np
from dotenv import load_dotenv
import os
import google.generativeai as genai  

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")


if not GEMINI_API_KEY:
    raise ValueError("❌ GEMINI_API_KEY not found. Make sure your .env file is in the same folder as main.py")

# --- Initialize Gemini client ---
genai.configure(api_key=GEMINI_API_KEY)
# --- Load FAISS index and embeddings ---
index = faiss.read_index("mental_health_faiss.index")
chunks = np.load("mental_health_chunks.npy", allow_pickle=True)
embedder = SentenceTransformer("sentence-transformers/LaBSE")

app = FastAPI()

# --- CORS setup ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace * with frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Constants ---
OLLAMA_API_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434/api/generate")
MODEL_NAME = "hf.co/Qudsiya17/my-llama-gguf:Q4_K_M"
CHAT_STYLE = (
    "Write one conversational paragraph in everyday Roman-script Hinglish, as three "
    "to five distinct sentences. Answer the latest message. You only have text: "
    "do not infer voice quality, diagnoses, motives or symptoms. Respect requests "
    "to listen without advice. Celebrate good news. For a practical request give "
    "steps that fit the user's constraints. Use at most one question and avoid slogans. "
    "Return JSON with three parts: opening (respond to the message), detail (add a "
    "specific, relevant sentence), and closing (finish naturally)."
)
# Separate dialogue turns show the style without mixing examples into the user's text.
DIALOGUE_EXAMPLES = [
    {"role": "user", "content": "Hi, pehli baar yahan aaya hoon."},
    {"role": "assistant", "content": '{"opening":"Hello!","detail":"Achha laga tumne hello bola.","closing":"Kis baare mein baat karna chahoge?"}'},
    {"role": "user", "content": "Meri team aaj jeet gayi!"},
    {"role": "assistant", "content": '{"opening":"Waah, badhaai!","detail":"Team ki jeet ki khushi hi alag hoti hai.","closing":"Tumhare liye sabse achha moment kaunsa tha?"}'},
    {"role": "user", "content": "Bas meri baat sun lo."},
    {"role": "assistant", "content": '{"opening":"Haan, main sun raha hoon.","detail":"Jo mann mein hai, apne shabdon mein batao.","closing":"Koi jaldi nahi hai."}'},
]
logger = logging.getLogger("uvicorn.error")

# --- Models ---
class GenerateRequest(BaseModel):
    prompt: str
    max_tokens: int = 100

class MessageRequest(BaseModel):
    user_id: str
    message: str
    top_k: int = Field(default=5, ge=1)

class QueryRequest(BaseModel):
    question: str
    top_k: int = Field(default=5, ge=1)

# --- Gemini API Function (new syntax) ---
def query_gemini(prompt: str):
    try:
        model = genai.GenerativeModel("gemini-2.5-flash", system_instruction=CHAT_STYLE)
        response = model.generate_content(prompt, request_options={"timeout": 30, "retry": None})
        return response.text.strip()
    except Exception as exc:
        logger.warning("Gemini fallback unavailable (%s). Trying Ollama.", type(exc).__name__)
       
        return None

# --- Search Chunks ---
def search_chunks(query_vector, top_k=7, threshold=0.30):
   
    scores, indices = index.search(np.array([query_vector]), min(top_k, index.ntotal))
    return [chunks[i] for i, score in zip(indices[0], scores[0])
            if i >= 0 and score >= threshold]

# --- Query Endpoint ---
@app.post("/query")
async def query_rag(request: QueryRequest):
    user_query = request.question.strip()

   
    q_vec = embedder.encode(user_query)
    relevant_chunks = search_chunks(q_vec, top_k=request.top_k)

    context = ""
    if relevant_chunks:
        context = "\n\n" + "\n\n".join(relevant_chunks)
    else:
        gemini_reply = query_gemini(user_query)
        if gemini_reply:
            logger.info("Chat provider: Gemini (no matching passages)")
            return {"reply": gemini_reply}

    system = (
        "You are CalmQuest. " + CHAT_STYLE
        + " Use only relevant details from the reference passages when provided." + context
    )
    payload = {
        "model": MODEL_NAME,
        "messages": [
            {"role": "system", "content": system},
            *DIALOGUE_EXAMPLES,
            {"role": "user", "content": user_query},
        ],
        "stream": False,
        "format": {
            "type": "object",
            "properties": {part: {"type": "string", "minLength": 1} for part in ("opening", "detail", "closing")},
            "required": ["opening", "detail", "closing"],
            "additionalProperties": False,
        },
        "options": {"temperature": 0.3, "num_predict": 384},
    }
    chat_url = OLLAMA_API_URL.rsplit("/", 1)[0] + "/chat"
    try:
        response = requests.post(chat_url, json=payload, timeout=(5, 180))
        response.raise_for_status()
        parts = json.loads(response.json()["message"]["content"])
        lines = [parts[key] for key in ("opening", "detail", "closing")]
        if not all(isinstance(line, str) and line.strip() for line in lines):
            raise ValueError("Incomplete reply")
        reply = " ".join(line.strip() if line.strip()[-1] in ".!?" else line.strip() + "." for line in lines)
    except (requests.RequestException, KeyError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="Ollama could not generate a reply.") from exc
    if not reply:
        raise HTTPException(status_code=502, detail="Ollama returned an empty reply.")
    logger.info("Chat provider: Ollama (%d matching passages)", len(relevant_chunks))
    return {"reply": reply}

# --- Chat-style endpoint ---
@app.post("/send-message")
async def send_message(request: MessageRequest):
    query_request = QueryRequest(question=request.message, top_k=request.top_k)
    result = await query_rag(query_request)
    return result

# --- Text generation endpoint ---
@app.post("/generate")
async def generate_text(request: GenerateRequest):
    payload = {
        "model": MODEL_NAME,
        "prompt": request.prompt,
        "max_tokens": request.max_tokens,
    }
    import requests
    try:
        response = requests.post(OLLAMA_API_URL, json=payload, stream=True)
        response.raise_for_status()
    except requests.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Error communicating with Ollama: {str(e)}")

    full_text = ""
    for line in response.iter_lines():
        if line:
            try:
                chunk = json.loads(line)
                full_text += chunk.get("response", "")
            except json.JSONDecodeError:
                continue
    return {"generated_text": full_text.strip()}

@app.get("/")
def read_root():
    return {"message": "FastAPI is running"}
