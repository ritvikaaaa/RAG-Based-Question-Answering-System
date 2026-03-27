from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    EMBEDDING_MODEL_NAME: str = "all-MiniLM-L6-v2"
    VECTOR_STORE_PATH: str = "data/vector_store"
    UPLOAD_DIR: str = "data/uploads"

    LLM_API_KEY: str | None = None
    LLM_API_BASE: str | None = None

    RATE_LIMIT: str = "5/minute"

    class Config:
        env_file = ".env"

settings = Settings()

