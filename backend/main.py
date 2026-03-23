from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import model
import audit
import database

app = FastAPI(title="AI Audit System API", description="Backend for the AI Audit System")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ModelItem(BaseModel):
    id: int
    provider: str
    model_name: str
    version: str
    approver: str
    security_assessment: str
    status: str
    status_date: str

class ModelCreate(BaseModel):
    provider: str
    model_name: str
    version: str
    approver: str
    security_assessment: str
    status: str

# Mock Database
models_db = [
    {"id": 1, "provider": "Google", "model_name": "Google - Gemma-3-270m", "version": "4.0", "approver": "Dr. Gorkem Cetin", "security_assessment": "NO", "status": "RESTRICTED", "status_date": "2025-10-30"},
    {"id": 2, "provider": "Perplexity", "model_name": "Perplexity - Pplx-7b-Online", "version": "2.2.4", "approver": "Dr. Gorkem Cetin", "security_assessment": "NO", "status": "RESTRICTED", "status_date": "2025-10-27"},
    {"id": 3, "provider": "Meta", "model_name": "Llama 3.1", "version": "8B", "approver": "Dr. Gorkem Cetin", "security_assessment": "YES", "status": "RESTRICTED", "status_date": "2025-09-23"},
    {"id": 4, "provider": "XAI", "model_name": "XAI - Grok-Beta", "version": "1.0", "approver": "Dr. Gorkem Cetin", "security_assessment": "YES", "status": "PENDING", "status_date": "2025-10-12"},
    {"id": 5, "provider": "Anthropic", "model_name": "Claude 3.5 Sonnet", "version": "2.1.0", "approver": "Dr. Gorkem Cetin", "security_assessment": "NO", "status": "PENDING", "status_date": "2025-10-07"},
]

@app.get("/")
def home():
    return {"message": "VerifyWise Backend API is running"}

@app.get("/api/stats")
def get_stats():
    return {
        "approved": 7,
        "restricted": len([m for m in models_db if m["status"] == "RESTRICTED"]),
        "pending": len([m for m in models_db if m["status"] == "PENDING"]),
        "blocked": 2
    }

@app.get("/api/models", response_model=List[ModelItem])
def get_models():
    database.log_event("Fetched models list")
    return models_db

@app.post("/api/models")
def add_model(model_in: ModelCreate):
    import datetime
    new_id = max([m["id"] for m in models_db]) + 1 if models_db else 1
    new_model = model_in.dict()
    new_model["id"] = new_id
    new_model["status_date"] = datetime.date.today().isoformat()
    models_db.insert(0, new_model)
    database.log_event(f"Added new model: {model_in.model_name}")
    return new_model

@app.get("/api/train")
def train_model_endpoint():
    accuracy = model.train_models()
    database.log_event(f"Model trained with accuracy {accuracy}")
    return {"status": "success", "accuracy": accuracy}

@app.get("/api/predict")
def predict_endpoint():
    # Hardcoded dummy sample via `model.predict()`
    prediction = model.predict()
    database.log_event(f"Prediction made: {prediction}")
    return {"status": "success", "prediction": prediction}

@app.get("/api/audit/drift")
def drift_endpoint():
    drift = audit.detect_drift()
    database.log_event(f"Data drift checked: {drift}")
    return {"status": "success", "dataset_drift": drift}

@app.get("/api/logs")
def get_logs_endpoint():
    return {"status": "success", "logs": database.get_logs()}
