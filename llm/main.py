import json
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import faiss
from sentence_transformers import SentenceTransformer
import numpy as np
from dotenv import load_dotenv
from pathlib import Path
import os
import google.generativeai as genai  # New Gemini client

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Safety check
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
def query_gemini(prompt: str, max_tokens: int = 300, temperature: float = 0.7):
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception:
        # The local service can still answer when the external provider is unavailable.
        return None

# --- Search Chunks ---
def search_chunks(query_vector, top_k=7, threshold=0.30):
    # The bundled IndexFlatIP ranks passages by inner product (higher is closer).
    scores, indices = index.search(np.array([query_vector]), min(top_k, index.ntotal))
    return [chunks[i] for i, score in zip(indices[0], scores[0])
            if i >= 0 and score >= threshold]

# --- Query Endpoint ---
@app.post("/query")
async def query_rag(request: QueryRequest):
    user_query = request.question.strip()

    # Encode and search context
    q_vec = embedder.encode(user_query)
    relevant_chunks = search_chunks(q_vec, top_k=request.top_k)

    context = ""
    if relevant_chunks:
        context = "\n\n" + "\n\n".join(relevant_chunks)
    else:
        gemini_reply = query_gemini(
            "Reply directly in natural Roman-script Hinglish in two or three sentences. "
            "For mental health questions be supportive and avoid diagnoses.\n\n" + user_query
        )
        if gemini_reply:
            return {"reply": gemini_reply}

    system = (
        "You are CalmQuest. Speak directly to the person in warm, natural Roman-script "
        "Hinglish. Write a short conversational reply in your own words. Acknowledge "
        "the specific feeling, then offer one relevant, manageable suggestion. "
        "Avoid headings, speaker labels, diagnoses and promises. Use only relevant "
        "details from the reference passages when provided." + context
    )
    payload = {
        "model": MODEL_NAME,
        "system": system,
        "prompt": user_query,
        "stream": False,
        "options": {"temperature": 0.4, "num_predict": 180},
    }
    try:
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=(5, 180))
        response.raise_for_status()
        reply = response.json()["response"].strip()
    except (requests.RequestException, KeyError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="Ollama could not generate a reply.") from exc
    if not reply:
        raise HTTPException(status_code=502, detail="Ollama returned an empty reply.")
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
