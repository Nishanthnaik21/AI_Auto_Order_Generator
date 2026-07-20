"""
Pydantic schemas for request/response validation.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# ─── Auth / User ─────────────────────────────────────────────────────────────

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool

    model_config = {"from_attributes": True}

class Token(BaseModel):
    access_token: str
    token_type: str

# ─── Supplier ────────────────────────────────────────────────────────────────

class SupplierBase(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None


class SupplierCreate(SupplierBase):
    pass


class SupplierUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class SupplierOut(SupplierBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Product ─────────────────────────────────────────────────────────────────

class ProductBase(BaseModel):
    name: str
    category: str
    stock: int
    reorder_level: int
    unit_price: float
    supplier_id: Optional[int] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    stock: Optional[int] = None
    reorder_level: Optional[int] = None
    unit_price: Optional[float] = None
    supplier_id: Optional[int] = None


class ProductOut(ProductBase):
    id: int
    product_code: str
    status: str
    updated_at: Optional[datetime] = None
    supplier: Optional[SupplierOut] = None

    model_config = {"from_attributes": True}


# ─── Sales Records ────────────────────────────────────────────────────────────

class SalesRecordCreate(BaseModel):
    product_id: int
    quantity_sold: int
    sale_date: Optional[datetime] = None


class SalesRecordOut(SalesRecordCreate):
    id: int
    sale_date: datetime

    model_config = {"from_attributes": True}


# ─── PO Items ────────────────────────────────────────────────────────────────

class POItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    subtotal: float
    product: Optional[ProductOut] = None

    model_config = {"from_attributes": True}


# ─── Purchase Orders ──────────────────────────────────────────────────────────

class POItemCreate(BaseModel):
    product_id: int
    quantity: int
    unit_price: float


class PurchaseOrderCreate(BaseModel):
    supplier_id: int
    items: List[POItemCreate]
    notes: Optional[str] = None


class PurchaseOrderStatusUpdate(BaseModel):
    status: str


class PurchaseOrderOut(BaseModel):
    id: int
    po_number: str
    supplier_id: int
    status: str
    total_amount: float
    is_ai_generated: bool
    notes: Optional[str] = None
    created_at: datetime
    supplier: Optional[SupplierOut] = None
    items: List[POItemOut] = []

    model_config = {"from_attributes": True}


# ─── Dashboard ───────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_products: int
    low_stock_count: int
    critical_count: int
    pending_orders: int
    total_order_value: float
    ai_generated_this_week: int


class SalesChartData(BaseModel):
    labels: List[str]
    values: List[float]


# ─── AI Forecast ──────────────────────────────────────────────────────────────

class ForecastResult(BaseModel):
    product_id: int
    product_name: str
    current_stock: int
    predicted_demand_30d: float
    recommended_reorder_qty: int

class RegressionMetrics(BaseModel):
    r2_score: float
    mae: float
    rmse: float

class ClassificationMetrics(BaseModel):
    accuracy: float
    f1_score: float
    recall: float
    roc_auc: float

class AIMetricsResponse(BaseModel):
    regression: RegressionMetrics
    classification: ClassificationMetrics
