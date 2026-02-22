import json
import pickle
from contextlib import asynccontextmanager

import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from inference import run_inference
from logger import logger


# ── Global state ──────────────────────────────────────────────────────────────
app_state = {}


# ── Lifespan (startup / shutdown) ────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load model
    with open("model.pkl", "rb") as f:
        app_state["model"] = pickle.load(f)
    logger.info("Model loaded from model.pkl")

    # Load CSV
    app_state["csv_df"] = pd.read_csv("preprocessed.csv")
    logger.info(f"CSV loaded — {len(app_state['csv_df'])} rows")

    # Load z-score params
    with open("zscore_params.json", "r") as f:
        app_state["zscore_params"] = json.load(f)
    logger.info("Z-score params loaded")

    # Load feature cols
    with open("feature_cols.json", "r") as f:
        app_state["feature_cols"] = json.load(f)
    logger.info(f"Feature cols loaded — {len(app_state['feature_cols'])} features")

    yield  # app is running

    # Shutdown — nothing to clean up
    pass


# ── FastAPI app ──────────────────────────────────────────────────────────────
app = FastAPI(title="GridSense", version="1.0", lifespan=lifespan)

# CORS — allow all origins for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response models ────────────────────────────────────────────────
class PredictRequest(BaseModel):
    temperature: float
    humidity: float
    wind_speed: float
    general_diffuse_flows: float
    diffuse_flows: float
    datetime: str


class PredictResponse(BaseModel):
    prediction: float
    unit: str = "Watts"
    datetime_used: str


class HealthResponse(BaseModel):
    status: str = "ok"
    model_loaded: bool
    csv_rows: int


# ── Routes ───────────────────────────────────────────────────────────────────
@app.get("/health", response_model=HealthResponse)
async def health():
    return HealthResponse(
        model_loaded="model" in app_state,
        csv_rows=len(app_state.get("csv_df", [])),
    )


@app.post("/predict", response_model=PredictResponse)
async def predict(req: PredictRequest):
    prediction = run_inference(
        temperature=req.temperature,
        humidity=req.humidity,
        wind_speed=req.wind_speed,
        general_diffuse_flows=req.general_diffuse_flows,
        diffuse_flows=req.diffuse_flows,
        datetime_str=req.datetime,
        model=app_state["model"],
        csv_df=app_state["csv_df"],
        zscore_params=app_state["zscore_params"],
        feature_cols=app_state["feature_cols"],
    )

    # Normalise datetime for response
    from datetime import datetime as dt_cls

    parsed = dt_cls.fromisoformat(req.datetime)
    datetime_used = parsed.isoformat()

    return PredictResponse(prediction=prediction, datetime_used=datetime_used)
