# 🎓 AI Career Guidance & Placement Portal

An advanced, end-to-end AI platform for placement preparation. Built with a **React + Vite** frontend, a **Flask REST API** backend, and **MongoDB** for persistent profile tracking.

## 🚀 Overview
This system provides a premium, metrics-driven dashboard that helps students evaluate their placement readiness. It utilizes **XGBoost ML** for prediction and **NLP** for resume/interview analysis.

## ✨ Core Features
- **🎯 Placement Predictor:** Dynamic readiness calculation (0-100%) using 5-weight profile analysis and XGBoost probability.
- **💼 Job Eligibility & Matching:** Real-time matching against curated jobs with automated criterion verification (CGPA/Marks/Skills).
- **🔍 AI Skill Gap Analysis:** Heatmaps and detailed "Action Plans" for bridging technical and communication weaknesses.
- **📄 Resume Lab:** NLP-based scoring and deep keyword analysis with actionable improvement feedback.
- **💻 Practice Hub:** Domain-specific coding problems and situational communication prompts.
- **🎤 Mock Interviews:** Domain-aware interview simulators with AI-driven scoring.

## 🛠️ Architecture & Setup

### 1. Prerequisites
- Python 3.9+ 
- Node.js (Latest LTS)
- MongoDB instance (Local or Remote Atlas)

### 2. Backend Setup
```bash
# Install dependencies
pip install -r requirements.txt

# Run the API server
python -m backend.app
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Training (Optional/Initial)
```bash
python -m src.train_model
```

## 📂 Project Structure
- `frontend/`: Premium React + Vite UI components and routes.
- `backend/`: Flask REST API endpoints and payload management.
- `src/`: The core "brain" of the app (ML Prediction, Job Matching, NLP, Practice Engines).
- `data/`: Placement datasets and synthetic training data.
- `models/`: Serialized scikit-learn/XGBoost model pipelines.

## 📜 Entry Point
Use the `run_full_stack.bat` script to launch both the backend and frontend simultaneously in a single terminal session.

## 🎓 Project Goal
To empower students with data-driven insights and AI roadmaps for successful professional placements. 🚀
