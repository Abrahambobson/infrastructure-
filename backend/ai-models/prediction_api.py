from fastapi import FastAPI
from pydantic import BaseModel
import random

app = FastAPI()

class SensorData(BaseModel):
    asset_id: str
    sensor_type: str
    value: float

@app.post("/predict")
async def predict_risk(data: SensorData):
    # This is a placeholder for a real ML model (e.g., Random Forest, LSTM)
    # In a real scenario, you'd load a model and use data.value to predict
    
    base_risk = 0.1
    if data.sensor_type == "vibration" and data.value > 80:
        base_risk = 0.85
    elif data.sensor_type == "water_level" and data.value > 90:
        base_risk = 0.95
        
    return {
        "asset_id": data.asset_id,
        "risk_score": base_risk * 100,
        "prediction": "critical" if base_risk > 0.8 else "safe"
    }
