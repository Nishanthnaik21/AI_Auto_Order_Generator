"""
Inventory router — manage products and stock levels.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from auth import get_current_user

import crud
import models
import schemas
from database import get_db

router = APIRouter(prefix="/api/inventory", tags=["Inventory"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=dict)
def list_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=500),
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """List all products with pagination, search, and category filter."""
    products = crud.get_products(db, skip=skip, limit=limit, search=search, category=category)
    total = crud.count_products(db, search=search, category=category)
    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "items": [schemas.ProductOut.model_validate(p) for p in products],
    }


@router.get("/low-stock", response_model=List[schemas.ProductOut])
def low_stock_items(db: Session = Depends(get_db)):
    """Get all items below their reorder level."""
    return crud.get_low_stock_products(db)


@router.get("/stats")
def inventory_stats(db: Session = Depends(get_db)):
    """Quick stat counts for badges."""
    total = db.query(func.count(models.Product.id)).scalar() or 0
    low_stock = db.query(func.count(models.Product.id)).filter(
        models.Product.stock < models.Product.reorder_level
    ).scalar() or 0
    critical = db.query(func.count(models.Product.id)).filter(
        or_(models.Product.stock == 0, models.Product.stock < models.Product.reorder_level * 0.25)
    ).scalar() or 0
    cat_rows = db.query(models.Product.category).distinct().all()
    categories = sorted([r[0] for r in cat_rows if r[0]])
    return {
        "total": total,
        "low_stock": low_stock,
        "critical": critical,
        "categories": categories,
    }


@router.get("/{product_id}", response_model=schemas.ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = crud.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("", response_model=schemas.ProductOut, status_code=201)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    return crud.create_product(db, product)


@router.put("/{product_id}", response_model=schemas.ProductOut)
def update_product(product_id: int, data: schemas.ProductUpdate, db: Session = Depends(get_db)):
    updated = crud.update_product(db, product_id, data)
    if not updated:
        raise HTTPException(status_code=404, detail="Product not found")
    return updated


@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    if not crud.delete_product(db, product_id):
        raise HTTPException(status_code=404, detail="Product not found")
