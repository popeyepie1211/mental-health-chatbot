from google import genai
import os
from dotenv import load_dotenv
from pathlib import Path

# --- Load API key from .env ---
env_path = Path(".env")  # adjust path if needed
load_dotenv(dotenv_path=env_path)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found in environment variables.")

# --- Initialize Gemini client ---
client = genai.Client(api_key=GEMINI_API_KEY)

# --- Test prompt ---
prompt = "Explain how AI works in a few words in Hinglish, friendly tone."

try:
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
    )
    print("=== Gemini Response ===")
    print(response.text)

except Exception as e:
    print(f"Error calling Gemini API: {str(e)}")
