"""
Seed Data — Populates the database with realistic demo data.
Run: python seed_data.py  (from the backend/ directory)
"""

import sys
import os
import random
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine, Base
import models
import schemas
import auth

# Create all tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()


def seed():
    # ── Check if already seeded ────────────────────────────────────────────────
    # Removed early return so we can seed users even if suppliers exist

    print("[INFO] Seeding database...")

    # ── Users ─────────────────────────────────────────────────────────────────
    if db.query(models.User).count() == 0:
        hashed_pw = auth.get_password_hash("admin")
        admin = models.User(username="admin", hashed_password=hashed_pw)
        db.add(admin)
        db.commit()

    # ── Suppliers ─────────────────────────────────────────────────────────────
    if db.query(models.Supplier).count() == 0:
        suppliers_data = [
            {"name": "PharmaCorp Inc.",    "email": "orders@pharmacorp.com",   "phone": "+1-800-555-0101", "address": "123 Pharma Ave, Mumbai, MH 400001"},
            {"name": "MedSupply Co.",      "email": "supply@medsupply.com",    "phone": "+1-800-555-0102", "address": "456 Medical Blvd, Delhi, DL 110001"},
            {"name": "CleanCo Hygiene",    "email": "orders@cleanco.com",      "phone": "+1-800-555-0103", "address": "789 Clean St, Bangalore, KA 560001"},
            {"name": "HealthPlus Ltd.",    "email": "purchase@healthplus.com", "phone": "+1-800-555-0104", "address": "321 Health Park, Chennai, TN 600001"},
            {"name": "BioTech Supplies",   "email": "orders@biotech.com",      "phone": "+1-800-555-0105", "address": "654 Bio Lane, Hyderabad, TS 500001"},
        ]
        suppliers = []
        for s in suppliers_data:
            obj = models.Supplier(**s)
            db.add(obj)
            suppliers.append(obj)
        db.flush()

        # ── Products ──────────────────────────────────────────────────────────────
        products_data = [
            # Critical / Low Stock items
            {"name": "Paracetamol 500mg",         "category": "Medicine",     "stock": 15,  "reorder_level": 50,  "unit_price": 25.00,   "supplier_idx": 0},
            {"name": "Surgical Masks (Box of 50)", "category": "Supplies",    "stock": 5,   "reorder_level": 20,  "unit_price": 250.00,  "supplier_idx": 1},
            {"name": "Hand Sanitizer 500ml",       "category": "Hygiene",     "stock": 12,  "reorder_level": 40,  "unit_price": 150.00,  "supplier_idx": 2},
            {"name": "Vitamin C 1000mg",           "category": "Supplements", "stock": 8,   "reorder_level": 30,  "unit_price": 120.00,  "supplier_idx": 0},
            {"name": "Ibuprofen 400mg",            "category": "Medicine",    "stock": 18,  "reorder_level": 60,  "unit_price": 35.00,   "supplier_idx": 3},
            {"name": "Insulin (Vial 10ml)",        "category": "Medicine",    "stock": 3,   "reorder_level": 15,  "unit_price": 1500.00, "supplier_idx": 0},
            # In Stock items
            {"name": "Amoxicillin 250mg",          "category": "Medicine",    "stock": 120, "reorder_level": 40,  "unit_price": 110.00,  "supplier_idx": 3},
            {"name": "Band-Aid (Pack of 100)",     "category": "Supplies",    "stock": 85,  "reorder_level": 30,  "unit_price": 95.00,   "supplier_idx": 1},
            {"name": "Thermometer (Digital)",      "category": "Equipment",   "stock": 45,  "reorder_level": 15,  "unit_price": 450.00,  "supplier_idx": 4},
            {"name": "Blood Pressure Monitor",     "category": "Equipment",   "stock": 22,  "reorder_level": 8,   "unit_price": 1850.00, "supplier_idx": 4},
            {"name": "Zinc Tablets 50mg",          "category": "Supplements", "stock": 200, "reorder_level": 60,  "unit_price": 45.00,   "supplier_idx": 0},
            {"name": "Antiseptic Solution 500ml",  "category": "Hygiene",     "stock": 60,  "reorder_level": 20,  "unit_price": 180.00,  "supplier_idx": 2},
            {"name": "Disposable Gloves (100pk)",  "category": "Supplies",    "stock": 35,  "reorder_level": 25,  "unit_price": 350.00,  "supplier_idx": 1},
            {"name": "Omega-3 Fish Oil",           "category": "Supplements", "stock": 88,  "reorder_level": 30,  "unit_price": 240.00,  "supplier_idx": 3},
            {"name": "Cough Syrup 100ml",          "category": "Medicine",    "stock": 40,  "reorder_level": 25,  "unit_price": 125.00,  "supplier_idx": 0},
        ]

        products = []
        for i, p in enumerate(products_data):
            supplier_idx = p.pop("supplier_idx")
            obj = models.Product(
                product_code=f"PRD-{(i+1):04d}",
                supplier_id=suppliers[supplier_idx].id,
                **p,
            )
            db.add(obj)
            products.append(obj)
        db.flush()

        # ── Sales Records (last 90 days) ──────────────────────────────────────────
        now = datetime.now(timezone.utc)
        for product in products:
            # Generate 30–90 sales events per product, scattered over last 90 days
            num_events = random.randint(30, 90)
            for _ in range(num_events):
                days_ago = random.randint(0, 89)
                sale_date = now - timedelta(days=days_ago, hours=random.randint(0, 23))
                qty = random.randint(1, 15)
                db.add(models.SalesRecord(
                    product_id=product.id,
                    quantity_sold=qty,
                    sale_date=sale_date,
                ))

        # ── Sample Purchase Orders ────────────────────────────────────────────────
        po_templates = [
            {
                "supplier_idx": 0, "status": "Received", "is_ai": True,
                "days_ago": 20,
                "items": [(products[0], 100), (products[3], 60), (products[14], 50)],
            },
            {
                "supplier_idx": 1, "status": "Sent via Email", "is_ai": True,
                "days_ago": 3,
                "items": [(products[1], 40), (products[7], 50), (products[12], 60)],
            },
            {
                "supplier_idx": 2, "status": "Confirmed", "is_ai": False,
                "days_ago": 7,
                "items": [(products[2], 80), (products[11], 30)],
            },
            {
                "supplier_idx": 3, "status": "Cancelled", "is_ai": False,
                "days_ago": 10,
                "items": [(products[4], 120), (products[6], 80)],
            },
            {
                "supplier_idx": 0, "status": "Generated", "is_ai": True,
                "days_ago": 0,
                "items": [(products[0], 80), (products[5], 20)],
            },
        ]

        for idx, template in enumerate(po_templates):
            created_at = now - timedelta(days=template["days_ago"])
            year = created_at.year
            po_number = f"PO-{year}-{(idx+1):04d}"
            total = sum(p.unit_price * qty for p, qty in template["items"])

            po = models.PurchaseOrder(
                po_number=po_number,
                supplier_id=suppliers[template["supplier_idx"]].id,
                status=template["status"],
                total_amount=round(total, 2),
                is_ai_generated=template["is_ai"],
                notes="Auto-generated by AI engine." if template["is_ai"] else "Manual order.",
                created_at=created_at,
            )
            db.add(po)
            db.flush()

            for product, qty in template["items"]:
                db.add(models.POItem(
                    po_id=po.id,
                    product_id=product.id,
                    quantity=qty,
                    unit_price=product.unit_price,
                ))

        print(f"[DONE] Seeded: {len(suppliers)} suppliers, {len(products)} products, 5 purchase orders.")
        print("   Sales records: ~{} entries".format(len(products) * 60))

    db.commit()

if __name__ == "__main__":
    try:
        seed()
    finally:
        db.close()
