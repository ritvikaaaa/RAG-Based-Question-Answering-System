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

The NLP pipeline in your RAG system
Think of your project as a 4-stage NLP pipeline. Present it in this order — it flows naturally from raw text to intelligent answer.

# Stage 1 — Text Extraction & Preprocessing
* *File: loader.py, chunker.py*
This is the corpus preparation stage, foundational to any NLP system.

pdfplumber extracts raw text from unstructured PDF documents — handling real-world messy input is a classic NLP preprocessing challenge
The chunker uses regex-based sentence boundary detection — a simplified form of sentence segmentation, which is a core NLP task. It handles edge cases like abbreviations ("Dr.", "e.g.") and decimal numbers to avoid false splits
Overlapping chunks preserve inter-sentence context at boundaries — this is a deliberate design choice rooted in the NLP concept that meaning often spans multiple sentences

NLP terms to use: corpus construction, tokenization, sentence segmentation, text normalization

# Stage 2 — Semantic Embedding (the heart of it)
* *File: embedder.py*
This is where the deepest NLP happens.

Uses sentence-transformers with the all-MiniLM-L6-v2 model — a transformer-based model fine-tuned specifically for semantic textual similarity
Converts text into dense vector representations (384-dimensional embeddings) that encode meaning, not just keywords
normalize_embeddings=True ensures vectors lie on a unit sphere, making cosine similarity meaningful

This is the leap from traditional NLP to modern NLP. Old systems used TF-IDF (keyword frequency). Your system understands that "fees for B.Tech" and "cost of engineering program" mean the same thing — because the embeddings are close in vector space.
NLP terms to use: word embeddings, sentence embeddings, transformer models, semantic similarity, dense retrieval, representation learning

# Stage 3 — Semantic Retrieval
* *File: retriever.py, vector_store.py*

FAISS (Facebook AI Similarity Search) performs approximate nearest neighbour search over the embedding space — finding chunks whose meaning is closest to the query
Uses IndexFlatIP — inner product (dot product) search, which equals cosine similarity for normalized vectors
The score threshold (0.15) acts as a relevance filter — an NLP design decision to prevent the LLM from receiving semantically unrelated context

This is called Dense Passage Retrieval (DPR) in NLP literature — the same technique used by systems like Google's search and Meta's open-domain QA research.
NLP terms to use: dense retrieval, semantic search, vector similarity, nearest neighbour search, passage retrieval

# Stage 4 — Answer Generation with an LLM
* *File: llm.py*
This is conditional natural language generation — the system generates an answer conditioned on both the question and retrieved context.

Uses Llama 3.3 70B via Groq — a large language model trained on vast corpora with transformer architecture
The system prompt is a form of prompt engineering — a modern NLP technique to steer model behaviour without retraining
temperature=0.3 controls output stochasticity — lower = more deterministic, factual responses (appropriate for QA tasks)
The model performs reading comprehension — understanding the retrieved passages and synthesizing a coherent answer

NLP terms to use: natural language generation, large language models, prompt engineering, reading comprehension, conditional text generation, temperature sampling

The overall architecture — RAG
The entire system is an implementation of Retrieval-Augmented Generation (RAG), introduced by Meta AI in 2020. Frame it to your faculty like this:

"Traditional QA systems either retrieve documents or generate answers. RAG combines both — retrieve relevant passages using semantic search, then generate a grounded answer using an LLM. This grounds the model's output in actual document content, reducing hallucination."


Quick reference table for your presentation
NLP Concept Where in project  FileSentence segmentationChunker splits on sentence boundarieschunker.pyText normalizationRegex cleaning of abbreviationschunker.pySentence embeddingsall-MiniLM-L6-v2 transformerembedder.pySemantic similarityCosine similarity via FAISSvector_store.pyDense retrievalNearest neighbour searchretriever.pyRelevance filteringScore threshold cutoffretriever.pyPrompt engineeringSystem prompt designllm.pyNatural language generationLlama 3.3 answer synthesisllm.pyReading comprehensionLLM grounded in retrieved contextllm.pyRAG (full system)End-to-end pipelineAll files

One line to open your presentation with

"This system applies six distinct NLP techniques — from sentence segmentation and semantic embeddings to dense retrieval and large language model generation — to build a document question-answering system that understands meaning, not just keywords."

That framing will land well with an NLP faculty. It shows you understand why each component exists, not just what it does.