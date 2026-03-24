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

class UseCase(BaseModel):
    id: int
    name: str
    department: str
    risk_level: str
    status: str

class UseCaseCreate(BaseModel):
    name: str
    department: str
    risk_level: str
    status: str

class OrgView(BaseModel):
    id: int
    department: str
    head_of_department: str
    active_models: int
    compliance_score: int

class Vendor(BaseModel):
    id: int
    name: str
    models_provided: int
    risk_score: str
    status: str

class Risk(BaseModel):
    id: int
    risk_type: str
    description: str
    severity: str
    mitigation: str

class Bias(BaseModel):
    id: int
    model_name: str
    demographic: str
    impact_ratio: float
    status: str

class Training(BaseModel):
    id: int
    employee_name: str
    module: str
    completion_date: str
    score: int

class Report(BaseModel):
    id: int
    report_name: str
    date_generated: str
    status: str

class Trust(BaseModel):
    id: int
    control_name: str
    framework: str
    status: str

class Policy(BaseModel):
    id: int
    policy_name: str
    version: str
    last_updated: str
    status: str

class Incident(BaseModel):
    id: int
    incident_type: str
    severity: str
    model: str
    date: str
    status: str

class TaskItem(BaseModel):
    id: int
    title: str
    assigned_to: str
    avatar: str
    due_date: str
    priority: str
    status: str

# Mock Database
models_db = [
    {"id": 1, "provider": "Google", "model_name": "Google - Gemma-3-270m", "version": "4.0", "approver": "Dr. Gorkem Cetin", "security_assessment": "NO", "status": "RESTRICTED", "status_date": "2025-10-30"},
    {"id": 2, "provider": "Perplexity", "model_name": "Perplexity - Pplx-7b-Online", "version": "2.2.4", "approver": "Dr. Gorkem Cetin", "security_assessment": "NO", "status": "RESTRICTED", "status_date": "2025-10-27"},
    {"id": 3, "provider": "Meta", "model_name": "Llama 3.1", "version": "8B", "approver": "Dr. Gorkem Cetin", "security_assessment": "YES", "status": "RESTRICTED", "status_date": "2025-09-23"},
    {"id": 4, "provider": "XAI", "model_name": "XAI - Grok-Beta", "version": "1.0", "approver": "Dr. Gorkem Cetin", "security_assessment": "YES", "status": "PENDING", "status_date": "2025-10-12"},
    {"id": 5, "provider": "Anthropic", "model_name": "Claude 3.5 Sonnet", "version": "2.1.0", "approver": "Dr. Gorkem Cetin", "security_assessment": "NO", "status": "PENDING", "status_date": "2025-10-07"},
]

use_cases_db = [
    {"id": 1, "name": "Customer Support Chatbot", "department": "Customer Service", "risk_level": "LOW", "status": "ACTIVE"},
    {"id": 2, "name": "Loan Approval Automation", "department": "Finance", "risk_level": "HIGH", "status": "PENDING"},
    {"id": 3, "name": "Resume Screening algorithm", "department": "HR", "risk_level": "HIGH", "status": "RESTRICTED"},
    {"id": 4, "name": "Code Review Assistant", "department": "Engineering", "risk_level": "LOW", "status": "ACTIVE"},
    {"id": 5, "name": "Marketing Copy Generator", "department": "Marketing", "risk_level": "LOW", "status": "ACTIVE"},
    {"id": 6, "name": "Fraud Detection System", "department": "Finance", "risk_level": "HIGH", "status": "ACTIVE"},
    {"id": 7, "name": "Supply Chain Optimizer", "department": "Operations", "risk_level": "MEDIUM", "status": "ACTIVE"},
    {"id": 8, "name": "Call Center Sentiment Analysis", "department": "Customer Service", "risk_level": "MEDIUM", "status": "PENDING"},
    {"id": 9, "name": "Employee Attrition Predictor", "department": "HR", "risk_level": "HIGH", "status": "RESTRICTED"}
]

org_views_db = [
    {"id": 1, "department": "Finance", "head_of_department": "Alice Johnson", "active_models": 12, "compliance_score": 85},
    {"id": 2, "department": "Customer Service", "head_of_department": "Bob Smith", "active_models": 5, "compliance_score": 92},
    {"id": 3, "department": "Human Resources", "head_of_department": "Carol Davis", "active_models": 2, "compliance_score": 50},
    {"id": 4, "department": "Engineering", "head_of_department": "David Brown", "active_models": 18, "compliance_score": 98}
]

vendors_db = [
    {"id": 1, "name": "OpenAI", "models_provided": 4, "risk_score": "LOW", "status": "APPROVED"},
    {"id": 2, "name": "Google Vertex", "models_provided": 2, "risk_score": "LOW", "status": "APPROVED"},
    {"id": 3, "name": "Anthropic AI", "models_provided": 1, "risk_score": "MEDIUM", "status": "PENDING"},
    {"id": 4, "name": "Third-Party ML Utils", "models_provided": 3, "risk_score": "HIGH", "status": "RESTRICTED"}
]

risks_db = [
    {"id": 1, "risk_type": "Data Leakage", "description": "Potential PII exposure in logs", "severity": "HIGH", "mitigation": "Redact prompts"},
    {"id": 2, "risk_type": "Hallucination", "description": "Bot fabricating policy rules", "severity": "MEDIUM", "mitigation": "RAG grounding"},
    {"id": 3, "risk_type": "Jailbreak Vulnerability", "description": "Prompt injection possible", "severity": "CRITICAL", "mitigation": "Strict system prompt"}
]

