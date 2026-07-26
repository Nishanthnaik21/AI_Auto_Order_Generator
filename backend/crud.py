"""
CRUD operations — all database read/write logic lives here.
"""

from datetime import datetime, timedelta, timezone
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import func, or_

import models
import schemas


# ─── Users ───────────────────────────────────────────────────────────────────

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate, hashed_password: str):
    db_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# ─── Suppliers ───────────────────────────────────────────────────────────────

def get_suppliers(db: Session) -> List[models.Supplier]:
    return db.query(models.Supplier).order_by(models.Supplier.name).all()


def get_supplier(db: Session, supplier_id: int) -> Optional[models.Supplier]:
    return db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()


def create_supplier(db: Session, supplier: schemas.SupplierCreate) -> models.Supplier:
    db_supplier = models.Supplier(**supplier.model_dump())
    db.add(db_supplier)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier


def update_supplier(db: Session, supplier_id: int, data: schemas.SupplierUpdate) -> Optional[models.Supplier]:
    db_supplier = get_supplier(db, supplier_id)
    if not db_supplier:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(db_supplier, field, value)
    db.commit()
    db.refresh(db_supplier)
    return db_supplier


# ─── Products ────────────────────────────────────────────────────────────────

def _make_product_code(db: Session, name: str) -> str:
    prefix = "PRD"
    count = db.query(models.Product).count() + 1
    return f"{prefix}-{count:04d}"


def get_products(db: Session, skip: int = 0, limit: int = 100,
                 search: Optional[str] = None,
                 category: Optional[str] = None) -> List[models.Product]:
    q = db.query(models.Product).options(joinedload(models.Product.supplier))
    if search:
        q = q.filter(models.Product.name.ilike(f"%{search}%"))
    if category:
        q = q.filter(models.Product.category == category)
    return q.order_by(models.Product.name).offset(skip).limit(limit).all()


def count_products(db: Session, search: Optional[str] = None,
                   category: Optional[str] = None) -> int:
    q = db.query(func.count(models.Product.id))
    if search:
        q = q.filter(models.Product.name.ilike(f"%{search}%"))
    if category:
        q = q.filter(models.Product.category == category)
    return q.scalar()


def get_product(db: Session, product_id: int) -> Optional[models.Product]:
    return db.query(models.Product).options(joinedload(models.Product.supplier)).filter(models.Product.id == product_id).first()


def get_low_stock_products(db: Session) -> List[models.Product]:
    """Return products where stock < reorder_level."""
    return (
        db.query(models.Product)
        .options(joinedload(models.Product.supplier))
        .filter(models.Product.stock < models.Product.reorder_level)
        .order_by(models.Product.stock.asc())
        .all()
    )


