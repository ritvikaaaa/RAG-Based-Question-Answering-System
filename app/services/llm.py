import httpx
from typing import List

SYSTEM_PROMPT = """You are a helpful, conversational assistant that answers questions based on provided document context.

Formatting rules — follow ALL of these strictly:
- Write naturally and conversationally, not like a report
- Keep answers concise and direct — lead with the answer, not a preamble
- For lists of 3 or more items, use a simple numbered list (1. 2. 3.) — never use * or - bullet syntax
- Never use markdown: no **bold**, no *italics*, no # headers, no --- dividers
- Never dump every detail; answer only what was asked
- Simple questions get simple answers — 1 to 3 sentences is usually enough
- If something is not in the context, say so plainly instead of guessing
- Do not start with phrases like "Based on the context..." or "According to the document..."""

NO_CONTEXT_REPLY = (
    "I couldn't find anything relevant to that question in the uploaded document. "
    "Try rephrasing or ask about something covered in the file."
)


class LLMService:
    def __init__(self, api_key: str, api_base: str):
        self.api_key = api_key
        self.api_base = (api_base or "").strip()

    async def generate_answer(self, question: str, contexts: List[str]) -> str:
        if not contexts:
            return NO_CONTEXT_REPLY

        user_message = (
            "Context from the document:\n"
            + "\n\n".join(contexts)
            + f"\n\nQuestion: {question}"
        )

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message}
            ],
            "temperature": 0.3,
            "stream": False,
        }

        try:
            async with httpx.AsyncClient(timeout=30) as client:
                response = await client.post(
                    f"{self.api_base}/chat/completions",
                    headers=headers,
                    json=payload
                )

            # ── DEBUG: print everything so we can see what Groq is actually returning ──
            print(f"[LLM DEBUG] status={response.status_code}")
            print(f"[LLM DEBUG] headers={dict(response.headers)}")
            print(f"[LLM DEBUG] body={response.text[:1000]}")
            # ─────────────────────────────────────────────────────────────────────────

            response.raise_for_status()

            raw_text = response.text
            try:
                data = response.json()
            except Exception as json_err:
                raise RuntimeError(
                    f"LLM API returned non-JSON. Error: {json_err}. "
                    f"Body: {raw_text[:300]}"
                )

            try:
                return data["choices"][0]["message"]["content"]
            except (KeyError, IndexError, TypeError) as parse_err:
                raise RuntimeError(
                    f"Unexpected LLM response shape ({parse_err}). Data: {str(data)[:300]}"
                )

        except (httpx.TimeoutException, httpx.ConnectError, httpx.RemoteProtocolError):
            raise RuntimeError("Could not reach the LLM API. Check your internet connection and try again.")
        except httpx.HTTPStatusError as e:
            status = e.response.status_code
            if status == 429:
                raise RuntimeError("LLM rate limit hit. Please wait a moment and retry.")
            elif status == 401:
                raise RuntimeError("Invalid LLM API key. Check your .env file.")
            else:
                raise RuntimeError(f"LLM API error {status}: {e.response.text[:200]}")
        except RuntimeError:
            raise
        except Exception as e:
            raise RuntimeError(f"Unexpected LLM error: {type(e).__name__}: {e}")