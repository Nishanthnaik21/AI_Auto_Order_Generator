"""
Purchase Orders router — generate, manage, download, and email POs.
"""

import sys
import os
from typing import List
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from auth import get_current_user
import io

import crud
import schemas
from database import get_db

# Add parent directory to path for ai module
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

router = APIRouter(prefix="/api/orders", tags=["Purchase Orders"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=List[schemas.PurchaseOrderOut])
def list_orders(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    """List all purchase orders, newest first."""
    return crud.get_purchase_orders(db, skip=skip, limit=limit)


@router.get("/{po_id}", response_model=schemas.PurchaseOrderOut)
def get_order(po_id: int, db: Session = Depends(get_db)):
    po = crud.get_purchase_order(db, po_id)
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    return po


@router.post("", response_model=schemas.PurchaseOrderOut, status_code=201)
def create_manual_order(po_data: schemas.PurchaseOrderCreate, db: Session = Depends(get_db)):
    """Create a manual purchase order."""
    supplier = crud.get_supplier(db, po_data.supplier_id)
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    return crud.create_purchase_order(db, po_data, is_ai_generated=False)


@router.post("/generate-ai", response_model=List[schemas.PurchaseOrderOut])
def generate_ai_orders(db: Session = Depends(get_db)):
    """
    Run the AI demand forecasting engine and auto-generate purchase orders
    for all low-stock items, grouped by supplier.
    """
    try:
        from ai.po_generator import generate_purchase_orders
        created_pos = generate_purchase_orders(db)
        if not created_pos:
            raise HTTPException(
                status_code=200,
                detail="No low-stock items found. All inventory levels are healthy!",
            )
        return created_pos
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")


@router.put("/{po_id}/status", response_model=schemas.PurchaseOrderOut)
def update_status(po_id: int, data: schemas.PurchaseOrderStatusUpdate, db: Session = Depends(get_db)):
    """Update a purchase order's status."""
    valid_statuses = {"Generated", "Sent via Email", "Confirmed", "Received", "Cancelled"}
    if data.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    updated = crud.update_po_status(db, po_id, data.status)
    if not updated:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    return updated


@router.get("/{po_id}/pdf")
def download_pdf(po_id: int, db: Session = Depends(get_db)):
    """Generate and stream a PDF for the given purchase order."""
    po = crud.get_purchase_order(db, po_id)
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    try:
        from ai.pdf_generator import generate_po_pdf
        pdf_bytes = generate_po_pdf(po)
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{po.po_number}.pdf"'
            },
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")


@router.post("/{po_id}/send-email")
def send_email(po_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Send the purchase order PDF to the supplier via email."""
    po = crud.get_purchase_order(db, po_id)
    if not po:
        raise HTTPException(status_code=404, detail="Purchase order not found")
    if not po.supplier or not po.supplier.email:
        raise HTTPException(status_code=400, detail="Supplier email not configured")
    try:
        from ai.email_sender import send_po_email
        from ai.sms_sender import send_po_sms
        from ai.pdf_generator import generate_po_pdf
        pdf_bytes = generate_po_pdf(po)

        def _send(target_po_id: int):
            try:
                from database import SessionLocal
                with SessionLocal() as bg_db:
                    po_fresh = crud.get_purchase_order(bg_db, target_po_id)
                    if not po_fresh:
                        return
                    pdf_bytes_fresh = generate_po_pdf(po_fresh)
                    send_po_email(po_fresh, pdf_bytes_fresh)
                    send_po_sms(po_fresh)
                    crud.update_po_status(bg_db, target_po_id, "Sent via Email")
            except Exception as bg_err:
                print(f"[ERROR] Background email/SMS task failed for PO {target_po_id}: {bg_err}")

        background_tasks.add_task(_send, po_id)
        return {"message": f"Email & SMS queued for delivery to {po.supplier.name}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Email failed: {str(e)}")
