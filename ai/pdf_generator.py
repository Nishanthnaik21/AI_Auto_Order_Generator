"""
PDF Generator — Professional Purchase Order using ReportLab
============================================================
Produces a styled, single-page PDF suitable for sending to suppliers.

Layout:
  ┌─────────────────────────────────────────────┐
  │  [Logo/Brand]          PURCHASE ORDER       │
  │  Company Info          PO #: ...            │
  │                        Date: ...            │
  ├─────────────────────────────────────────────┤
  │  BILL TO: (Supplier)                        │
  ├─────────────────────────────────────────────┤
  │  # | Item | Qty | Unit Price | Subtotal     │
  │  ...                                        │
  ├─────────────────────────────────────────────┤
  │                        TOTAL: $xxx.xx       │
  │  Notes:                                     │
  └─────────────────────────────────────────────┘
"""

import io
from datetime import datetime, timezone
from typing import TYPE_CHECKING

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph,
    Spacer, HRFlowable,
)

if TYPE_CHECKING:
    from models import PurchaseOrder

# ─── Brand Colours ────────────────────────────────────────────────────────────
PRIMARY   = colors.HexColor("#2563EB")   # blue-600
DARK      = colors.HexColor("#1e293b")   # slate-800
LIGHT_BG  = colors.HexColor("#f8fafc")   # slate-50
BORDER    = colors.HexColor("#e2e8f0")   # slate-200
WHITE     = colors.white


def generate_po_pdf(po: "PurchaseOrder") -> bytes:
    """Generate a PDF for the given PurchaseOrder ORM object. Returns bytes."""
    buffer = io.BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    elements = []

    # ── Header ────────────────────────────────────────────────────────────────
    header_data = [
        [
            Paragraph(
                f'<font color="#2563EB"><b>AI Auto Order</b></font><br/>'
                f'<font size="9" color="#64748b">Generator System</font>',
                ParagraphStyle("brand", parent=styles["Normal"], fontSize=18, leading=22),
            ),
            Paragraph(
                f'<font size="22" color="#1e293b"><b>PURCHASE ORDER</b></font>',
                ParagraphStyle("title", parent=styles["Normal"], fontSize=22, alignment=TA_RIGHT),
            ),
        ]
    ]
    header_table = Table(header_data, colWidths=["50%", "50%"])
    header_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(header_table)
    elements.append(HRFlowable(width="100%", thickness=2, color=PRIMARY, spaceAfter=12))

    # ── PO Meta ───────────────────────────────────────────────────────────────
    created_str = po.created_at.strftime("%B %d, %Y") if po.created_at else datetime.now(timezone.utc).strftime("%B %d, %Y")
    meta_data = [
        [
            Paragraph(
                f'<b>Bill To:</b><br/>'
                f'<font size="11"><b>{po.supplier.name if po.supplier else "—"}</b></font><br/>'
                f'{po.supplier.email if po.supplier else ""}<br/>'
                f'{po.supplier.phone or "" }<br/>'
                f'{po.supplier.address or ""}',
                ParagraphStyle("supplier", parent=styles["Normal"], fontSize=10, leading=16),
            ),
            Paragraph(
                f'<b>PO Number:</b> {po.po_number}<br/>'
                f'<b>Date:</b> {created_str}<br/>'
                f'<b>Status:</b> {po.status}<br/>'
                f'<b>Type:</b> {"AI Auto-Generated" if po.is_ai_generated else "Manual"}',
                ParagraphStyle("meta", parent=styles["Normal"], fontSize=10, leading=16, alignment=TA_RIGHT),
            ),
        ]
    ]
    meta_table = Table(meta_data, colWidths=["55%", "45%"])
    meta_table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BG),
        ("ROUNDEDCORNERS", [6]),
        ("INNERGRID", (0, 0), (-1, -1), 0, WHITE),
        ("BOX", (0, 0), (-1, -1), 1, BORDER),
        ("PADDING", (0, 0), (-1, -1), 12),
    ]))
    elements.append(meta_table)
    elements.append(Spacer(1, 0.5 * cm))

    # ── Items Table ───────────────────────────────────────────────────────────
    col_headers = ["#", "Product", "Category", "Qty", "Unit Price", "Subtotal"]
    table_data = [col_headers]

    for idx, item in enumerate(po.items, start=1):
        product_name = item.product.name if item.product else f"Product #{item.product_id}"
        category = item.product.category if item.product else "—"
        subtotal = item.quantity * item.unit_price
        table_data.append([
            str(idx),
            product_name,
            category,
            str(item.quantity),
            f"₹{item.unit_price:,.2f}",
            f"₹{subtotal:,.2f}",
        ])

    items_table = Table(
        table_data,
        colWidths=[0.8 * cm, 6.5 * cm, 2.8 * cm, 1.5 * cm, 2.2 * cm, 2.2 * cm],
        repeatRows=1,
    )
    items_table.setStyle(TableStyle([
        # Header row
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 9),
        ("ALIGN", (0, 0), (-1, 0), "CENTER"),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
        ("TOPPADDING", (0, 0), (-1, 0), 8),
        # Data rows
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("ALIGN", (0, 1), (0, -1), "CENTER"),   # #
        ("ALIGN", (3, 1), (5, -1), "RIGHT"),    # qty, price, subtotal
        ("TOPPADDING", (0, 1), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 1), (-1, -1), 7),
        # Alternating rows
        *[
            ("BACKGROUND", (0, i), (-1, i), LIGHT_BG)
            for i in range(2, len(table_data), 2)
        ],
        ("TEXTCOLOR", (0, 1), (-1, -1), DARK),
        ("GRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, LIGHT_BG]),
    ]))
    elements.append(items_table)
    elements.append(Spacer(1, 0.3 * cm))

    # ── Total ────────────────────────────────────────────────────────────────
    total_data = [
        ["", "", "", "", "TOTAL AMOUNT:", f"₹{po.total_amount:,.2f}"],
    ]
    total_table = Table(
        total_data,
        colWidths=[0.8 * cm, 6.5 * cm, 2.8 * cm, 1.5 * cm, 2.2 * cm, 2.2 * cm],
    )
    total_table.setStyle(TableStyle([
        ("BACKGROUND", (4, 0), (-1, -1), PRIMARY),
        ("TEXTCOLOR", (4, 0), (-1, -1), WHITE),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("ALIGN", (4, 0), (-1, -1), "RIGHT"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (5, 0), (5, 0), 6),
        ("BOX", (4, 0), (-1, -1), 1, PRIMARY),
    ]))
    elements.append(total_table)

    # ── Notes ─────────────────────────────────────────────────────────────────
    if po.notes:
        elements.append(Spacer(1, 0.5 * cm))
        elements.append(
            Paragraph(
                f"<b>Notes:</b> {po.notes}",
                ParagraphStyle("notes", parent=styles["Normal"], fontSize=9,
                               textColor=colors.HexColor("#64748b")),
            )
        )

    # ── Footer ────────────────────────────────────────────────────────────────
    elements.append(Spacer(1, 1 * cm))
    elements.append(HRFlowable(width="100%", thickness=1, color=BORDER, spaceBefore=4))
    elements.append(
        Paragraph(
            "This purchase order was generated by AI Auto Order Generator. "
            "Please confirm receipt and expected delivery date.",
            ParagraphStyle("footer", parent=styles["Normal"], fontSize=8,
                           textColor=colors.HexColor("#94a3b8"), alignment=TA_CENTER),
        )
    )

    doc.build(elements)
    return buffer.getvalue()
