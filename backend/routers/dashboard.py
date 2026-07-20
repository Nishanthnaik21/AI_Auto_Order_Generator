"""
Dashboard router — aggregated stats and chart data.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from auth import get_current_user

import crud
import schemas
from database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"], dependencies=[Depends(get_current_user)])


@router.get("/stats", response_model=schemas.DashboardStats)
def dashboard_stats(db: Session = Depends(get_db)):
    """Return key KPI counts for the dashboard stat cards."""
    return crud.get_dashboard_stats(db)


@router.get("/sales-chart", response_model=schemas.SalesChartData)
def sales_chart(months: int = 7, db: Session = Depends(get_db)):
    """Return monthly aggregated sales revenue for the line chart."""
    monthly = crud.get_monthly_sales(db, months=months)
    return {
        "labels": [m["label"] for m in monthly],
        "values": [m["value"] for m in monthly],
    }
