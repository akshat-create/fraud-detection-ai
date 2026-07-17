from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.core.config import get_settings


@dataclass
class LLMResult:
    text: str
    provider: str
    grounded_context: list[dict[str, Any]]


class LLMService:
    def __init__(self) -> None:
        self.settings = get_settings()

    def _openai_client(self):
        if not self.settings.openai_api_key:
            return None
        try:
            from openai import OpenAI

            return OpenAI(api_key=self.settings.openai_api_key)
        except Exception:
            return None

    def _gemini_client(self):
        if not self.settings.gemini_api_key:
            return None
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI

            return ChatGoogleGenerativeAI(
                model=self.settings.gemini_model,
                google_api_key=self.settings.gemini_api_key,
                temperature=0.2,
            )
        except Exception:
            return None

    def _groq_client(self):
        if not self.settings.groq_api_key:
            return None
        try:
            from openai import OpenAI
            return OpenAI(
                api_key=self.settings.groq_api_key,
                base_url="https://api.groq.com/openai/v1"
            )
        except Exception:
            return None

    def generate(self, prompt: str, system_prompt: str | None = None) -> str:
        provider = self.settings.llm_provider.lower()
        if provider == "openai":
            client = self._openai_client()
            if client:
                completion = client.chat.completions.create(
                    model=self.settings.openai_model,
                    messages=[
                        {"role": "system", "content": system_prompt or "You are a careful fraud investigation assistant."},
                        {"role": "user", "content": prompt},
                    ],
                    temperature=0.2,
                )
                return completion.choices[0].message.content or ""
        if provider == "gemini":
            client = self._gemini_client()
            if client:
                response = client.invoke((system_prompt or "You are a careful fraud investigation assistant.") + "\n\n" + prompt)
                return getattr(response, "content", str(response))
        if provider == "groq":
            client = self._groq_client()
            if client:
                completion = client.chat.completions.create(
                    model=self.settings.groq_model,
                    messages=[
                        {"role": "system", "content": system_prompt or "You are a careful fraud investigation assistant."},
                        {"role": "user", "content": prompt},
                    ],
                    temperature=0.2,
                )
                return completion.choices[0].message.content or ""
        return self._fallback_response(prompt, system_prompt)

    def _fallback_response(self, prompt: str, system_prompt: str | None = None) -> str:
        if "customer email" in prompt.lower():
            return "Dear Customer, we detected unusual activity on your account and have placed the transaction under review. Please contact support to confirm recent activity."
        if "sar" in prompt.lower():
            return "Suspicious Activity Report: The transaction shows elevated risk indicators including unusual amount, context mismatch, and potential account takeover signals."
        return (
            "Based on the transaction evidence and supporting policy context, the activity is suspicious because it deviates from the customer's historical behavior, "
            "occurs under elevated risk conditions, and matches common fraud patterns."
        )

    def build_investigation_prompt(self, payload: dict[str, Any], retrieved_context: list[dict[str, Any]] | None = None) -> str:
        context_text = "\n\n".join(f"Source {i+1}: {item.get('text', '')}" for i, item in enumerate(retrieved_context or []))
        return f"""
You are a senior fraud investigation analyst.
Explain the case in plain English and generate a concise report.

Transaction:
{payload}

Reference context:
{context_text}

Return a structured answer with: explanation, risk assessment, next actions, customer communication, and analyst notes.
""".strip()
