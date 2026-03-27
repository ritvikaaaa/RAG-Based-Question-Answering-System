from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.documents import router as documents_router
from app.api.routes.query import router as query_router

app = FastAPI(
    title="RAG-Based Question Answering System",
    description="Upload documents and ask questions using Retrieval-Augmented Generation",
    version="1.0.0"
)

# CORS — allow_credentials=True + allow_origins=["*"] is rejected by browsers.
# Use explicit origin for local dev; expand for production deployment.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)

# Routers
app.include_router(documents_router, prefix="/documents", tags=["Documents"])
app.include_router(query_router, prefix="/query", tags=["Query"])

@app.get("/")
def health_check():
    return {
        "status": "running",
        "message": "RAG QA System is live, Sir"
    }