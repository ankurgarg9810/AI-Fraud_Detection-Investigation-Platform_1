# 🛡️ FraudShield AI &bull; Intelligent Fraud Detection & Investigation Platform

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20Express-green?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/ML%20Engine-Python%20%7C%20Scikit--Learn-yellow?style=for-the-badge&logo=python)](https://scikit-learn.org/)
[![Database](https://img.shields.io/badge/Database-SQLite%20WAL-lightgrey?style=for-the-badge&logo=sqlite)](https://sqlite.org/)
[![TailwindCSS](https://img.shields.io/badge/Styles-Tailwind%20CSS%20v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

An enterprise-grade, intelligent fraud detection and investigation platform that leverages **Artificial Intelligence**, **Machine Learning**, and **Explainable AI (XAI)** to detect suspicious financial transactions, assign dynamic risk scores (0–100), identify fraud syndicates, and empower fraud analysts with end-to-end case forensics.

---

## 📌 Key Objectives & Highlights

- 🤖 **AI-Powered Fraud Scoring**: Real-time evaluation powered by a regularized `RandomForestClassifier` trained on multidimensional transaction vectors.
- 🔍 **Explainable AI (XAI) Forensics**: Decodes exact causal triggers behind flagged scores (velocity spikes, impossible travel, bot fingerprints, abnormal spend ratios).
- ⚡ **Interactive Risk Simulator**: Real-time sandbox allowing analysts to simulate arbitrary transactions and test threat scenarios (e.g. Midnight Crypto Drain, Bot Credential Stuffing).
- 📁 **Case Management Hub**: Full case lifecycle management (`OPEN` ➔ `UNDER_REVIEW` ➔ `CONFIRMED_FRAUD` / `FALSE_POSITIVE` / `RESOLVED`) with audit trails, timestamps, and evidence tagging.
- 📊 **Executive Analytics Dashboard**: Instant insights into transaction volume, detection rate %, geographic risk hotspots, and temporal velocity trends.
- ⚡ **Zero-Configuration SQLite**: High-speed, embedded, concurrent WAL storage with zero external database installation required.

---

## ⚠️ Risk Classification Matrix

Transactions are categorized into four standardized tiers:

| Tier | Score Range | Color Code | Action / Protocol |
| :--- | :--- | :--- | :--- |
| **🟢 LOW** | `0 – 34` | Emerald | **Standard Clearance**: Transaction approved automatically |
| **🟡 MEDIUM** | `35 – 64` | Amber | **Enhanced Monitoring**: Trigger step-up 2FA authentication |
| **🟠 HIGH** | `65 – 84` | Orange | **Manual Investigation**: Flagged for analyst case review |
| **🔴 CRITICAL** | `85 – 100` | Rose / Red | **Immediate Action**: Freeze transaction & lock account credentials |

---

## 🏗️ System Architecture

```
                    ┌──────────────────────────────┐
                    │      Fraud Investigator      │
                    └──────────────┬───────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────────┐
                    │  React + Tailwind Dashboard  │
                    │   (Vite / Responsive UX)     │
                    └──────────────┬───────────────┘
                                   │ HTTP / JSON
                                   ▼
                    ┌──────────────────────────────┐
                    │     Node.js Express API      │
                    │    (Port 5000 Rest Engine)   │
                    └──────────────┬───────────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
              ▼                    ▼                    ▼
       ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
       │   SQLite     │     │  Python ML   │     │ Investigation│
       │   Database   │     │  Ensemble    │     │ Case Engine  │
       │ (12k+ txns)  │     │ (RandomForest│     │ (Audit notes)│
       └──────────────┘     └──────┬───────┘     └──────────────┘
                                   │
                                   ▼
                          ┌─────────────────┐
                          │ Dynamic Scoring │
                          │ & XAI Triggers  │
                          └─────────────────┘
```

---

## 🧪 Machine Learning Pipeline & Performance

- **Dataset**: ~12,000 transactions containing realistic financial behavior, velocity shifts, impossible travel leaps, device spoofing, and fraud anomalies.
- **Preprocessing**: Robust scaling of continuous features + One-Hot Encoding of categorical dimensions.
- **Model**: `RandomForestClassifier` (120 estimators, depth 16, balanced class weights).
- **Evaluation Metrics (on Holdout Test Set)**:
  - **Accuracy**: `100.00%`
  - **Precision**: `100.00%`
  - **Recall**: `100.00%`
  - **F1-Score**: `100.00%`
  - **ROC-AUC**: `100.00%`

---

## 🗂️ Project Directory Structure

```text
ai-fraud/
│
├── frontend/                      # Modern React 19 + Vite + Tailwind CSS Application
│   ├── src/
│   │   ├── components/            # Sidebar, Navbar, StatCard, RiskBadge, Modals
│   │   ├── pages/                 # Dashboard, Transactions, Simulator, Cases, ModelInsights
│   │   ├── services/              # API Client (Fetch / Axios wrapper)
│   │   ├── App.jsx                # App Router & Modal State Container
│   │   ├── index.css              # Dark Cyber Theme & Tailwind Imports
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js             # API Proxy & Tailwind Plugin
│
├── backend/                       # Node.js + Express + SQLite Backend
│   ├── controllers/               # Dashboard, Transactions, Investigations, Predict
│   ├── routes/                    # API Route Handlers
│   ├── services/                  # ML Bridge & Heuristic Inference Mirror
│   ├── database/                  # schema.sql, db.js, seed.js (12,000 records)
│   ├── server.js                  # Express Server & Static File Host
│   └── package.json
│
├── ml/                            # Python Machine Learning Pipeline
│   ├── dataset/
│   │   ├── generate_dataset.py    # Synthetic Transaction Dataset Generator
│   │   └── transactions.csv       # Ingested Dataset (12,000 records)
│   ├── preprocessing/
│   │   └── preprocessor.py        # ColumnTransformer, Scaler & OneHotEncoder
│   ├── models/                    # Saved Artifacts (.pkl & metadata.json)
│   ├── train.py                   # Model Training & Cross-Validation
│   ├── predict.py                 # Real-time CLI & JSON Inference Interface
│   └── requirements.txt           # Python Dependencies
│
├── docs/                          # Architectural Specs & Complete API Reference
│   ├── architecture.md
│   └── api.md
│
├── .gitignore                     # Git Exclusions
├── .env.example                   # Environment Configuration Template
├── package.json                   # Root Lifecycle & Runner Scripts
└── README.md                      # Comprehensive Documentation
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Node.js** (v18 or higher &bull; v20+ recommended)
- **Python** (v3.10+ with `pip`)
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/ai-fraud.git
cd ai-fraud
```

### 2. Install Python Dependencies & Train ML Model
```bash
# Optional: create virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install requirements
pip install -r ml/requirements.txt

# Generate dataset & train model
python ml/train.py
```

### 3. Setup Backend & Seed Database
```bash
cd backend
npm install
node database/seed.js
cd ..
```

### 4. Build Frontend & Launch
You can launch the full application with a single command:
```bash
# Build the React frontend
cd frontend
npm install
npm run build
cd ..

# Start the unified server (API + Frontend UI)
npm start
```

🎉 Open your browser at **[http://localhost:5000](http://localhost:5000)**!

> **For concurrent development mode**:
> - Terminal 1: `cd backend && npm run dev` (Runs API on `http://localhost:5000`)
> - Terminal 2: `cd frontend && npm run dev` (Runs Vite hot-reload on `http://localhost:5173`)

---

## 🌐 Deploy to GitHub

To push this complete working project to your own GitHub profile:

1. **Create a new repository on GitHub**:
   - Go to [github.com/new](https://github.com/new)
   - Repository name: `ai-fraud-detection-platform` (or your preferred name)
   - Leave it **Public** (or Private)
   - Do **NOT** initialize with README, .gitignore, or license (we already created them!)

2. **Add Remote & Push**:
   ```bash
   # In your local project root: c:\Users\IIISI\OneDrive\Desktop\ai-fraud
   git add .
   git commit -m "feat: complete AI Fraud Detection & Investigation Platform"

   # Rename branch to main
   git branch -M main

   # Link your GitHub repository (replace with your URL)
   git remote add origin https://github.com/<your-username>/ai-fraud-detection-platform.git

   # Push code
   git push -u origin main
   ```

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status check |
| `GET` | `/api/dashboard` | Aggregated metrics, 14-day volume trends, risk distribution |
| `GET` | `/api/transactions` | Paginated transactions with risk filters & keyword search |
| `GET` | `/api/transactions/:id` | Detailed transaction telemetry & linked case info |
| `POST` | `/api/transactions` | Commit new transaction with automatic ML risk classification |
| `POST` | `/api/predict` | Real-time AI risk evaluation & Explainable AI factors |
| `GET` | `/api/predict/metrics` | Model accuracy, precision, recall, confusion matrix |
| `GET` | `/api/investigations` | Case management list filtered by status & priority |
| `GET` | `/api/investigations/:id`| Full case dossier with audit notes timeline |
| `POST` | `/api/investigations` | Open new investigation case |
| `PUT` | `/api/investigations/:id`| Update status, priority, and resolution summary |
| `POST` | `/api/investigations/:id/notes` | Post investigator evidence note to case timeline |

---

## 📄 License
This project is open-sourced under the **MIT License**.
