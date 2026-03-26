# RAG-Based Question Answering System

A full-stack **Retrieval-Augmented Generation (RAG)** mini project that enables users to upload documents and ask questions whose answers are grounded strictly in the uploaded content.

The goal of this project is to demonstrate **end-to-end RAG system design** — covering document ingestion, semantic embeddings, vector retrieval, LLM-based answer generation, and a modern frontend interface.

---

## 🚀 Key Features

* Upload documents in **PDF** and **TXT** formats
* Background document ingestion and preprocessing
* Text chunking with overlap for better retrieval
* Embedding generation using Sentence Transformers
* Vector similarity search using **FAISS**
* Retrieval-Augmented answer generation using an LLM (Groq API)
* Query latency and similarity score tracking
* Clean, modern UI built with **Next.js** and **Tailwind CSS**

---

## 🧠 System Architecture

### Backend (FastAPI)

* **FastAPI** for API design and request handling
* **Pydantic** schemas for request validation
* **Background ingestion jobs** for document processing
* **Sentence-Transformers** for embedding generation
* **FAISS** as the vector store
* **Groq LLM (OpenAI-compatible API)** for answer generation
* **SlowAPI** for basic rate limiting

### Frontend (Next.js)

* **Next.js App Router**
* Chat-style interface for querying documents
* Document upload with progress feedback
* Visual display of similarity scores and query latency

---

## 🏗️ Project Structure

```
RAG-QA-SYS/
├── app/                      # Backend (FastAPI)
│   ├── api/                  # API routes
│   │   └── routes/
│   │       ├── documents.py
│   │       └── query.py
│   ├── background/           # Background ingestion jobs
│   │   └── ingestion.py
│   ├── core/                 # Core configuration
│   │   ├── config.py
│   │   └── rate_limiter.py
│   ├── schemas/              # Pydantic schemas
│   │   ├── document.py
│   │   └── query.py
│   ├── services/             # RAG pipeline components
│   │   ├── chunker.py
│   │   ├── embedder.py
│   │   ├── retriever.py
│   │   ├── vector_store.py
│   │   └── llm.py
│   ├── tests/                # Backend tests
│   │   └── test_api.py
│   └── main.py               # FastAPI entry point
│
├── frontend/                 # Frontend (Next.js)
│   ├── app/                  # App Router pages
│   ├── components/           # UI components
│   ├── hooks/                # Custom hooks
│   ├── lib/                  # Utilities
│   └── package.json
│
├── data/                     # Local persistence (gitignored)
│   ├── uploads/
│   └── vector_store/
│
├── docs/                     # Documentation
│   └── explanations.md
│
├── diagrams/                 # Architecture diagrams
├── requirements.txt
├── run.sh
├── .gitignore
└── README.md
```

---

## ⚙️ Setup Instructions

### 1️⃣ Backend Setup

```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\\Scripts\\activate
pip install -r requirements.txt
```

Create a `.env` file (do **not** commit this file):

```env
LLM_API_KEY=your_groq_api_key
LLM_API_BASE=https://api.groq.com/openai/v1
```

Run the backend:

```bash
python -m uvicorn app.main:app
```

Backend will be available at:

```
http://127.0.0.1:8000
```

---

### 2️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at:

```
http://localhost:3000
```

---

## 🔍 API Endpoints

### Upload Document

```
POST /documents/upload
```

* Accepts PDF and TXT files
* Documents are ingested asynchronously

### Query Document

```
POST /query/?question=<string>&top_k=<int>
```

Example response:

```json
{
  "answer": "string",
  "similarity_scores": [0.82, 0.76, 0.71],
  "latency_ms": 512
}
```

---

## 📊 Metrics Tracked

* **End-to-end query latency (milliseconds)**
* **Semantic similarity scores** from FAISS retrieval

These metrics are exposed to the frontend for transparency and evaluation.

---

## ⚠️ Observed Limitations

* Scanned PDFs without an embedded text layer cannot be processed.
* Such documents are detected and safely skipped during ingestion.

---

## 🎯 Design Decisions

* **Chunk size:** Moderate-sized chunks with overlap to balance retrieval accuracy and context
* **Vector store:** FAISS with inner-product similarity on normalized embeddings
* **LLM provider:** Groq for low-latency inference
* **No default RAG templates used** — the pipeline is implemented from first principles

---

## 📘 Project Note

This project was developed as a **mini project** with the objective of understanding real-world RAG system design rather than relying on abstracted frameworks.

The emphasis was placed on:

* Clear system separation
* Explainable retrieval behavior
* Practical engineering trade-offs
* Clean API and frontend integration
# RAG-Based-Question-Answering-System
