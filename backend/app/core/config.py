from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", case_sensitive=False)

    app_name: str = Field(default="GenAI-Powered Financial Fraud Detection and Investigation Assistant", alias="APP_NAME")
    app_env: str = Field(default="development", alias="APP_ENV")
    secret_key: str = Field(default="change-me", alias="SECRET_KEY")
    access_token_expire_minutes: int = Field(default=60 * 24, alias="ACCESS_TOKEN_EXPIRE_MINUTES")
    database_url: str = Field(default="sqlite:///./fraud_ai.db", alias="DATABASE_URL")
    cors_origins: str = Field(default="http://localhost:5173", alias="CORS_ORIGINS")
    demo_user_email: str = Field(default="analyst@bank.com", alias="DEMO_USER_EMAIL")
    demo_user_password: str = Field(default="ChangeMe123!", alias="DEMO_USER_PASSWORD")
    demo_user_name: str = Field(default="Fraud Analyst", alias="DEMO_USER_NAME")

    llm_provider: str = Field(default="openai", alias="LLM_PROVIDER")
    openai_api_key: str | None = Field(default=None, alias="OPENAI_API_KEY")
    openai_model: str = Field(default="gpt-4.1-mini", alias="OPENAI_MODEL")
    gemini_api_key: str | None = Field(default=None, alias="GEMINI_API_KEY")
    gemini_model: str = Field(default="gemini-2.0-flash", alias="GEMINI_MODEL")
    groq_api_key: str | None = Field(default=None, alias="GROQ_API_KEY")
    groq_model: str = Field(default="llama-3.1-8b-instant", alias="GROQ_MODEL")

    rag_knowledge_path: str = Field(default="rag/knowledge_base", alias="RAG_KNOWLEDGE_PATH")
    rag_index_path: str = Field(default="rag/index", alias="RAG_INDEX_PATH")
    rag_top_k: int = Field(default=4, alias="RAG_TOP_K")

    model_path: str = Field(default="ml/artifacts/fraud_model.joblib", alias="MODEL_PATH")
    scaler_path: str = Field(default="ml/artifacts/scaler.joblib", alias="SCALER_PATH")
    features_path: str = Field(default="ml/artifacts/feature_columns.json", alias="FEATURES_PATH")

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
