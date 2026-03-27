from pydantic import BaseModel, Field
from typing import List, Optional
 
 
class QueryRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    top_k: int = Field(default=3, ge=1, le=10)
    document_id: Optional[str] = Field(default=None, description="Restrict search to this document only")
 
 
class QueryResponse(BaseModel):
    answer: str
    similarity_scores: List[float]
    latency_ms: int
 