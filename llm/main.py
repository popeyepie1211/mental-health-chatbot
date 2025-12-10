import json
import requests

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import faiss
from sentence_transformers import SentenceTransformer
import numpy as np
from dotenv import load_dotenv
from pathlib import Path
import os
import google.generativeai as genai
 # New Gemini client

# --- Load environment variables ---
# ✅ Fix: load .env from current directory instead of hardcoding "llm"
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# ✅ Safety check: ensure key is loaded
if not GEMINI_API_KEY:
    raise ValueError("❌ GEMINI_API_KEY not found. Make sure your .env file is in the same folder as main.py")

# --- Initialize Gemini client ---
# ✅ Fix: client initialization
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
OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "hf.co/Qudsiya17/my-llama-gguf:Q4_K_M"

# --- Models ---
class GenerateRequest(BaseModel):
    prompt: str
    max_tokens: int = 100

class MessageRequest(BaseModel):
    user_id: str
    message: str
    top_k: int = 5

class QueryRequest(BaseModel):
    question: str
    top_k: int = 5

# --- Gemini API Function (new syntax) ---
def query_gemini(prompt: str, max_tokens: int = 300, temperature: float = 0.7):
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error contacting Gemini API: {str(e)}"

# --- Search Chunks ---
def search_chunks(query_vector, top_k=7, threshold=0.15):
    D, I = index.search(np.array([query_vector]), top_k)
    results = []
    for i, dist in zip(I[0], D[0]):
        similarity = 1 - dist
        if similarity >= threshold:
            results.append(chunks[i])
    return results

# --- Query Endpoint ---
@app.post("/query")
async def query_rag(request: QueryRequest):
    user_query = request.question.strip()

    # Encode and search context
    q_vec = embedder.encode(user_query)
    relevant_chunks = search_chunks(q_vec, top_k=request.top_k, threshold=0.15)

    # If relevant context found — use RAG (LLaMA model)
    if relevant_chunks:
        context = "\n\n".join(relevant_chunks)
        prompt = f"""
Tum ek empathetic aur knowledgeable mental health chatbot ho. 
Sirf niche diye gaye context par based jawab do, hallucination mat karo.

Context:
{context}

User ka sawaal: {user_query}

Answer likhte waqt dhyaan rakho:
- Hinglish mein likho (friendly and natural tone)
- 3–5 sentences banao
- Har paragraph ek alag point explain kare (Overview, Risks, Coping, Advice)
- Motivational aur supportive tone rakho
- Avoid bullet points or lists
Do not include information outside the provided context.
Har paragraph ko alag heading ke bina ek coherent point par focus kare.
Now write a detailed, natural response:
"""

        payload = {
            "model": MODEL_NAME,
            "prompt": prompt,
            "max_tokens": 500
        }

        import requests
        try:
            response = requests.post(OLLAMA_API_URL, json=payload, stream=False)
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
        return {"reply": full_text.strip()}

    # --- Fallback: use Gemini for any topic (mental or general) ---
    gemini_prompt = f"""
Tum ek expert AI ho jo accurate aur safe jawab deta hai bina hallucination ke.
Agar sawaal mental health ka hai — empathetic aur supportive tone mein likho.
Agar general topic hai (science, daily life, relationships, etc.) — informative aur friendly tone mein likho.
Answer hamesha 3–5 sentences mein likho (ek line nahi).
Each paragraph should flow naturally jaise ek real human conversation.
Galat information mat do, sirf verified facts aur balanced explanation likho.
If context is available, consider it; otherwise, provide a general answer.
Use Hinglish — easy to read and emotionally engaging.

User ka sawaal:
{user_query}
"""

    gemini_reply = query_gemini(gemini_prompt)
    return {"reply": gemini_reply}

# --- Chat-style endpoint ---
@app.post("/send-message")
async def send_message(request: MessageRequest):
    query_request = QueryRequest(question=request.message)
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