bias_db = [
    {"id": 1, "model_name": "Applicant Screener v2", "demographic": "Age", "impact_ratio": 0.72, "status": "UNACCEPTABLE"},
    {"id": 2, "model_name": "Credit Scorer", "demographic": "Gender", "impact_ratio": 0.88, "status": "ACCEPTABLE"},
    {"id": 3, "model_name": "Facial Auth System", "demographic": "Race", "impact_ratio": 0.65, "status": "UNACCEPTABLE"}
]

training_db = [
    {"id": 1, "employee_name": "Alice Johnson", "module": "AI Safety 101", "completion_date": "2025-08-12", "score": 95},
    {"id": 2, "employee_name": "Bob Smith", "module": "Secure Prompting", "completion_date": "2025-09-01", "score": 88},
    {"id": 3, "employee_name": "Carol Davis", "module": "AI Compliance", "completion_date": "2025-10-15", "score": 100}
]

reports_db = [
    {"id": 1, "report_name": "Q3 AI Risk Summary", "date_generated": "2025-10-01", "status": "COMPLETED"},
    {"id": 2, "report_name": "Monthly Drift Audit", "date_generated": "2025-10-15", "status": "COMPLETED"},
    {"id": 3, "report_name": "Bias Compliance Check", "date_generated": "2025-10-20", "status": "GENERATING..."}
]

trust_db = [
    {"id": 1, "control_name": "ISO 42001", "framework": "ISO", "status": "CERTIFIED"},
    {"id": 2, "control_name": "NIST AI RMF", "framework": "NIST", "status": "PARTIAL IN PROGRESS"},
    {"id": 3, "control_name": "EU AI Act App", "framework": "Regulatory", "status": "NOT STARTED"}
]

policies_db = [
    {"id": 1, "policy_name": "Generative AI Acceptable Use", "version": "v1.2", "last_updated": "2025-01-10", "status": "ENFORCED"},
    {"id": 2, "policy_name": "Model Card Requirements", "version": "v2.0", "last_updated": "2025-06-05", "status": "ENFORCED"},
    {"id": 3, "policy_name": "Data Retention for Training", "version": "v1.0", "last_updated": "2025-09-22", "status": "DRAFT"}
]

incidents_db = [
    {"id": 1, "incident_type": "Data Leak", "severity": "CRITICAL", "model": "Support Copilot", "date": "2025-10-12", "status": "RESOLVED"},
    {"id": 2, "incident_type": "Degraded Accuracy", "severity": "MEDIUM", "model": "Fraud Filter", "date": "2025-10-18", "status": "INVESTIGATING"},
    {"id": 3, "incident_type": "Unauthorized API Access", "severity": "HIGH", "model": "GPT-4 Internal", "date": "2025-10-21", "status": "OPEN"}
]

tasks_db = [
    {"id": 1, "title": "Review Data Drift Report for Loan Scorer", "assigned_to": "Dr. Gorkem Cetin", "avatar": "https://ui-avatars.com/api/?name=Dr+Gorkem&background=10b981&color=fff", "due_date": "2026-03-25", "priority": "HIGH", "status": "IN_PROGRESS"},
    {"id": 2, "title": "Update AI Acceptable Use Policy v1.3", "assigned_to": "Alice Johnson", "avatar": "https://ui-avatars.com/api/?name=Alice+Johnson&background=4f46e5&color=fff", "due_date": "2026-03-28", "priority": "MEDIUM", "status": "OPEN"},
    {"id": 3, "title": "Audit Third-Party GenAI Vendor Endpoints", "assigned_to": "Bob Smith", "avatar": "https://ui-avatars.com/api/?name=Bob+Smith&background=f59e0b&color=fff", "due_date": "2026-04-02", "priority": "HIGH", "status": "OPEN"},
    {"id": 4, "title": "Run Disparate Impact Analysis on HR Filter", "assigned_to": "Carol Davis", "avatar": "https://ui-avatars.com/api/?name=Carol+Davis&background=8b5cf6&color=fff", "due_date": "2026-03-22", "priority": "CRITICAL", "status": "COMPLETED"}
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

@app.get("/api/use-cases", response_model=List[UseCase])
def get_use_cases():
    return use_cases_db

@app.post("/api/use-cases", response_model=UseCase)
def add_use_case(uc_in: UseCaseCreate):
    new_id = max([u["id"] for u in use_cases_db]) + 1 if use_cases_db else 1
    new_uc = uc_in.dict()
    new_uc["id"] = new_id
    use_cases_db.insert(0, new_uc)
    database.log_event(f"Added new Use Case: {uc_in.name}")
    return new_uc

@app.get("/api/org-views", response_model=List[OrgView])
def get_org_views():
    return org_views_db

@app.get("/api/vendors", response_model=List[Vendor])
def get_vendors(): return vendors_db

@app.get("/api/risks", response_model=List[Risk])
def get_risks(): return risks_db

@app.get("/api/bias", response_model=List[Bias])
def get_bias(): return bias_db

@app.get("/api/training", response_model=List[Training])
def get_training(): return training_db

@app.get("/api/reports", response_model=List[Report])
def get_reports(): return reports_db

@app.get("/api/trust", response_model=List[Trust])
def get_trust(): return trust_db

@app.get("/api/policies", response_model=List[Policy])
def get_policies(): return policies_db

@app.get("/api/incidents", response_model=List[Incident])
def get_incidents(): return incidents_db

@app.get("/api/tasks", response_model=List[TaskItem])
def get_tasks(): return tasks_db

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
