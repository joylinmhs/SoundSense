from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import os

app = FastAPI()

# Allow CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Load the trained model
MODEL_PATH = "rf_model.pkl"
clf = None

if os.path.exists(MODEL_PATH):
    clf = joblib.load(MODEL_PATH)
    print("Model loaded successfully.")
else:
    print("Warning: Model file not found. Please run model.py first.")

class PredictionRequest(BaseModel):
    avgLeft: float
    avgRight: float
    listeningDuration: float
    noiseLevel: float

@app.post("/predict")
def predict_risk(request: PredictionRequest):
    if clf is None:
        return {"error": "Model not loaded"}

    # The model expects ['avg_left', 'avg_right']
    X = [[request.avgLeft, request.avgRight]]
    
    # Get prediction
    prediction = clf.predict(X)[0]
    
    # Get probabilities
    probabilities = clf.predict_proba(X)[0]
    confidence = max(probabilities)

    # Map the model's strings to the frontend's expected format if necessary
    # The frontend expects label: "Low", "Medium", "High"
    label_map = {
        "Normal": "Low",
        "Mild": "Medium",
        "Moderate": "High"
    }
    
    frontend_label = label_map.get(prediction, "High")
    
    # Adjust prediction heuristically based on behavior/noise just like the old logic
    # This ensures the backend still respects environmental data
    base_score = 0
    if frontend_label == "Medium": base_score = 1
    if frontend_label == "High": base_score = 2
    
    if request.listeningDuration > 120: base_score += 1
    if request.noiseLevel > 70: base_score += 1
    
    final_label = frontend_label
    reason = f"Based on audiometry, risk is {prediction}."
    
    if base_score >= 3:
        final_label = "High"
        reason = "Significant risk detected due to a combination of hearing thresholds and risky environmental factors."
    elif base_score >= 1:
        if final_label == "Low":
            final_label = "Medium"
        reason = "Mild risk detected. Monitor your environmental exposure."
    else:
        reason = "Hearing thresholds and environmental factors are within safe limits."

    return {
        "label": final_label,
        "confidence": confidence,
        "reason": reason
    }
