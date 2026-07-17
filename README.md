<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=40&pause=1000&color=34d399&center=true&vCenter=true&width=800&height=80&lines=Fraud+Sentinel+AI;GenAI-Powered+Fraud+Investigation;Detect.+Explain.+Prevent." alt="Typing SVG" />
  
  <p align="center">
    <strong>A production-style fraud investigation platform that combines machine learning, retrieval-augmented generation (RAG), LLM-driven report writing, and a modern banking dashboard.</strong>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
    <img src="https://img.shields.io/badge/Groq-f59e0b?style=for-the-badge&logo=openai&logoColor=white" alt="Groq" />
  </p>
</div>

<br />

## 🌟 Key Features

<p align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Magnifying%20Glass%20Tilted%20Left.png" alt="Detect" width="45" height="45" /> <b>ML Fraud Detection</b><br/>
  Detects suspicious transactions instantly using an ensemble Random Forest + XGBoost scoring engine.<br><br>
  
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Smilies/Robot.png" alt="Robot" width="45" height="45" /> <b>GenAI Explanations</b><br/>
  Explains exactly why a transaction is flagged in plain English using the Groq LLM API.<br><br>

  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Books.png" alt="Books" width="45" height="45" /> <b>Policy RAG Engine</b><br/>
  Retrieves banking guidelines (AML, RBI, Cybersecurity) dynamically with FAISS to cite sources during investigations.<br><br>

  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Page%20Facing%20Up.png" alt="Report" width="45" height="45" /> <b>Automated SAR & Emails</b><br/>
  Generates customer-safe emails, internal audit reports, and official Suspicious Activity Reports (SAR) automatically.
</p>

## 🚀 Architecture

* **Frontend:** React, TypeScript, Tailwind CSS, Framer Motion, Recharts
* **Backend:** FastAPI, SQLAlchemy, SQLite (Development) / PostgreSQL (Production)
* **ML Pipeline:** scikit-learn, XGBoost, SMOTE (imbalanced data handling), joblib
* **GenAI:** Groq (Llama-3.1-8b-instant), Sentence Transformers, FAISS

## 🛠️ Installation & Setup

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Environment Variables (`.env`)

Create a `.env` file in the root directory:
```env
LLM_PROVIDER=groq
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
DATABASE_URL=sqlite:///./fraud_ai.db
```

## 🧠 ML & RAG Pipelines

### Training the Fraud Model
Train the underlying risk engine with:
```bash
python ml/scripts/train_fraud_model.py path/to/credit_card_fraud.csv
```

### Rebuilding the Policy Knowledge Base
When you add new `.md` policy files to `backend/rag/knowledge_base/`, the system automatically ingests them on startup!

<br/>
<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Hand%20gestures/Handshake.png" alt="Handshake" width="45" height="45" />
  <p><i>Ready to revolutionize your banking security? Clone, install, and investigate.</i></p>
</div>
