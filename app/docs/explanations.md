# RAG System – Design Explanations

This document explains the key design decisions made while building the Retrieval-Augmented Generation (RAG) system. The focus is on explaining *why* certain choices were made, what trade-offs were considered, and what limitations were observed during development.

---

## 1. Chunking Strategy

### Chunk Size Selection

The document text is split into chunks of **approximately 500 tokens with overlap**.

**Reasoning:**

* Smaller chunks improve retrieval precision but risk losing context.
* Larger chunks preserve context but reduce retrieval accuracy and increase noise.
* A mid-sized chunk (~500 tokens) provides a balance between semantic completeness and retrieval relevance.

### Overlap Usage

An overlap between consecutive chunks is used to ensure that important information spanning chunk boundaries is not lost.

**Why overlap matters:**

* Prevents truncation of sentences or ideas
* Improves answer quality for questions referencing transitions between sections

This chunking strategy was chosen empirically after testing smaller (200–300 token) and larger (800+ token) chunks, where retrieval quality was observed to degrade.

---

## 2. Embedding and Vector Store Design

### Embedding Model

Sentence-level embeddings are generated using a **Sentence Transformer** model.

**Rationale:**

* Produces dense semantic representations suitable for similarity search
* Efficient enough for local inference
* Well-suited for document-level semantic retrieval

### Vector Store Choice

FAISS was selected as the vector database.

**Reasons for choosing FAISS:**

* Lightweight and fast for local development
* No external service dependency
* Supports efficient similarity search on high-dimensional vectors

Inner-product similarity is used on normalized embeddings to approximate cosine similarity.

---

## 3. Retrieval Strategy

For each user query:

1. The query is embedded using the same embedding model as the documents
2. Top-*k* most similar chunks are retrieved from FAISS
3. Retrieved chunks are passed as context to the LLM

This ensures that the language model generates answers grounded in the retrieved document content rather than relying on parametric knowledge alone.

---

## 4. Observed Retrieval Failure Case

One observed failure case involves **documents with very little extractable text**, particularly scanned PDFs without an embedded text layer.

**What happens:**

* The PDF loader extracts minimal or no text
* Chunking produces empty or near-empty chunks
* Retrieval returns low-similarity results

**Mitigation:**

* Such documents are detected during ingestion
* A warning is logged and the document is skipped gracefully

This limitation was intentionally not masked, as it reflects a real-world constraint of text-based RAG systems without OCR.

---

## 5. Metric Tracked

### Query Latency

The primary metric tracked is **end-to-end query latency**, measured in milliseconds.

This includes:

* Query embedding generation
* Vector similarity search
* LLM inference time

**Why latency was chosen:**

* Directly impacts user experience
* Useful for comparing different retrieval parameters (e.g., top-k)
* Simple yet informative performance indicator

Latency is returned in the API response and displayed in the frontend for transparency.

---

## 6. Design Philosophy

* No default RAG templates were used
* Each component (chunking, embedding, retrieval, generation) was implemented explicitly
* Emphasis was placed on clarity, modularity, and explainability

The system was built as a **mini project** with the goal of understanding practical RAG system design rather than optimizing for scale or production deployment.

---

## 7. Summary

This RAG system demonstrates a complete, minimal, and explainable pipeline for document-grounded question answering. The design choices reflect real-world trade-offs between accuracy, performance, and system simplicity, making it suitable as a learning-focused applied AI project.
