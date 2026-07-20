import os
import logging
from typing import TYPE_CHECKING
from dotenv import load_dotenv

if TYPE_CHECKING:
    from models import PurchaseOrder

# Load .env from backend/ directory
_env_path = os.path.join(os.path.dirname(__file__), "../backend/.env")
load_dotenv(_env_path)

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "")

def send_po_sms(po: "PurchaseOrder") -> None:
    """
    Mock sending an SMS/WhatsApp notification to the supplier.
    In a real application, this would use the Twilio REST API.
    """
    supplier = po.supplier
    if not supplier:
        raise ValueError("Supplier is not set on this PO.")
    
    phone = supplier.phone
    if not phone:
        logging.warning(f"Supplier {supplier.name} does not have a phone number. Skipping SMS.")
        return

    message = (
        f"Hello {supplier.name}, this is AI Auto Order Generator. "
        f"We have generated Purchase Order {po.po_number} for a total of ${po.total_amount:,.2f}. "
        f"Please check your email for the detailed PDF."
    )
    
    if TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN:
        try:
            # Note: Requires twilio package. Here we mock it.
            # from twilio.rest import Client
            # client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
            # client.messages.create(
            #     body=message,
            #     from_=TWILIO_PHONE_NUMBER,
            #     to=phone
            # )
            logging.info(f"[SMS/WhatsApp] Sent to {phone}: {message}")
        except Exception as e:
            logging.error(f"[SMS/WhatsApp] Failed to send: {str(e)}")
    else:
        # Mocking the SMS delivery if no credentials provided
        logging.info(f"[MOCK SMS/WhatsApp] To: {phone} | Message: {message}")