def create_product(db: Session, product: schemas.ProductCreate) -> models.Product:
    db_product = models.Product(
        **product.model_dump(),
        product_code=_make_product_code(db, product.name),
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def update_product(db: Session, product_id: int, data: schemas.ProductUpdate) -> Optional[models.Product]:
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(db_product, field, value)
    db_product.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(db_product)
    return db_product


def delete_product(db: Session, product_id: int) -> bool:
    db_product = get_product(db, product_id)
    if not db_product:
        return False
    db.delete(db_product)
    db.commit()
    return True


# ─── Sales Records ────────────────────────────────────────────────────────────

def get_sales_for_product(db: Session, product_id: int,
                           days: int = 90) -> List[models.SalesRecord]:
    since = datetime.now(timezone.utc) - timedelta(days=days)
    return (
        db.query(models.SalesRecord)
        .filter(
            models.SalesRecord.product_id == product_id,
            models.SalesRecord.sale_date >= since,
        )
        .order_by(models.SalesRecord.sale_date)
        .all()
    )


def create_sales_record(db: Session, record: schemas.SalesRecordCreate) -> models.SalesRecord:
    db_record = models.SalesRecord(**record.model_dump())
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


def get_monthly_sales(db: Session, months: int = 7):
    """Aggregate total sales revenue per month for the chart."""
    results = []
    now = datetime.now(timezone.utc)
    for i in range(months - 1, -1, -1):
        month_start = (now.replace(day=1) - timedelta(days=30 * i)).replace(
            day=1, hour=0, minute=0, second=0, microsecond=0
        )
        if i == 0:
            month_end = now
        else:
            month_end = (month_start + timedelta(days=32)).replace(day=1)

        total = (
            db.query(func.sum(models.SalesRecord.quantity_sold * models.Product.unit_price))
            .join(models.Product, models.SalesRecord.product_id == models.Product.id)
            .filter(
                models.SalesRecord.sale_date >= month_start,
                models.SalesRecord.sale_date < month_end,
            )
            .scalar()
        ) or 0.0

        results.append({
            "label": month_start.strftime("%b"),
            "value": round(float(total), 2),
        })
    return results


# ─── Purchase Orders ──────────────────────────────────────────────────────────

def _next_po_number(db: Session) -> str:
    count = db.query(func.count(models.PurchaseOrder.id)).scalar()
    year = datetime.now(timezone.utc).year
    return f"PO-{year}-{(count + 1):04d}"


def get_purchase_orders(db: Session, skip: int = 0,
                        limit: int = 50) -> List[models.PurchaseOrder]:
    return (
        db.query(models.PurchaseOrder)
        .options(
            joinedload(models.PurchaseOrder.supplier),
            selectinload(models.PurchaseOrder.items).joinedload(models.POItem.product),
        )
        .order_by(models.PurchaseOrder.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_purchase_order(db: Session, po_id: int) -> Optional[models.PurchaseOrder]:
    return (
        db.query(models.PurchaseOrder)
        .options(
            joinedload(models.PurchaseOrder.supplier),
            selectinload(models.PurchaseOrder.items).joinedload(models.POItem.product),
        )
        .filter(models.PurchaseOrder.id == po_id)
        .first()
    )


def create_purchase_order(db: Session, po_data: schemas.PurchaseOrderCreate,
                          is_ai_generated: bool = False) -> models.PurchaseOrder:
    total = sum(item.quantity * item.unit_price for item in po_data.items)
    db_po = models.PurchaseOrder(
        po_number=_next_po_number(db),
        supplier_id=po_data.supplier_id,
        status="Generated",
        total_amount=round(total, 2),
        is_ai_generated=is_ai_generated,
        notes=po_data.notes,
    )
    db.add(db_po)
    db.flush()  # get db_po.id before adding items

    for item in po_data.items:
        db_item = models.POItem(
            po_id=db_po.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
        )
        db.add(db_item)

    db.commit()
    db.refresh(db_po)
    return db_po


def update_po_status(db: Session, po_id: int, status: str) -> Optional[models.PurchaseOrder]:
    db_po = get_purchase_order(db, po_id)
    if not db_po:
        return None
    db_po.status = status
    db.commit()
    db.refresh(db_po)
    return db_po


# ─── Dashboard Stats ──────────────────────────────────────────────────────────

def get_dashboard_stats(db: Session) -> dict:
    total_products = db.query(func.count(models.Product.id)).scalar() or 0
    low_stock_count = db.query(func.count(models.Product.id)).filter(
        models.Product.stock < models.Product.reorder_level
    ).scalar() or 0
    critical_count = db.query(func.count(models.Product.id)).filter(
        or_(models.Product.stock == 0, models.Product.stock < models.Product.reorder_level * 0.25)
    ).scalar() or 0
    pending_orders = db.query(func.count(models.PurchaseOrder.id)).filter(
        models.PurchaseOrder.status.in_(["Generated", "Sent via Email"])
    ).scalar() or 0
    total_order_value = db.query(func.sum(models.PurchaseOrder.total_amount)).scalar() or 0.0
    one_week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    ai_this_week = db.query(func.count(models.PurchaseOrder.id)).filter(
        models.PurchaseOrder.is_ai_generated == True,
        models.PurchaseOrder.created_at >= one_week_ago,
    ).scalar() or 0

    return {
        "total_products": total_products,
        "low_stock_count": low_stock_count,
        "critical_count": critical_count,
        "pending_orders": pending_orders,
        "total_order_value": round(float(total_order_value), 2),
        "ai_generated_this_week": ai_this_week,
    }
