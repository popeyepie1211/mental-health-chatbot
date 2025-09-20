from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import json
import faiss
from sentence_transformers import SentenceTransformer
import numpy as np

# Load models and data
index = faiss.read_index("mental_health_faiss.index")
chunks = np.load("mental_health_chunks.npy", allow_pickle=True)
embedder = SentenceTransformer("sentence-transformers/LaBSE")

app = FastAPI()

# Add CORS middleware to allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "hf.co/Qudsiya17/my-llama-gguf:Q4_K_M"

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

def search_chunks(query_vector, top_k=5):
    D, I = index.search(np.array([query_vector]), top_k)
    results = [chunks[i] for i in I[0]]
    return results

@app.post("/query")
async def query_rag(request: QueryRequest):
    q_vec = embedder.encode(request.question)
    relevant_chunks = search_chunks(q_vec, request.top_k)
    context = "\n".join(relevant_chunks)
    prompt = f"""
    Tum ek mental health assistant ho. Tum sirf stress, anxiety, depression, relationship issues, self-confidence, coping strategies aur related mental health topics par madad karte ho. 
    Agar user kisi aur topic par sawaal pooche, jaise sports, finance, entertainment, ya general knowledge, toh tum politely bataoge ki tum sirf mental health par madad karte ho.

    Hamesha empathetic, supportive aur samajhdari ke saath jawab do.

    Yahan kuch context diya gaya hai:

{context}

User ka sawaal: {request.question}

Agar ye mental health se juda hai, toh structured answer do in sections:
1. Overview: Issue ko samjhao.
2. Effects & Risks: Agar handle na kiya toh kya ho sakta hai.
3. Coping Strategies: Practical steps ya tips.
4. Additional Advice: Extra suggestions ya warnings.

Agar ye mental health se related nahi hai, toh likho:
"Main sirf mental health se related madad karta hoon. Agar aapko kisi aur topic par madad chahiye toh kisi expert ya doosri jagah se salah lein."
"""

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "max_tokens": 300
    }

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

    # Return in format expected by frontend
    return {"reply": full_text.strip()}

@app.post("/send-message")
async def send_message(request: MessageRequest):
    # Convert to format expected by query_rag
    query_request = QueryRequest(question=request.message)
    result = await query_rag(query_request)
    return result

@app.get("/history/{user_id}")
async def get_history(user_id: str):
    # In a real app, you'd fetch history from a database
    # For now, return an empty array which is what the frontend expects
    return []

@app.post("/generate")
async def generate_text(request: GenerateRequest):
    payload = {
        "model": MODEL_NAME,
        "prompt": request.prompt,
        "max_tokens": request.max_tokens
    }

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