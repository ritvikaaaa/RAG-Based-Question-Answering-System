"""
Shared singleton services — imported by routes AND background tasks.
Centralising here eliminates the circular import in ingestion.py
and ensures a single VectorStore instance is shared everywhere.
"""
from app.core.config import settings
from app.services.embedder import EmbeddingService
from app.services.vector_store import VectorStore
from app.services.retriever import Retriever
from app.services.llm import LLMService

embedder = EmbeddingService(settings.EMBEDDING_MODEL_NAME)
vector_store = VectorStore(settings.VECTOR_STORE_PATH)
retriever = Retriever(embedder, vector_store)
llm = LLMService(api_key=settings.LLM_API_KEY, api_base=settings.LLM_API_BASE)