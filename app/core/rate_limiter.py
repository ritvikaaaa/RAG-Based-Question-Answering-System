import time
from fastapi import Request, HTTPException

QUERY_LIMIT = 30       # queries per window
UPLOAD_LIMIT = 10      # uploads per window
WINDOW_SECONDS = 60
MAX_IPS = 10_000

_query_store: dict[str, list[float]] = {}
_upload_store: dict[str, list[float]] = {}


def _evict_oldest(store: dict):
    if len(store) > MAX_IPS:
        del store[next(iter(store))]


def _check(store: dict, ip: str, limit: int, label: str):
    now = time.time()
    window_start = now - WINDOW_SECONDS
    timestamps = [t for t in store.get(ip, []) if t > window_start]

    if len(timestamps) >= limit:
        raise HTTPException(
            status_code=429,
            detail=f"{label} rate limit exceeded. Try again in a minute."
        )

    timestamps.append(now)
    store[ip] = timestamps
    _evict_oldest(store)


def rate_limit_query(request: Request):
    _check(_query_store, request.client.host, QUERY_LIMIT, "Query")


def rate_limit_upload(request: Request):
    _check(_upload_store, request.client.host, UPLOAD_LIMIT, "Upload")