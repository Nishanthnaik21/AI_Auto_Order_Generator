"""
Email Sender — Gmail SMTP
=========================
Sends a purchase order PDF as an email attachment to the supplier.

Requirements:
  - Copy backend/.env.example → backend/.env
  - Set GMAIL_USER and GMAIL_APP_PASSWORD
  - Enable 2FA + generate App Password at: https://myaccount.google.com/apppasswords
"""

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
from datetime import datetime, timezone
from typing import TYPE_CHECKING

from dotenv import load_dotenv

if TYPE_CHECKING:
    from models import PurchaseOrder

def _get_credentials():
    # Attempt to load .env from common locations
    possible_paths = [
        os.path.join(os.path.dirname(__file__), "../backend/.env"),
        os.path.join(os.getcwd(), "backend/.env"),
        os.path.join(os.getcwd(), ".env"),
    ]
    for p in possible_paths:
        if os.path.exists(p):
            load_dotenv(p)
            break
    
    gmail_user = os.getenv("GMAIL_USER", "").strip()
    gmail_password = os.getenv("GMAIL_APP_PASSWORD", "").strip()
    return gmail_user, gmail_password


def send_po_email(po: "PurchaseOrder", pdf_bytes: bytes) -> None:
    """
    Send the purchase order PDF as an email to the supplier.
    Raises RuntimeError if email credentials are not configured.
    """
    gmail_user, gmail_password = _get_credentials()

    if not gmail_user or not gmail_password or "your_email" in gmail_user:
        raise RuntimeError(
            "Email credentials not configured or placeholder used. "
            "Please configure GMAIL_USER and GMAIL_APP_PASSWORD in backend/.env or deployment environment."
        )

    supplier = po.supplier
    if not supplier or not supplier.email:
        raise ValueError("Supplier or supplier email is not set on this PO.")

    recipient_email = supplier.email
    subject = f"Purchase Order {po.po_number} from AI Auto Order Generator"
    today = datetime.now(timezone.utc).strftime("%B %d, %Y")

    # ── HTML email body ────────────────────────────────────────────────────────
    html_body = f"""
    <html>
    <body style="font-family: Arial, sans-serif; color: #1e293b; background: #f8fafc; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; 
                    border: 1px solid #e2e8f0; overflow: hidden;">
            <!-- Header -->
            <div style="background: #2563EB; padding: 24px 32px;">
                <h1 style="color: white; margin: 0; font-size: 20px;">AI Auto Order Generator</h1>
                <p style="color: #bfdbfe; margin: 4px 0 0;">Automated Purchase Order</p>
            </div>
            <!-- Body -->
            <div style="padding: 32px;">
                <p style="margin: 0 0 16px;">Dear <strong>{supplier.name}</strong>,</p>
                <p style="color: #475569;">Please find attached our Purchase Order 
                   <strong>{po.po_number}</strong> dated <strong>{today}</strong>.</p>
                
                <div style="background: #f1f5f9; border-radius: 8px; padding: 16px; margin: 20px 0;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                            <td style="color: #64748b; font-size: 13px;">PO Number</td>
                            <td style="text-align: right; font-weight: bold;">{po.po_number}</td>
                        </tr>
                        <tr>
                            <td style="color: #64748b; font-size: 13px; padding-top: 8px;">Total Items</td>
                            <td style="text-align: right; padding-top: 8px; font-weight: bold;">{len(po.items)}</td>
                        </tr>
                        <tr>
                            <td style="color: #64748b; font-size: 13px; padding-top: 8px;">Total Amount</td>
                            <td style="text-align: right; padding-top: 8px; font-weight: bold; color: #2563EB;">
                                ₹{po.total_amount:,.2f}
                            </td>
                        </tr>
                    </table>
                </div>
                
                <p style="color: #475569;">
                    Kindly acknowledge receipt of this order and confirm the expected delivery date.
                </p>
                <p style="color: #475569;">Thank you for your continued partnership.</p>
                
                <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
                    <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                        This order was generated automatically by the AI Auto Order Generator system.
                    </p>
                </div>
            </div>
        </div>
    </body>
    </html>
    """

    # ── Build message ──────────────────────────────────────────────────────────
    msg = MIMEMultipart("mixed")
    msg["From"] = gmail_user
    msg["To"] = recipient_email
    msg["Subject"] = subject

    msg.attach(MIMEText(html_body, "html"))

    # Attach PDF
    pdf_part = MIMEApplication(pdf_bytes, _subtype="pdf")
    pdf_part.add_header(
        "Content-Disposition", "attachment",
        filename=f"{po.po_number}.pdf"
    )
    msg.attach(pdf_part)

    # ── Send via Gmail SMTP ────────────────────────────────────────────────────
    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(gmail_user, gmail_password)
        server.sendmail(gmail_user, recipient_email, msg.as_string())
