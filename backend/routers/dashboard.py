"""
Dashboard router — aggregated stats and chart data.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from auth import get_current_user
from fastapi_cache.decorator import cache

import crud
import schemas
from database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"], dependencies=[Depends(get_current_user)])


@router.get("/stats", response_model=schemas.DashboardStats)
@cache(expire=300)
def dashboard_stats(db: Session = Depends(get_db)):
    """Return key KPI counts for the dashboard stat cards."""
    return crud.get_dashboard_stats(db)


@router.get("/sales-chart", response_model=schemas.SalesChartData)
@cache(expire=300)
def sales_chart(months: int = 7, db: Session = Depends(get_db)):
    """Return monthly aggregated sales revenue for the line chart."""
    monthly = crud.get_monthly_sales(db, months=months)
    return {
        "labels": [m["label"] for m in monthly],
        "values": [m["value"] for m in monthly],
    }

@router.get("/ai-metrics", response_model=schemas.AIMetricsResponse)
@cache(expire=300)
def ai_metrics(db: Session = Depends(get_db)):
    """Return evaluation metrics for both the Regression Forecaster and Classification Stockout models."""
    from ai.demand_forecaster import evaluate_forecaster
    from ai.stockout_classifier import evaluate_classifier
    
    regression_metrics = evaluate_forecaster(db)
    classification_metrics = evaluate_classifier(db)
    
    return {
        "regression": regression_metrics,
        "classification": classification_metrics
    }
