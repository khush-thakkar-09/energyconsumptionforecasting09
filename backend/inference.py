import pandas as pd
import numpy as np
from datetime import datetime
from logger import logger


# Morocco public holidays 2017
MOROCCO_HOLIDAYS_2017 = {
    "2017-01-01",  # New Year's Day
    "2017-01-11",  # Proclamation of Independence
    "2017-05-01",  # Labour Day
    "2017-06-26",  # Eid al-Fitr
    "2017-06-27",  # Eid al-Fitr (Day 2)
    "2017-07-30",  # Throne Day
    "2017-08-14",  # Oued Ed-Dahab Day
    "2017-08-20",  # Revolution Day
    "2017-08-21",  # Youth Day
    "2017-09-01",  # Eid al-Adha
    "2017-09-02",  # Eid al-Adha (Day 2)
    "2017-09-21",  # Islamic New Year
    "2017-11-06",  # Green March Day
    "2017-11-18",  # Independence Day
    "2017-11-30",  # Birthday of the Prophet
}


def run_inference(
    temperature: float,
    humidity: float,
    wind_speed: float,
    general_diffuse_flows: float,
    diffuse_flows: float,
    datetime_str: str,
    model,
    csv_df: pd.DataFrame,
    zscore_params: dict,
    feature_cols: list,
) -> float:
    """
    Full inference pipeline. Returns predicted power consumption (float).
    """
    from fastapi import HTTPException

    try:
        # Step 1: Log incoming values
        logger.info(
            f"POST /predict received — temp={temperature}, humidity={humidity}, "
            f"wind={wind_speed}, gdf={general_diffuse_flows}, df={diffuse_flows}, "
            f"datetime={datetime_str}"
        )

        # Step 2: Parse datetime
        dt = datetime.fromisoformat(datetime_str)
        month = dt.month
        day = dt.day
        hour = dt.hour
        minute = dt.minute
        weekday = dt.weekday()  # 0=Monday
        date_str = dt.strftime("%Y-%m-%d")
        is_holiday = 1 if (weekday >= 5 or date_str in MOROCCO_HOLIDAYS_2017) else 0
        logger.info(
            f"Datetime parsed — month={month}, day={day}, hour={hour}, "
            f"minute={minute}, weekday={weekday}, is_holiday={is_holiday}"
        )

        # Step 3: Copy global CSV into local memory
        local_df = csv_df.copy()
        logger.info("CSV copied into memory")

        # Step 4: Build new row
        new_row = {
            "Temperature": temperature,
            "Humidity": humidity,
            "WindSpeed": wind_speed,
            "GeneralDiffuseFlows": general_diffuse_flows,
            "DiffuseFlows": diffuse_flows,
            "PowerConsumption_Zone1": 0,
        }

        # Step 5: Append new row
        new_row_df = pd.DataFrame([new_row])
        local_df = pd.concat([local_df, new_row_df], ignore_index=True)
        logger.info(f"New row appended — total rows: {len(local_df)}")

        # Step 6: Compute lag features
        local_df["lag_1"] = local_df["PowerConsumption_Zone1"].shift(1)
        local_df["lag_6"] = local_df["PowerConsumption_Zone1"].shift(6)
        local_df["lag_144"] = local_df["PowerConsumption_Zone1"].shift(144)
        local_df["lag_288"] = local_df["PowerConsumption_Zone1"].shift(288)
        logger.info("Lag features computed")

        # Step 7: Compute rolling features
        shifted = local_df["PowerConsumption_Zone1"].shift(1)
        local_df["rolling_mean_6"] = shifted.rolling(6).mean()
        local_df["rolling_std_6"] = shifted.rolling(6).std()
        local_df["rolling_mean_144"] = shifted.rolling(144).mean()
        local_df["rolling_std_144"] = shifted.rolling(144).std()
        logger.info("Rolling features computed")

        # Step 8: Extract last row (inference row)
        inference_row = local_df.iloc[-1].copy()
        logger.info("Inference row extracted")

        # Step 9: Z-score normalization on feature columns only
        # Columns to normalize: those present in zscore_params
        for col, params in zscore_params.items():
            if col in inference_row.index:
                mean = params["mean"]
                std = params["std"]
                inference_row[col] = (inference_row[col] - mean) / std
        logger.info("Normalization applied")

        # Step 10: Add datetime features to inference row
        inference_row["month"] = month
        inference_row["day"] = day
        inference_row["hour"] = hour
        inference_row["minute"] = minute
        inference_row["weekday"] = weekday
        inference_row["is_holiday"] = is_holiday

        # Step 11: Assemble feature vector in exact order from feature_cols.json
        feature_vector = [float(inference_row[col]) for col in feature_cols]
        logger.info(f"Feature vector assembled — {len(feature_vector)} features")

        # Step 12: Predict
        prediction = model.predict(np.array([feature_vector]))[0]
        prediction = float(prediction)
        logger.info(f"Prediction complete — {prediction:.2f} W")

        return prediction

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Inference failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Inference failed: {str(e)}")
