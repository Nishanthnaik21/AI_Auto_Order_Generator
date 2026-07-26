"""
AI Demand Forecaster
====================
Uses scikit-learn (RandomForestRegressor) to forecast demand for each product
based on historical sales records.

Features used:
  - Day-of-week (0–6)
  - Day-of-month (1–31)
  - Month (1–12)
  - Trend (sequential day index)
  - Is-Weekend (0 or 1)

Falls back to a simple moving average when insufficient data is available
(< 7 sales records).
"""

import sys
import os
from datetime import datetime, timedelta, timezone
from typing import Optional

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sqlalchemy.orm import Session

# Allow running standalone from ai/ directory
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../backend"))

MIN_RECORDS_FOR_ML = 7  # minimum sales records needed to train the model
FORECAST_DAYS = 30       # how many days ahead to predict


def _build_features(dates: pd.DatetimeIndex) -> np.ndarray:
    """Extract temporal features from an array of dates."""
    return np.column_stack([
        dates.dayofweek,          # 0 = Monday
        dates.day,
        dates.month,
        np.arange(len(dates)),    # linear trend
        (dates.dayofweek >= 5).astype(int), # weekend flag
    ])


def forecast_product(
    db: Session,
    product_id: int,
    reorder_level: int,
) -> dict:
    """
    Forecast 30-day demand for a product.

    Returns:
        {
            "product_id": int,
            "predicted_demand_30d": float,
            "recommended_reorder_qty": int,
            "method": str   # "ml" | "moving_average" | "fallback"
        }
    """
    # Import here to avoid circular imports when called from backend
    import importlib
    crud = importlib.import_module("crud")

    records = crud.get_sales_for_product(db, product_id, days=90)

    if len(records) >= MIN_RECORDS_FOR_ML:
        # ── ML path ─────────────────────────────────────────────────────────
        df = pd.DataFrame({
            "date": pd.to_datetime([r.sale_date for r in records]),
            "qty": [r.quantity_sold for r in records],
        })
        df = df.sort_values("date")

        # Daily aggregation
        df_daily = (
            df.groupby(df["date"].dt.date)["qty"]
            .sum()
            .reset_index()
        )
        df_daily.columns = ["date", "qty"]
        df_daily["date"] = pd.to_datetime(df_daily["date"])

        X_dates = pd.DatetimeIndex(df_daily["date"])
        X = _build_features(X_dates)
        y = df_daily["qty"].values

        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)

        model = RandomForestRegressor(n_estimators=35, max_depth=8, random_state=42, n_jobs=-1)
        model.fit(X_scaled, y)

        # Predict next FORECAST_DAYS days
        last_idx = len(df_daily)
        future_dates = pd.date_range(
            start=datetime.now(timezone.utc).date() + timedelta(days=1),
            periods=FORECAST_DAYS,
        )
        X_future = _build_features(future_dates)
        X_future[:, 3] = np.arange(last_idx, last_idx + FORECAST_DAYS)  # trend
        X_future_scaled = scaler.transform(X_future)

        predicted_daily = model.predict(X_future_scaled)
        predicted_30d = float(np.clip(predicted_daily, 0, None).sum())
        method = "ml_rf"

    elif len(records) >= 3:
        # ── Moving average fallback ──────────────────────────────────────────
        avg_daily = np.mean([r.quantity_sold for r in records])
        predicted_30d = float(avg_daily * FORECAST_DAYS)
        method = "moving_average"

    else:
        # ── Minimal fallback — use reorder level ────────────────────────────
        predicted_30d = float(reorder_level * 1.5)
        method = "fallback"

    # Add a 20% safety buffer on top of the forecast
    safety_buffer = 0.20
    recommended_qty = int(np.ceil(predicted_30d * (1 + safety_buffer)))
    recommended_qty = max(recommended_qty, reorder_level)  # never order less than reorder level

    return {
        "product_id": product_id,
        "predicted_demand_30d": round(predicted_30d, 1),
        "recommended_reorder_qty": recommended_qty,
        "method": method,
    }

def evaluate_forecaster(db: Session) -> dict:
    """Evaluate the regression model across all products with sufficient data."""
    import importlib
    crud = importlib.import_module("crud")
    from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
    
    products = crud.get_products(db)
    y_true_all = []
    y_pred_all = []
    
    for product in products:
        records = crud.get_sales_for_product(db, product.id, days=90)
        if len(records) >= MIN_RECORDS_FOR_ML:
            df = pd.DataFrame({
                "date": pd.to_datetime([r.sale_date for r in records]),
                "qty": [r.quantity_sold for r in records],
            })
            df = df.sort_values("date")
            df_daily = df.groupby(df["date"].dt.date)["qty"].sum().reset_index()
            df_daily.columns = ["date", "qty"]
            df_daily["date"] = pd.to_datetime(df_daily["date"])
            
            if len(df_daily) < 10:
                continue
                
            split_idx = int(len(df_daily) * 0.8)
            train_df = df_daily.iloc[:split_idx]
            test_df = df_daily.iloc[split_idx:]
            
            if len(train_df) == 0 or len(test_df) == 0:
                continue
            
            X_train = _build_features(pd.DatetimeIndex(train_df["date"]))
            y_train = train_df["qty"].values
            X_test = _build_features(pd.DatetimeIndex(test_df["date"]))
            # Adjust trend for test
            last_train_idx = len(train_df) - 1
            X_test[:, 3] = np.arange(last_train_idx + 1, last_train_idx + 1 + len(test_df))
            y_test = test_df["qty"].values
            
            scaler = StandardScaler()
            X_train_scaled = scaler.fit_transform(X_train)
            X_test_scaled = scaler.transform(X_test)
            
            model = RandomForestRegressor(n_estimators=35, max_depth=8, random_state=42, n_jobs=-1)
            model.fit(X_train_scaled, y_train)
            
            preds = model.predict(X_test_scaled)
            y_true_all.extend(y_test)
            y_pred_all.extend(preds)
            
    if not y_true_all:
        return {"r2_score": 0.0, "mae": 0.0, "rmse": 0.0}
        
    mae = mean_absolute_error(y_true_all, y_pred_all)
    rmse = root_mean_squared_error(y_true_all, y_pred_all)
    r2 = r2_score(y_true_all, y_pred_all)
    
    return {
        "r2_score": round(r2, 4),
        "mae": round(mae, 4),
        "rmse": round(rmse, 4)
    }

