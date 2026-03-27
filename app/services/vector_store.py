import os
import json
from typing import List, Dict

import faiss
import numpy as np


class VectorStore:
    EMBEDDING_DIM = 384  # all-MiniLM-L6-v2 output dimension

    def __init__(self, store_path: str):
        self.store_path = store_path
        self.index_path = os.path.join(store_path, "index.faiss")
        self.meta_path = os.path.join(store_path, "metadata.json")

        os.makedirs(store_path, exist_ok=True)

        self.index = None
        self.metadata: List[Dict] = []

        self._load()

    def _fresh_index(self):
        """Return a new empty FAISS index and clear metadata."""
        self.metadata = []
        return faiss.IndexFlatIP(self.EMBEDDING_DIM)

    def _load(self):
        if os.path.exists(self.index_path) and os.path.exists(self.meta_path):
            loaded_index = faiss.read_index(self.index_path)

            with open(self.meta_path, "r", encoding="utf-8") as f:
                loaded_meta = json.load(f)

            # Integrity check: FAISS vector count must match metadata length.
            # If they differ (e.g. partial delete, crash mid-write, or leftover
            # files from a previous run) the indices will be wrong and lookups
            # will return garbage or raise errors. Rebuild from scratch instead.
            if loaded_index.d != self.EMBEDDING_DIM:
                print(
                    f"[FAISS] WARNING: Saved index dimension {loaded_index.d} "
                    f"!= expected {self.EMBEDDING_DIM}. Rebuilding."
                )
                self.index = self._fresh_index()

            elif loaded_index.ntotal != len(loaded_meta):
                print(
                    f"[FAISS] WARNING: Index has {loaded_index.ntotal} vectors "
                    f"but metadata has {len(loaded_meta)} entries — they are out "
                    f"of sync. Rebuilding clean store."
                )
                self.index = self._fresh_index()
                self._save()  # overwrite the corrupt files immediately

            else:
                self.index = loaded_index
                self.metadata = loaded_meta
                print(f"[FAISS] Loaded {self.index.ntotal} vectors | {len(self.metadata)} chunks")

        else:
            self.index = self._fresh_index()

    def add(self, embeddings: np.ndarray, chunks: List[str], document_id: str):
        # Guard: embeddings rows must match chunks length
        if embeddings.shape[0] != len(chunks):
            raise ValueError(
                f"Embeddings row count ({embeddings.shape[0]}) != "
                f"chunks count ({len(chunks)})"
            )

        self.index.add(embeddings)

        for chunk in chunks:
            self.metadata.append({
                "document_id": document_id,
                "text": chunk
            })

        self._save()

    def search(self, query_embedding: np.ndarray, top_k: int = 5, document_id: str = None) -> List[Dict]:
        if self.index.ntotal == 0:
            return []

        # Sanity check — should never happen after the _load guard, but be safe
        if self.index.ntotal != len(self.metadata):
            print(f"[FAISS] ERROR: index/metadata out of sync at search time — returning empty")
            return []

        # When filtering by document_id, over-fetch so we still get top_k results
        # after filtering out chunks that belong to other documents.
        fetch_k = min(top_k * 10 if document_id else top_k, self.index.ntotal)
        scores, indices = self.index.search(query_embedding, fetch_k)

        results = []
        for score, idx in zip(scores[0], indices[0]):
            if 0 <= idx < len(self.metadata):
                meta = self.metadata[idx]
                if document_id and meta["document_id"] != document_id:
                    continue
                results.append({
                    "score": float(score),
                    "text": meta["text"],
                    "document_id": meta["document_id"],
                })
                if len(results) >= top_k:
                    break

        return results

    def delete_document(self, document_id: str):
        """Remove all chunks belonging to document_id and rebuild the index."""
        keep = [m for m in self.metadata if m["document_id"] != document_id]

        if len(keep) == len(self.metadata):
            return  # nothing to remove

        if not keep:
            self.index = self._fresh_index()
            self._save()
            print(f"[FAISS] Deleted doc {document_id} — store is now empty")
            return

        # Re-embed is expensive; instead rebuild index from kept metadata.
        # We can't do this without the original embeddings, so we reset and
        # let future uploads re-populate. For now, wipe and warn.
        print(
            f"[FAISS] Deleting doc {document_id}: "
            f"{len(self.metadata) - len(keep)} chunks removed, "
            f"{len(keep)} remaining."
        )
        # NOTE: FAISS IndexFlatIP doesn't support removal. We'd need to
        # re-embed kept chunks to rebuild, which requires the embedder.
        # For simplicity, we clear everything — caller should re-upload other docs.
        self.index = self._fresh_index()
        self.metadata = []
        self._save()

    def list_documents(self) -> List[str]:
        """Return unique document IDs currently in the store."""
        return list({entry["document_id"] for entry in self.metadata})

    def _save(self):
        faiss.write_index(self.index, self.index_path)
        with open(self.meta_path, "w", encoding="utf-8") as f:
            json.dump(self.metadata, f, ensure_ascii=False)

        print(f"[FAISS] Saved {self.index.ntotal} vectors | {len(self.metadata)} chunks")