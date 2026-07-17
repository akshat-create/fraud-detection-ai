from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from app.services.llm_service import LLMService


class ReportService:
    def __init__(self) -> None:
        self.llm = LLMService()

    def build_investigation_report(self, transaction: dict[str, Any], prediction: dict[str, Any], context: list[dict[str, Any]] | None = None) -> dict[str, Any]:
        prompt = f"""
Create an internal fraud investigation report for the following transaction.
Include risk score, fraud type, reason, timeline, recommendation, and next actions.

Transaction: {transaction}
Prediction: {prediction}
Additional context: {context or []}
""".strip()
        content = self.llm.generate(prompt, system_prompt="You draft precise internal bank investigation reports.")
        return self._package("internal_investigation_report", "Fraud Investigation Report", content, transaction.get("transaction_id"))

    def build_customer_email(self, transaction: dict[str, Any], prediction: dict[str, Any]) -> dict[str, Any]:
        prompt = f"""
Write a professional customer notification email explaining that the bank flagged a transaction for review.
Do not mention internal thresholds or unsafe details.

Transaction: {transaction}
Prediction: {prediction}
""".strip()
        content = self.llm.generate(prompt, system_prompt="You write customer-safe banking notification emails.")
        return self._package("customer_email", "Customer Notification Email", content, transaction.get("transaction_id"))

    def build_internal_report(self, transaction: dict[str, Any], prediction: dict[str, Any]) -> dict[str, Any]:
        prompt = f"""
Write an analyst-focused internal fraud memo for case management.
Include: summary, evidence, escalation advice, and disposition guidance.

Transaction: {transaction}
Prediction: {prediction}
""".strip()
        content = self.llm.generate(prompt, system_prompt="You write internal case memos for fraud teams.")
        return self._package("internal_fraud_memo", "Internal Fraud Analyst Memo", content, transaction.get("transaction_id"))

    def build_sar(self, transaction: dict[str, Any], prediction: dict[str, Any]) -> dict[str, Any]:
        prompt = f"""
Draft a Suspicious Activity Report (SAR) style summary for compliance review.
Keep it factual, concise, and structured.

Transaction: {transaction}
Prediction: {prediction}
""".strip()
        content = self.llm.generate(prompt, system_prompt="You prepare compliance summaries for suspicious activity review.")
        return self._package("sar", "Suspicious Activity Report", content, transaction.get("transaction_id"))

    def summarize_daily_fraud_trends(self, analytics_payload: dict[str, Any]) -> dict[str, Any]:
        prompt = f"""
Summarize the day's fraud trends for executive review.
Focus on change, hotspots, timing, and recommended actions.

Analytics payload: {analytics_payload}
""".strip()
        content = self.llm.generate(prompt, system_prompt="You summarize fraud patterns for bank leadership.")
        return self._package("daily_trends", "Daily Fraud Trend Summary", content, None)

    def _package(self, report_type: str, title: str, content: str, transaction_id: str | None) -> dict[str, Any]:
        return {
            "report_type": report_type,
            "title": title,
            "content": content,
            "transaction_id": transaction_id,
            "metadata": {"generated_by": "LLMService", "generated_at": datetime.now(timezone.utc).isoformat()},
            "created_at": datetime.now(timezone.utc),
        }
