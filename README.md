1)First install ollama , after installing ollama open terminal and run this command
```bash
ollama run hf.co/Qudsiya17/my-llama-gguf:Q4_K_M
```
2) After running the previuos command , in the same terminal run this command
```bash
ollama serve
```
3) in the project file , in the llm directory, first create virtual environment , then install requirement.txt file , then run this command
   ```bash
   uvicorn main:app --reload
   ```
4) This will download first vector model , then the server of fastapi will start.
5) To test fastapi go to this url
   ```bash
   http:localhost:8000\docs
   ```
   Test the api in generate endpoint
