# VerifyWise AI Audit Dashboard

VerifyWise is a premium Model Inventory and AI Governance dashboard. It features a modern **React (Vite)** frontend communicating with a **FastAPI** Python backend to seamlessly track and manage your organization's AI/LLM models, risks, and compliance status.

---

## 📁 Project Structure

```text
main/
│
├── backend/                # Python FastAPI server
│   └── main.py             # Core API endpoints (/api/stats, /api/models)
│
├── frontend/               # React Vite UI application
│   ├── src/                # Components, CSS, and API integration
│   ├── package.json        
│   └── vite.config.js      
│
├── venv/                   # Python virtual environment
├── run.bat                 # One-click startup script for Windows
└── README.md               # Project documentation
```

---

## 🚀 How to Run the Project (Quick Start)

If you are on Windows, you can launch both the frontend and backend simultaneously using the provided startup script:

1. Double-click the **`run.bat`** file in the root directory.
2. Two command prompt windows will open (one for the Backend API, one for the Frontend UI).
3. The dashboard will automatically be available at <http://localhost:5173/>.

---

## 🛠 Manual Installation & Setup

If you prefer to start the services manually or need to reinstall dependencies, follow these steps:

### 1. Backend Setup (FastAPI)

Ensure you have Python installed.

```bash
# 1. Activate the virtual environment (Windows)
.\venv\Scripts\activate

# 2. Install required Python packages
pip install fastapi uvicorn pydantic

# 3. Start the FastAPI server
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

*The API will be available at <http://127.0.0.1:8000>*

### 2. Frontend Setup (React + Vite)

Ensure you have Node.js and npm installed.

```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies (Lucide icons, Axios, etc.)
npm install

# 3. Start the Vite development server
npm run dev
```

*The UI will be available at <http://localhost:5173>*

---

## 🌐 API Endpoints

The FastAPI backend exposes the following endpoints:

- `GET /` - Health check.
- `GET /api/stats` - Returns aggregate statistics for model statuses (Approved, Restricted, Pending, Blocked).
- `GET /api/models` - Returns the complete inventory of AI models and their review state.
