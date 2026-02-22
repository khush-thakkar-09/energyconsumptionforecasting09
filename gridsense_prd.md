# GridSense — Product Requirements Document

**Version:** 1.0 — Local Development Build  
**For:** Antigravity Development Team  
**Product:** Power Consumption Forecasting Web Application  

---

## Project Metadata

| Property | Detail |
|---|---|
| Product Name | GridSense |
| Version | 1.0 — Local only (no deployment in this version) |
| Dataset | Tétouan City Power Consumption (Morocco, 2017) |
| ML Model | XGBoost |
| Prediction Target | Zone 1 power consumption — 10 minutes ahead |
| Frontend | React + TypeScript + Tailwind CSS + shadcn/ui |
| Backend | Python FastAPI |

---

## 1. Executive Summary

GridSense is a web application that demonstrates a production-style ML inference pipeline for short-term electricity demand forecasting. Given current weather conditions and a datetime, the system predicts Zone 1 power consumption in Tétouan, Morocco 10 minutes into the future using a pre-trained XGBoost model.

The application has two pages — a visually striking landing page with an animated WebGL shader background, and a prediction page where users input weather features and receive an instant forecast. All ML inference happens on the backend, which maintains historical data to compute lag and rolling features required by the model.

This PRD covers everything the Antigravity team needs to build the frontend and backend from scratch, including file structure, API contracts, inference pipeline steps, feature column ordering, logging requirements, and error handling.

---

## 2. Goals & Non-Goals

### Goals
- Accept weather feature inputs from the user via a clean web form
- Compute lag and rolling features dynamically from historical CSV data stored in the backend
- Normalize inputs using pre-computed z-score parameters and return a predicted power consumption value
- Display a visually impressive landing page with animated WebGL shader background
- Log every step of inference to the terminal (backend) and browser console (frontend)
- Run fully locally with zero cloud dependencies in v1
- Handle errors gracefully — invalid inputs, backend down, missing fields

### Non-Goals (v1)
- User authentication or session management
- Storing prediction history in any database
- Real-time sensor or live weather API integration
- Multi-zone prediction — Zone 1 only
- Mobile optimization — desktop-first only
- Docker or cloud deployment

---

## 3. Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend Framework | React + TypeScript | Vite for dev server |
| Styling | Tailwind CSS + shadcn/ui | Pre-built accessible components |
| Animated Background | WebGL Shader (provided component) | Copy as-is, no changes needed |
| Routing | React Router v6 | Two routes: / and /predict |
| API Calls | Native fetch or Axios | POST to FastAPI backend |
| Backend Framework | FastAPI (Python) | Native Python, easy model serving |
| ML Model | XGBoost (.pkl file) | Pre-trained, loaded at server startup |
| Historical Data Store | preprocessed.csv (flat file) | No database needed |
| Normalization Config | zscore_params.json | Pre-computed mean/std per feature |
| Logging — Backend | Python logging module | Prints to terminal with timestamps |
| Logging — Frontend | console.log / console.error | Visible in F12 browser console |
| CORS | fastapi.middleware.cors | Allow all origins for local dev |

---

## 4. Complete File Structure

### Backend

```
backend/
├── main.py                  # FastAPI app — routes, startup, CORS
├── inference.py             # All inference logic (lag, rolling, normalize, predict)
├── logger.py                # Logger config — shared across all files
├── model.pkl                # Trained XGBoost model (provided)
├── preprocessed.csv         # Historical data for lag/rolling computation (provided)
├── zscore_params.json       # Z-score mean/std per feature (provided)
├── feature_cols.json        # Exact feature column order (provided)
└── requirements.txt         # Python dependencies
```

### Frontend

