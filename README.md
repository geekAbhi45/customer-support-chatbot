# FDE Customer Support Executive Chatbot

Production-oriented starter project: React + Node/Express + MongoDB + Redis + RabbitMQ + OpenAI Responses API.

## Prerequisites
- Node.js 20+
- Docker Desktop
- An OpenAI API key

## 1. Configure environment

Copy:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
On Windows PowerShell:
```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```
Put your API key in `backend/.env`.

## 2. Start infrastructure
```bash
docker compose up -d mongo redis rabbitmq
```

## 3. Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

## 4. Run
Terminal 1:
```bash
cd backend
npm run dev
```
Terminal 2:
```bash
cd frontend
npm run dev
```
Open http://localhost:5173

## Demo user
The UI uses `demo-user-1`. Seed demo data:
```bash
cd backend
npm run seed
```

Try:
- "Where is my latest order?"
- "What is your return policy?"
- "Check order ORD-1001"
- "I want to talk to a human"

## Architecture
React -> Express -> Support Agent -> OpenAI Responses API
                         |-> MongoDB conversation history
                         |-> Redis session/cache
                         |-> Tool layer (orders/tickets)
                         |-> RabbitMQ async events

The LLM cannot access MongoDB directly. It can only request allow-listed tools; Node validates and executes them.
