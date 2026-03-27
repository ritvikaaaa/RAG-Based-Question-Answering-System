import time
import traceback
from fastapi import APIRouter, Request, HTTPException
from app.core.rate_limiter import rate_limit_query
from app.core.dependencies import retriever, llm
from app.schemas.query import QueryRequest, QueryResponse

router = APIRouter()


@router.post("/", response_model=QueryResponse)
async def query_document(
    request: Request,
    body: QueryRequest,
):
    rate_limit_query(request)

    start_time = time.time()

    try:
        print(f"[ROUTE DEBUG] question={body.question!r} document_id={body.document_id!r}")

        results = retriever.retrieve(body.question, top_k=body.top_k, document_id=body.document_id)
        print(f"[ROUTE DEBUG] retrieve() returned {len(results)} results: {results}")

        contexts = [r["text"] for r in results]
        scores = [r["score"] for r in results]
        print(f"[ROUTE DEBUG] calling llm.generate_answer with {len(contexts)} contexts")

        answer = await llm.generate_answer(body.question, contexts)
        print(f"[ROUTE DEBUG] llm answered OK")

    except RuntimeError as e:
        print(f"[ROUTE DEBUG] RuntimeError: {e}")
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        print(f"[ROUTE DEBUG] Unexpected exception: {type(e).__name__}: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")

    latency_ms = int((time.time() - start_time) * 1000)

    return QueryResponse(
        answer=answer,
        similarity_scores=scores,
        latency_ms=latency_ms
    )