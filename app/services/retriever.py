from app.services.embedder import EmbeddingService
from app.services.vector_store import VectorStore

# Cosine similarity threshold (IndexFlatIP with normalized embeddings → range [-1, 1])
SCORE_THRESHOLD = 0.15


class Retriever:
    def __init__(self, embedder: EmbeddingService, vector_store: VectorStore):
        self.embedder = embedder
        self.vector_store = vector_store

    def retrieve(self, question, top_k=3, document_id=None):
        query_embedding = self.embedder.embed_texts([question])
        results = self.vector_store.search(query_embedding, top_k=top_k, document_id=document_id)

        print(f"[RETRIEVER DEBUG] type(results)={type(results)}, value={results}")

        # Guarantee results is always a plain list
        if not isinstance(results, list):
            print(f"[RETRIEVER DEBUG] WARNING: search() returned {type(results)}, forcing to []")
            results = []

        scores_str = ", ".join(f"{r['score']:.3f}" for r in results)
        print(f"[RETRIEVER] '{question[:60]}' → scores: [{scores_str}] (threshold={SCORE_THRESHOLD})"
              + (f" | filtered to doc={document_id[:8]}..." if document_id else " | no doc filter"))

        filtered = [r for r in results if r["score"] >= SCORE_THRESHOLD]

        if not filtered:
            print(f"[RETRIEVER] Nothing passed threshold — using best match as fallback")
            return results[:1] if results else []

        return filtered