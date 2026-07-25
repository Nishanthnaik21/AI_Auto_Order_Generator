"""
AI Auto Order Generator — FastAPI Application Entry Point
Run: uvicorn main:app --reload --port 8000
Swagger UI: http://localhost:8000/docs
"""

import sys
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi_cache import FastAPICache
from fastapi_cache.backends.inmemory import InMemoryBackend

# Ensure ai/ module is importable from within backend/
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from database import engine, Base
import models  # noqa: F401 — required so SQLAlchemy registers all models

from routers import inventory, orders, suppliers, dashboard, auth

# ─── Create all tables ───────────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="AI Auto Order Generator",
    description=(
        "Intelligent inventory replenishment system for retail businesses. "
        "Monitors stock, forecasts demand using ML, generates purchase orders, "
        "and emails them to suppliers automatically."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

@app.on_event("startup")
async def startup():
    # Initialize cache using in-memory backend for simplicity
    # Swap to RedisBackend for distributed production deployment
    FastAPICache.init(InMemoryBackend(), prefix="fastapi-cache")

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",   # Alternative
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(dashboard.router)
app.include_router(inventory.router)
app.include_router(orders.router)
app.include_router(suppliers.router)
app.include_router(auth.router)


# ─── Health check ─────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {
        "status": "ok",
        "service": "AI Auto Order Generator API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
