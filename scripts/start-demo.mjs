import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import concurrently from 'concurrently';

const root = fileURLToPath(new URL('../', import.meta.url));
const llm = path.join(root, 'llm');
const executable = process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python';
const python = ['.venv', 'venv']
  .map(name => path.join(name, executable))
  .find(candidate => existsSync(path.join(llm, candidate)));

if (!python) {
  console.error('Set up the Python environment in llm/ first. See README.md.');
  process.exit(1);
}

const { result } = concurrently([
  { name: 'fastapi', cwd: llm, command: `"${python}" -m uvicorn main:app --host 127.0.0.1 --port 8000` },
  {
    name: 'express', cwd: root, command: 'node server.js',
    env: { PORT: '5000', MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/calmquest_interview_demo' }
  },
  {
    name: 'frontend', cwd: path.join(root, 'mental-health-chatbot-frontend'),
    command: 'npm run dev -- --port 3000'
  }
], { killOthersOn: ['failure', 'success'] });

try {
  await result;
} catch {
  process.exitCode = 1;
}
