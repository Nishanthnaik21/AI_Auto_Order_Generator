"""
AI Stockout Classifier
======================
Uses scikit-learn (RandomForestClassifier) to predict whether a product is likely
to go out of stock in the next 30 days.

Features used:
  - Current Stock
  - Reorder Level
  - Unit Price
  - Last 30 days total sales

Target:
  - 1 if demand over next 30 days > current stock, else 0
"""

import sys
import os
import numpy as np
import pandas as pd
from sqlalchemy.orm import Session
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score, recall_score, roc_auc_score

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../backend"))

def evaluate_classifier(db: Session) -> dict:
    import importlib
    crud = importlib.import_module("crud")
    
    products = crud.get_products(db)
    
    X_data = []
    y_data = []
    
    for product in products:
        records = crud.get_sales_for_product(db, product.id, days=90)
        
        if len(records) < 14:
            continue
            
        df = pd.DataFrame({
            "date": pd.to_datetime([r.sale_date for r in records]),
            "qty": [r.quantity_sold for r in records],
        }).sort_values("date")
        
        max_date = df["date"].max()
        cutoff_date = max_date - pd.Timedelta(days=30)
        
        past_sales = df[df["date"] <= cutoff_date]
        future_sales = df[df["date"] > cutoff_date]
        
        past_30d_total = past_sales[past_sales["date"] >= cutoff_date - pd.Timedelta(days=30)]["qty"].sum()
        future_30d_total = future_sales["qty"].sum()
        
        features = [
            product.stock,
            product.reorder_level,
            product.unit_price,
            past_30d_total
        ]
        
        target = 1 if future_30d_total > product.stock else 0
        
        X_data.append(features)
        y_data.append(target)
        
    if len(X_data) < 10:
        return {"accuracy": 0.0, "f1_score": 0.0, "recall": 0.0, "roc_auc": 0.0}
        
    X = np.array(X_data)
    y = np.array(y_data)
    
    stratify_col = y if len(set(y)) > 1 else None
    
    try:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=stratify_col
        )
    except ValueError:
        # If stratification fails due to too few samples of a class, fall back to random split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    model = RandomForestClassifier(n_estimators=35, max_depth=8, random_state=42, n_jobs=-1)
    model.fit(X_train_scaled, y_train)
    
    preds = model.predict(X_test_scaled)
    
    try:
        probs = model.predict_proba(X_test_scaled)[:, 1]
        roc_auc = roc_auc_score(y_test, probs)
        if np.isnan(roc_auc):
            roc_auc = 0.0
    except Exception:
        roc_auc = 0.0
        
    acc = accuracy_score(y_test, preds)
    f1 = f1_score(y_test, preds, zero_division=0)
    rec = recall_score(y_test, preds, zero_division=0)
    
    return {
        "accuracy": float(round(acc, 4)),
        "f1_score": float(round(f1, 4)),
        "recall": float(round(rec, 4)),
        "roc_auc": float(round(roc_auc, 4))
    }
