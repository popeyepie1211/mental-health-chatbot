# CalmQuest

CalmQuest is a mental-health chatbot for supportive conversations in Hinglish (Hindi and English). It pairs multilingual retrieval with local Llama inference and includes a Gemini fallback. The web app supports sign-in, saved conversations, and a guided breathing activity.

## How a chat message is answered

1. The Next.js frontend sends the signed-in user's message to Express. Express forwards the current message to the FastAPI service.
2. FastAPI embeds the message with LaBSE and searches a FAISS index of mental-health passages. When passages meet the retrieval threshold, it includes them in the prompt and asks the Llama model running in Ollama to respond in Hinglish.
3. If no passage meets the threshold, FastAPI sends the question to Google's Gemini API. Express saves the message and reply in MongoDB so the user can revisit the conversation.

## Run the model and FastAPI locally

These steps use PowerShell on Windows. You'll need Ollama, Python 3.12, and a Gemini API key. The current service checks for the key at startup, including when testing local generation.

### 1. Start Ollama and load the published model

Install and open [Ollama](https://ollama.com/download). If its background service is already running, go straight to the model command. Otherwise, start the service in one terminal and leave it open:

```powershell
ollama serve
```

In another terminal, download and try the model:

```powershell
ollama run hf.co/Qudsiya17/my-llama-gguf:Q4_K_M
```

The first run downloads the GGUF. Enter a prompt to test it, then type `/bye` to leave the chat. Keep the Ollama service running.

### 2. Prepare the Python service

From the project root, create a virtual environment and install the dependencies:

```powershell
cd llm
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirement.txt
```

Create or update `llm/.env` with your own key:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

FastAPI connects to Ollama at `http://127.0.0.1:11434/api/generate` by default. To use a different address, set `OLLAMA_URL`. The Docker Compose configuration sets it to the host's Ollama endpoint for you.

### 3. Start FastAPI and test generation

Run the following from `llm/` so the service can find `mental_health_faiss.index` and `mental_health_chunks.npy`:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

On first startup, Sentence Transformers downloads the LaBSE embedding model. Once Uvicorn reports that startup is complete, open [FastAPI's interactive documentation](http://localhost:8000/docs). Expand **POST /generate**, select **Try it out**, enter the following body, and select **Execute**:

```json
{
  "prompt": "Hinglish mein batao: exam se pehle nervous feel ho toh ek chhota break kaise loon?",
  "max_tokens": 100
}
```

A successful response contains `generated_text`. To exercise the retrieval and fallback path used by the app, try **POST /query** with the following body and inspect the `reply` field:

```json
{
  "question": "Exam ke stress ko kaise manage karun?",
  "top_k": 5
}
```

## Run the full web app

### One-command local demo

With the project dependencies installed, both environment files configured, and Ollama and MongoDB running, start all three application services from the project root:

```sh
npm run demo
```

Open [CalmQuest login](http://localhost:3000/login) once Next.js is ready and FastAPI reports application startup complete. Express runs on port 5000 and FastAPI on port 8000. The demo uses the local `calmquest_interview_demo` database unless you set `MONGO_URI` in your shell. Press **Ctrl+C** in that terminal to stop the three services.

### Start each service separately

Leave Ollama and FastAPI running. The web app also requires Node.js with npm and a running MongoDB instance.

1. In the project root, create or update the root `.env` with your MongoDB connection string and a private JWT signing secret. The example assumes MongoDB is running locally.

   ```dotenv
   MONGO_URI=mongodb://127.0.0.1:27017/calmquest
   JWT_SECRET=replace_with_a_long_random_secret
   PORT=5000
   ```

2. In a terminal at the project root, start Express:

   ```powershell
   npm ci
   npm start
   ```

3. In another terminal at the project root, start Next.js:

   ```powershell
   cd mental-health-chatbot-frontend
   npm ci
   npm run dev
   ```

4. Open [the web app](http://localhost:3000), register or sign in, and start a chat. The frontend defaults to Express on port 5000. Express calls FastAPI on port 8000.

## Dataset and fine-tuning

Qudsiya Siddique created the Hinglish dataset, fine-tuned both models, and published the Llama GGUF. Teammates worked on the frontend and database. The repository's `Combined_Data (2).json` contains 973 prompt–response pairs with the fields `prompt` and `output`. [Dataset on Kaggle](https://www.kaggle.com/datasets/qudsiyasiddique/mental-health-hinglish)

| Experiment | Training configuration | Saved evidence and outcome |
| --- | --- | --- |
| Mistral-7B-Instruct-v0.3 | 4-bit NF4 QLoRA, rank 64, 500 steps configured | `lora_adapter.zip` contains the trained adapter under `content/qlora_adapter/`. The merge was unsuccessful. |
| Llama-3.2-3B-Instruct | LoRA, rank 16, targeting `q_proj` and `v_proj` | `llama_lora_output.zip` contains checkpoints 400 and 500. The final trainer state records 500 completed steps. |

Only the Llama model was published, as `my_model-Q4_K_M.gguf`. The merge cell loads an adapter from `/content/lora_adapter`. The surviving records do not identify which checkpoint was copied into that directory before export. [Published model files](https://huggingface.co/Qudsiya17/my-llama-gguf/tree/main)

## Evaluation and intended use

The notebook selected the first 100 training examples for evaluation. Those examples overlap with training, so performance on unseen conversations remains unmeasured. An independent comparison would use fresh, deduplicated Hinglish prompts and identical generation settings for the original Llama model and the saved adapter, with retrieval and Gemini disabled.

CalmQuest is an educational project for exploring supportive conversation. Its clinical safety and effectiveness have not been evaluated.
