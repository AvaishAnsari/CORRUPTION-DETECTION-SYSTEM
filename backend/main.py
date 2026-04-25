import os
import pickle
import pandas as pd
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

app = FastAPI(title="Fraud Detection API")

# Setup CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model
model = None
MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "fraud_model.pkl")
DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "transactions.csv")

@app.on_event("startup")
def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, 'rb') as f:
            model = pickle.load(f)
        print("Model loaded successfully.")
    else:
        print("Warning: Model not found. Predictions will not work.")

# Schemas
class TransactionRequest(BaseModel):
    amount: float
    merchant_type: int
    location_distance: float
    recent_tx_count: int

class PredictionResponse(BaseModel):
    fraud_probability: float
    risk_score: int
    risk_level: str
    is_flagged: bool
    explanation: List[str]

@app.get("/api/transactions")
def get_recent_transactions(limit: int = 50):
    if not os.path.exists(DATA_PATH):
        return []
    df = pd.read_csv(DATA_PATH)
    # Return the most recent transactions
    recent = df.tail(limit).iloc[::-1]
    # Convert to dict
    return recent.to_dict(orient="records")

@app.get("/api/stats")
def get_stats():
    if not os.path.exists(DATA_PATH):
        return {"total_transactions": 0, "fraud_rate": 0, "total_flagged": 0}
    df = pd.read_csv(DATA_PATH)
    total = len(df)
    flagged = int(df['is_fraud'].sum())
    return {
        "total_transactions": total,
        "fraud_rate": round(flagged / total * 100, 2) if total > 0 else 0,
        "total_flagged": flagged
    }

@app.post("/api/predict", response_model=PredictionResponse)
def predict_fraud(tx: TransactionRequest):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded. Please train the model first.")
    
    # Prepare features
    features = [[tx.amount, tx.merchant_type, tx.location_distance, tx.recent_tx_count]]
    
    # Predict probability
    prob = model.predict_proba(features)[0][1] # Probability of class 1 (fraud)
    
    # Explainability (simple rule-based for the demo based on features)
    explanation = []
    rule_risk = 0.0
    
    if tx.amount > 1000:
        explanation.append("Unusually high transaction amount.")
        rule_risk += 0.1
    if tx.amount > 5000:
        explanation.append("Critical transaction amount.")
        rule_risk += 0.3
    if tx.location_distance > 500:
        explanation.append("Transaction occurred far from typical locations.")
        rule_risk += 0.2
    if tx.recent_tx_count > 10:
        explanation.append("High volume of recent transactions.")
        rule_risk += 0.2
    if tx.merchant_type == 3:
        explanation.append("High-risk merchant category (Crypto).")
        rule_risk += 0.2
        
    if not explanation and prob > 0.5:
        explanation.append("Pattern matching historical fraud cases.")
        
    # Blend ML probability with heuristic rules for the demo
    final_prob = min(prob + rule_risk, 0.99)
    
    # Calculate Risk Score (0-100)
    risk_score = int(final_prob * 100)
    
    # Determine Risk Level
    if risk_score > 75:
        risk_level = "High"
        is_flagged = True
    elif risk_score > 40:
        risk_level = "Medium"
        is_flagged = False
    else:
        risk_level = "Low"
        is_flagged = False
        
    return {
        "fraud_probability": round(final_prob, 4),
        "risk_score": risk_score,
        "risk_level": risk_level,
        "is_flagged": is_flagged,
        "explanation": explanation
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
