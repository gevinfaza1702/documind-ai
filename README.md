# 🧠 DocuMind AI

> **RAG-Powered Document Q&A System** — Upload documents, ask questions, get accurate answers with source citations.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS + CSS Variables |
| Backend | Python 3.11+, FastAPI |
| Embedding | sentence-transformers (all-MiniLM-L6-v2) |
| Vector DB | ChromaDB (persistent) |
| LLM | Google Gemini (gemini-2.0-flash) |
| Streaming | Server-Sent Events (SSE) |

## Quick Start

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Copy & edit environment config
copy ..\.env.example .env
# Edit .env → add your GEMINI_API_KEY

# Start server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### 3. Open App

Visit **http://localhost:5173** in your browser.

## Usage

1. **Set API Key** — Click ⚙️ Settings → enter your Gemini API key
2. **Upload Document** — Drag & drop or click to upload PDF/DOCX/TXT
3. **Ask Questions** — Type your question and get answers with source citations
4. **View Sources** — Click source cards to expand the relevant passages

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/documents/upload` | Upload document |
| GET | `/api/documents` | List documents |
| DELETE | `/api/documents/{id}` | Delete document |
| POST | `/api/chat` | Ask question (SSE stream) |
| GET | `/api/chat/sessions` | List sessions |
| GET | `/api/chat/sessions/{id}` | Get session |
| DELETE | `/api/chat/sessions/{id}` | Delete session |
