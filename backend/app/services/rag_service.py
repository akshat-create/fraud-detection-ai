from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np

from app.core.config import get_settings
from app.services.llm_service import LLMService

try:
    import faiss  # type: ignore
except Exception:  # pragma: no cover
    faiss = None

try:
    from sentence_transformers import SentenceTransformer
except Exception:  # pragma: no cover
    SentenceTransformer = None

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
except Exception:  # pragma: no cover
    TfidfVectorizer = None


@dataclass
class RetrievedChunk:
    text: str
    source: str
    score: float


class RAGService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self.llm = LLMService()
        self.knowledge_path = Path(self.settings.rag_knowledge_path)
        self.index_path = Path(self.settings.rag_index_path)
        self.index_path.mkdir(parents=True, exist_ok=True)
        self.embedding_model = SentenceTransformer("all-MiniLM-L6-v2") if SentenceTransformer else None
        self.vectorizer = TfidfVectorizer(stop_words="english") if TfidfVectorizer else None
        self._documents = self._load_documents()
        self._vector_index = None
        self._faiss_index = None
        self._build_index()

    def _load_documents(self) -> list[dict[str, Any]]:
        documents: list[dict[str, Any]] = []
        for path in sorted(self.knowledge_path.glob("**/*")):
            if not path.is_file() or path.suffix.lower() not in {".md", ".txt"}:
                continue
            documents.append({"source": str(path), "text": path.read_text(encoding="utf-8")})
        return documents

    def _build_index(self) -> None:
        if not self._documents:
            self._vector_index = None
            self._faiss_index = None
            return
        texts = [doc["text"] for doc in self._documents]
        if self.embedding_model is not None and faiss is not None:
            embeddings = np.array(self.embedding_model.encode(texts, normalize_embeddings=True), dtype="float32")
            index = faiss.IndexFlatIP(embeddings.shape[1])
            index.add(embeddings)
            self._faiss_index = index
            self._vector_index = embeddings
        elif self.vectorizer is not None:
            self._vector_index = self.vectorizer.fit_transform(texts)
        else:
            self._vector_index = None

    def refresh(self) -> None:
        self._documents = self._load_documents()
        self._build_index()

    def retrieve(self, query: str, top_k: int | None = None) -> list[RetrievedChunk]:
        if not self._documents:
            return []
        top_k = top_k or self.settings.rag_top_k
        if self.embedding_model is not None and faiss is not None and self._faiss_index is not None:
            query_embedding = np.array(self.embedding_model.encode([query], normalize_embeddings=True), dtype="float32")
            scores, indices = self._faiss_index.search(query_embedding, top_k)
            results: list[RetrievedChunk] = []
            for score, index in zip(scores[0], indices[0]):
                if index < 0:
                    continue
                document = self._documents[int(index)]
                results.append(RetrievedChunk(text=document["text"], source=document["source"], score=float(score)))
            return results
        if self.vectorizer is not None and self._vector_index is not None:
            query_vector = self.vectorizer.transform([query])
            similarities = (self._vector_index @ query_vector.T).toarray().ravel()
            ranked = similarities.argsort()[::-1][:top_k]
            return [RetrievedChunk(text=self._documents[i]["text"], source=self._documents[i]["source"], score=float(similarities[i])) for i in ranked]
        return [RetrievedChunk(text=document["text"], source=document["source"], score=0.0) for document in self._documents[:top_k]]

    def answer(self, question: str, transaction_context: dict[str, Any] | None = None) -> dict[str, Any]:
        chunks = self.retrieve(question)
        context_payload = "\n\n".join(f"[{Path(chunk.source).name}] {chunk.text[:1500]}" for chunk in chunks)
        prompt = f"""
Answer the analyst question using only the provided context where possible.
If the context is insufficient, say what is missing and provide a cautious recommendation.

Question:
{question}

Transaction context:
{json.dumps(transaction_context or {}, default=str, indent=2)}

Retrieved context:
{context_payload}
""".strip()
        answer = self.llm.generate(prompt, system_prompt="You are a grounded banking fraud investigation assistant.")
        return {
            "answer": answer,
            "sources": [{"source": chunk.source, "score": chunk.score} for chunk in chunks],
        }
