# FactoryMind AI 🏭

### AI-Powered Manufacturing Intelligence & Decision Support Platform

**Built by Team Agentic Forge | TechExpo 2027**

FactoryMind AI is an intelligent manufacturing management platform designed to help small and medium-sized manufacturing industries make better operational decisions through data-driven analysis, predictive insights, production scheduling and intelligent recommendations.

The platform integrates five manufacturing intelligence modules into one unified dashboard.

## 🚀 Key Features

### 1. Smart Procurement Intelligence
- Evaluates and ranks suppliers.
- Compares supplier pricing, delivery time and reliability.
- Uses weighted scoring to recommend suitable suppliers.

### 2. Predictive Inventory Management
- Calculates estimated stock availability.
- Identifies high-risk inventory items.
- Calculates reorder points and reorder quantities.
- Helps reduce stock shortages.

### 3. AI Quotation Generator
- Calculates manufacturing costs.
- Considers material, labour, machine and overhead costs.
- Generates recommended selling prices.
- Estimates expected profit.

### 4. Production Optimization
- Prioritizes production jobs.
- Considers job deadlines and processing time.
- Allocates jobs to available machines.
- Tracks machine utilization and deadline performance.

### 5. AI Decision Engine
- Combines results from the four operational modules.
- Generates explainable manufacturing recommendations.
- Identifies inventory, procurement, production and quotation concerns.
- Provides priority-based recommendations for factory managers.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Database ORM | SQLAlchemy |
| HTTP Communication | Axios |
| UI Icons | Lucide React |
| Development Tools | VS Code, Git, GitHub |

## 🏗️ Project Architecture

```text
FactoryMind-AI/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── procurement.py
│   │   ├── inventory.py
│   │   ├── quotation.py
│   │   ├── production.py
│   │   └── decision_engine.py
│   │
│   ├── .env
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── api.js
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/adarsh-ask27/FactoryMind-AI.git
cd FactoryMind-AI
```

### 2. Backend Setup

Open a terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install fastapi uvicorn sqlalchemy "psycopg[binary]" pandas numpy scikit-learn pydantic-settings python-multipart python-dotenv
```

Create a PostgreSQL database named:

```text
factorymind_ai
```

Create a `backend/.env` file and configure your database connection:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_ENCODED_PASSWORD@localhost:5432/factorymind_ai
```

Replace the placeholder with your own URL-encoded PostgreSQL password. Never publish your actual credentials.

Start the backend:

```powershell
cd app
uvicorn main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## 🗄️ Database and Persistence

FactoryMind AI uses PostgreSQL to store analysis results.

The platform currently supports:
- Saving procurement analysis.
- Saving inventory analysis.
- Saving quotation calculations.
- Saving production scheduling results.
- Saving AI Decision Engine recommendations.
- Retrieving saved analysis history.
- Restoring the latest module results after frontend refresh.

Analysis history endpoint:

```http
GET /api/analyses/history
```

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend status |
| GET | `/health` | Health check |
| GET | `/api/dashboard` | Dashboard data |
| POST | `/api/procurement/analyze` | Supplier evaluation |
| POST | `/api/inventory/analyze` | Inventory analysis |
| POST | `/api/quotation/generate` | Quotation generation |
| POST | `/api/production/optimize` | Production scheduling |
| POST | `/api/decisions/generate` | Factory recommendations |
| GET | `/api/analyses/history` | Saved analysis history |

## 🎯 Project Objective

The primary objective of FactoryMind AI is to bring multiple manufacturing decision-support activities into one integrated platform.

By combining procurement intelligence, inventory monitoring, cost estimation, production scheduling and centralized recommendations, the platform aims to support more efficient and informed factory operations.

## 👨‍💻 Team

**Team Name:** Agentic Forge

**Project:** FactoryMind AI

**Event:** TechExpo 2027

## 📌 Development Status

FactoryMind AI currently has five integrated operational modules, a FastAPI backend, PostgreSQL persistence and a React dashboard.

The current procurement, inventory, quotation, production and decision-making algorithms are primarily rule-based and heuristic implementations. Further development can introduce trained machine-learning models and more advanced optimization techniques.

---

**FactoryMind AI — Making Manufacturing Smarter.**