```
frontend/
├── src/
│   ├── App.tsx                          # Router — maps / and /predict
│   ├── main.tsx                         # Entry point
│   ├── pages/
│   │   ├── Landing.tsx                  # Landing page with shader + CTA
│   │   └── Predict.tsx                  # Prediction form + output page
│   ├── components/
│   │   ├── ui/
│   │   │   └── shader-background.tsx    # Provided WebGL shader — copy as-is
│   │   ├── PredictionForm.tsx           # Input fields + submit button
│   │   ├── PredictionOutput.tsx         # Displays predicted value
│   │   └── LoadingSpinner.tsx           # Shown while API call is in flight
│   ├── api/
│   │   └── predict.ts                   # POST /predict — fetch call + types
│   ├── types/
│   │   └── prediction.ts                # TypeScript interfaces for req/res
│   └── utils/
│       └── formatters.ts                # Format watts to kW, format datetime
├── public/
├── index.html
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## 5. Pages & UI Specification

### 5.1 Landing Page — Route: /

The landing page is the entry point. Full screen animated WebGL background, centered content, single call to action.

| Element | Specification |
|---|---|
| Background | Full-screen WebGL shader animation — use ShaderBackground component exactly as provided. No modifications. |
| Product Name | "GridSense" — large centered white text overlaid on shader. Recommended: `text-6xl font-bold text-white` |
| Tagline | "10-minute power consumption forecasting for smart grid operators" — smaller subtitle. `text-xl text-gray-300` |
| CTA Button | "Make a Prediction" — centered below tagline. On click, navigate to /predict. Use shadcn Button component. |
| Footer | Bottom of page: "Powered by XGBoost  |  Tétouan City Grid Data, Morocco" — small muted text |
| Layout | Vertically and horizontally centered content stack over the shader background. Use absolute/fixed positioning. |

---

### 5.2 Prediction Page — Route: /predict

Two-panel layout. Left panel: input form. Right panel: prediction output. Both panels visible simultaneously on desktop.

#### Left Panel — Input Form

| Field Label | Input Type | Validation | Notes |
|---|---|---|---|
| Temperature (°C) | number | Required, any float | Accepts negative values |
| Humidity (%) | number | Required, 0–100 | Show error if out of range |
| Wind Speed (m/s) | number | Required, >= 0 | |
| General Diffuse Flows | number | Required, any float | No unit label needed |
| Diffuse Flows | number | Required, any float | No unit label needed |
| Date & Time | datetime-local | Required | Auto-fill to current datetime on page load. User can modify. |
| Make Prediction | Button | Disabled if any field empty | Shows loading spinner while API call in progress |

#### Right Panel — Output Display

| State | What to Show |
|---|---|
| Empty (before first prediction) | Placeholder text: "Enter weather conditions and click Make Prediction" |
| Loading | Spinner centered in panel with text "Predicting..." |
| Success | Large predicted value in watts (e.g. "34,210 W"). Below it, smaller kW equivalent (e.g. "34.21 kW"). Below that, the datetime used. |
| Error — API down | "Could not reach the prediction server. Make sure the backend is running on port 8000." |
| Error — Validation | Inline field-level error messages. Do not call API if form is invalid. |

#### Navigation
- Landing page CTA navigates to /predict
- "GridSense" logo or back arrow on /predict returns to /
- No other navigation needed

---

## 6. Backend Modules

### 6.1 main.py — App Entry Point
- Initialize FastAPI app
- Add CORS middleware — allow all origins, all methods, all headers (local dev only)
- On startup: load model.pkl into memory, load preprocessed.csv into a Pandas DataFrame, load zscore_params.json, load feature_cols.json — log each step
- Register `POST /predict` route — delegates to inference.py
- Register `GET /health` route — returns `{ status: ok }` for quick check

---

### 6.2 inference.py — Inference Pipeline

This is the core of the backend. All inference logic lives here. The function receives the raw request body and returns a predicted float value.

**Pipeline steps in order:**

1. Receive raw input — temperature, humidity, wind_speed, general_diffuse_flows, diffuse_flows, datetime string
2. Parse datetime — extract month, day, hour, minute, weekday (0=Monday), is_holiday (1 if weekend or Moroccan public holiday, else 0)
3. Load global CSV DataFrame into a local copy — **do NOT modify the global, always copy it**
4. Build new row dict with: Temperature, Humidity, WindSpeed, GeneralDiffuseFlows, DiffuseFlows from user input. Set `PowerConsumption_Zone1 = 0` as placeholder.
5. Append new row to the local DataFrame copy using `pd.concat`
6. Compute lag features on the extended DataFrame:
   - `lag_1 = shift(1)`
   - `lag_6 = shift(6)`
   - `lag_144 = shift(144)`
   - `lag_288 = shift(288)`
   - All on `PowerConsumption_Zone1` column
7. Compute rolling features:
   - `rolling_mean_6 = shift(1).rolling(6).mean()`
   - `rolling_std_6 = shift(1).rolling(6).std()`
   - `rolling_mean_144 = shift(1).rolling(144).mean()`
   - `rolling_std_144 = shift(1).rolling(144).std()`
8. Extract only the last row — this is the inference row
9. Apply z-score normalization to feature columns only (NOT time/holiday columns) using zscore_params.json: `value = (value - mean) / std`
10. Add datetime features to inference row: month, day, hour, minute, weekday, is_holiday — raw, not normalized
11. Assemble final feature vector using exact column order from feature_cols.json
12. Call `model.predict([feature_vector])` and return `prediction[0]` as a float

> **Critical:** Wrap the entire pipeline in try/except. Log the exception and raise HTTP 500 with a descriptive message.

---

### 6.3 logger.py — Logging Config
- Use Python's built-in `logging` module
- Format: `%(asctime)s — %(levelname)s — %(message)s`
- Level: `INFO`
- All other files import logger from this module — do not configure logging in each file separately

---

### 6.4 Morocco Public Holidays 2017 (Hardcoded)

Since the dataset covers only 2017, hardcode these dates for `is_holiday` computation:

| Date | Holiday |
|---|---|
| 2017-01-01 | New Year's Day |
| 2017-01-11 | Proclamation of Independence |
| 2017-05-01 | Labour Day |
| 2017-06-26 | Eid al-Fitr |
| 2017-06-27 | Eid al-Fitr (Day 2) |
| 2017-07-30 | Throne Day |
| 2017-08-14 | Oued Ed-Dahab Day |
| 2017-08-20 | Revolution Day |
| 2017-08-21 | Youth Day |
| 2017-09-01 | Eid al-Adha |
| 2017-09-02 | Eid al-Adha (Day 2) |
| 2017-09-21 | Islamic New Year |
| 2017-11-06 | Green March Day |
| 2017-11-18 | Independence Day |
| 2017-11-30 | Birthday of the Prophet |

Weekends (Saturday = 5, Sunday = 6 in Python `weekday()`) also count as `is_holiday = 1`.

---

## 7. API Contract

### 7.1 POST /predict

| Property | Value |
|---|---|
| Method | POST |
| URL | http://localhost:8000/predict |
| Content-Type | application/json |
| Auth | None |
| CORS | All origins allowed |

#### Request Body

| Field | Type | Required | Example | Notes |
|---|---|---|---|---|
| temperature | float | Yes | 18.5 | Degrees Celsius |
| humidity | float | Yes | 72.3 | Percentage 0–100 |
| wind_speed | float | Yes | 1.2 | m/s, must be >= 0 |
| general_diffuse_flows | float | Yes | 0.45 | Solar radiation value |
| diffuse_flows | float | Yes | 0.23 | Solar radiation value |
| datetime | string | Yes | 2017-06-15T14:30 | ISO 8601 format |

#### Success Response — HTTP 200

```json
{
  "prediction": 34210.56,
  "unit": "Watts",
  "datetime_used": "2017-06-15T14:30:00"
}
```

#### Error Responses

| HTTP Status | When | Response Body |
|---|---|---|
| 422 Unprocessable Entity | Missing or invalid field types | FastAPI default validation error with field-level detail |
| 500 Internal Server Error | Inference pipeline fails | `{ "detail": "Inference failed: <exception message>" }` |

---

### 7.2 GET /health

```json
{
  "status": "ok",
  "model_loaded": true,
  "csv_rows": 52128
}
```

---

## 8. Feature Column Order (Critical)

The model expects features in this exact order. Any deviation — including reordering, renaming, or adding extra columns — will produce incorrect predictions. This order must match `feature_cols.json` exactly.

| # | Column Name | Normalized? | Source |
|---|---|---|---|
| 1 | Temperature | Yes — z-score | User input |
| 2 | Humidity | Yes — z-score | User input |
| 3 | WindSpeed | Yes — z-score | User input |
| 4 | GeneralDiffuseFlows | Yes — z-score | User input |
| 5 | DiffuseFlows | Yes — z-score | User input |
| 6 | lag_1 | Yes — z-score | Computed: PowerConsumption_Zone1 at t-1 |
| 7 | lag_6 | Yes — z-score | Computed: PowerConsumption_Zone1 at t-6 |
| 8 | lag_144 | Yes — z-score | Computed: PowerConsumption_Zone1 at t-144 |
| 9 | lag_288 | Yes — z-score | Computed: PowerConsumption_Zone1 at t-288 |
| 10 | rolling_mean_6 | Yes — z-score | Computed: mean of last 6 values |
| 11 | rolling_std_6 | Yes — z-score | Computed: std of last 6 values |
| 12 | rolling_mean_144 | Yes — z-score | Computed: mean of last 144 values |
| 13 | rolling_std_144 | Yes — z-score | Computed: std of last 144 values |
| 14 | month | No — raw int | Extracted from datetime (1–12) |
| 15 | day | No — raw int | Extracted from datetime (1–31) |
| 16 | hour | No — raw int | Extracted from datetime (0–23) |
| 17 | minute | No — raw int | Extracted from datetime (0, 10, 20, 30, 40, 50) |
| 18 | weekday | No — raw int | Extracted from datetime (0=Monday, 6=Sunday) |
| 19 | is_holiday | No — binary | 1 if weekend or Moroccan public holiday, else 0 |

---

## 9. Logging Requirements

### 9.1 Backend Terminal Logs

Use Python's built-in `logging` module configured in `logger.py`. Every module imports the logger from there.

**Log format:**
```
%(asctime)s — %(levelname)s — %(message)s
```

**Required log events:**

Server startup — one log per asset loaded:
```
INFO — Model loaded from model.pkl
INFO — CSV loaded — 52128 rows
INFO — Z-score params loaded
INFO — Feature cols loaded — 19 features
```

Every POST /predict — log all incoming values:
```
INFO — POST /predict received — temp=18.5, humidity=72.3, wind=1.2, gdf=0.45, df=0.23, datetime=2017-06-15T14:30
```

Each inference step:
```
INFO — Datetime parsed — month=6, day=15, hour=14, minute=30, weekday=3, is_holiday=0
INFO — CSV copied into memory
INFO — New row appended — total rows: 52129
INFO — Lag features computed
INFO — Rolling features computed
INFO — Inference row extracted
INFO — Normalization applied
INFO — Feature vector assembled — 19 features
INFO — Prediction complete — 34210.56 W
```

On error:
```
ERROR — Inference failed: <full exception message>
```

---

### 9.2 Frontend Browser Console Logs (F12)

The F12 **Network tab** shows all HTTP requests automatically — no code needed for that.

The F12 **Console tab** requires explicit `console.log` calls at these points:

When Make Prediction button is clicked:
```
[GridSense] Predict clicked — { temperature: 18.5, humidity: 72.3, wind_speed: 1.2, general_diffuse_flows: 0.45, diffuse_flows: 0.23, datetime: '2017-06-15T14:30' }
```

When API request is sent:
```
[GridSense] Sending POST to http://localhost:8000/predict
```

When API response is received:
```
[GridSense] Response received — { prediction: 34210.56, unit: 'Watts', datetime_used: '2017-06-15T14:30:00' }
```

On any error:
```
[GridSense] ERROR — <error message>. Is the backend running on port 8000?
```

---

## 10. Error Handling

### 10.1 Frontend

| Scenario | What to Show User |
|---|---|
| Any required field is empty | Disable the Make Prediction button. Do not call API. |
| Humidity out of 0–100 range | Inline error: "Humidity must be between 0 and 100" |
| Wind speed is negative | Inline error: "Wind speed cannot be negative" |
| API call fails — network error | "Could not reach the prediction server. Make sure the backend is running on port 8000." |
| API returns HTTP 500 | "Prediction failed. Check the terminal for details." |
| API call takes > 10 seconds | "Request timed out. Please try again." |

### 10.2 Backend
- Wrap entire inference pipeline in try/except
- On any exception: log ERROR with full message, raise `HTTPException(status_code=500, detail=f'Inference failed: {str(e)}')`
- FastAPI handles 422 automatically for missing/wrong-type fields — no extra code needed

---

## 11. Non-Functional Requirements

| Requirement | Expectation |
|---|---|
| Response Time | Prediction response must return within 2 seconds on local machine |
| Model Loading | Model and CSV must be loaded once at startup — never reload per request |
| CSV Safety | Never write to preprocessed.csv during inference — always work on an in-memory copy |
| Browser Support | Chrome and Firefox latest versions only |
| Screen Size | Desktop only — minimum 1280px width. No mobile breakpoints required. |
| Concurrent Requests | Not a concern for v1 — single user local tool |
| Startup Time | Server must be ready within 10 seconds of uvicorn start |

---

## 12. Running Locally

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- Backend: http://localhost:8000
- Health check: http://localhost:8000/health

### Frontend
```bash
cd frontend
npm install
npm run dev
```
- Frontend: http://localhost:5173

### Verify It Works
- Open http://localhost:5173 — shader animation should appear on landing page
- Click Make a Prediction — prediction page should load
- Fill in all fields and click Make Prediction
- Check terminal — all inference steps should be logged
- Check F12 Console — request and response should be logged
- Check F12 Network tab — POST /predict should show 200 status

---

## 13. Backend requirements.txt

```
fastapi
uvicorn[standard]
pandas
numpy
xgboost
scikit-learn
python-multipart
pydantic
```
