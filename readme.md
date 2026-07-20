# AI Auto Order Generator

A full-stack intelligent inventory automation system for supermarkets, medical stores, wholesale shops, and retail businesses. It monitors stock levels, forecasts demand using Machine Learning, auto-generates purchase orders, creates PDF documents, and emails them to suppliers.

---

## Live Demo

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:5173       |
| Backend API | http://localhost:8000    |
| Swagger UI  | http://localhost:8000/docs |

---

## Features

| Feature | Status |
|---------|--------|
| Inventory Management (CRUD) | ✅ Done |
| Real-time Low-Stock Detection | ✅ Done |
| AI Demand Forecasting (RandomForest) | ✅ Done |
| AI Stockout Predictor (Classification) | ✅ Done |
| AI Metrics Dashboard UI | ✅ Done |
| Auto Purchase Order Generation | ✅ Done |
| PDF Purchase Order Export (ReportLab) | ✅ Done |
| Supplier Management | ✅ Done |
| Email Automation (Gmail SMTP) | ✅ Done |
| Sales Analytics Dashboard | ✅ Done |
| Notification System (in-app alerts) | ✅ Done |
| Authentication System (JWT + Login) | ✅ Done |
| SMS / WhatsApp Supplier Alerts | ✅ Done |
| Settings Page | ✅ Done |
| Analytics Charts | ✅ Done |
| **n8n Workflow Automation** | ✅ Done |
| Nightly AI Order Generation (n8n) | ✅ Done |
| Low-Stock Alert Emails (n8n) | ✅ Done |
| Daily Inventory Report (n8n) | ✅ Done |

---

## Tech Stack

### Frontend
- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4**
- **Chart.js** / react-chartjs-2 (Line, Bar, Doughnut)
- **Lucide React** icons
- **React Router v7**

### Backend
- **FastAPI** (Python)
- **SQLAlchemy** ORM
- **SQLite** (default) → swappable to **MySQL** in one line
- **Pydantic v2** for validation
- **Uvicorn** ASGI server

### AI & Machine Learning
- **scikit-learn** — Machine learning models and evaluation metrics
  - **Demand Forecasting**: `RandomForestRegressor` with temporal features
  - **Stockout Prediction**: `RandomForestClassifier` for binary stockout classification
- **Pandas** + **NumPy** — Data processing and feature engineering
- Real-time model evaluation metrics (R², MAE, RMSE, Accuracy, F1, ROC-AUC)

### Automation & Notifications
- **ReportLab** — Professional PDF purchase order generation
- **Gmail SMTP** — Email POs to suppliers as PDF attachments
- **Twilio (Mock)** — SMS / WhatsApp PO notifications
- **n8n** — Visual workflow automation (scheduled PO generation, stock alerts, daily reports)

---

## Project Structure

```
AI-Auto-Order-Generator/
│
├── frontend/                    # React + Vite app
│   └── src/
│       ├── api/
│       │   └── client.ts        # Typed API client (all endpoints)
│       ├── components/
│       │   ├── Header.tsx       # Notifications + profile dropdown
│       │   └── Sidebar.tsx      # Nav with active states + logout
│       ├── layouts/
│       │   └── AppLayout.tsx    # Shell + logout confirmation modal
│       └── pages/
│           ├── Dashboard.tsx    # Live KPIs + sales chart
│           ├── Inventory.tsx    # Live table + search + add product
│           ├── Orders.tsx       # PO list + AI generate + PDF + email
│           ├── Analytics.tsx    # Charts: sales, categories, stock levels
│           └── Settings.tsx     # Store profile, SMTP, AI config, etc.
│
├── backend/                     # FastAPI app
│   ├── main.py                  # App entry point + CORS
│   ├── database.py              # SQLAlchemy engine (SQLite/MySQL)
│   ├── models.py                # ORM: Supplier, Product, SalesRecord, PO, POItem
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── crud.py                  # All DB operations
│   ├── seed_data.py             # Demo data seeder
│   ├── requirements.txt
│   ├── .env.example             # Email credential template
│   └── routers/
│       ├── dashboard.py         # /api/dashboard/stats, /sales-chart
│       ├── inventory.py         # /api/inventory (CRUD + search + filter)
│       ├── orders.py            # /api/orders (list, create, AI, PDF, email)
│       └── suppliers.py         # /api/suppliers (CRUD)
│
├── ai/                          # AI & automation modules
│   ├── demand_forecaster.py     # RandomForest ML demand prediction
│   ├── stockout_classifier.py   # RandomForest stockout classification
│   ├── po_generator.py          # Orchestrates forecast → PO creation
│   ├── pdf_generator.py         # ReportLab PDF generation
│   └── email_sender.py          # Gmail SMTP email sending
│
├── n8n/                         # n8n workflow automation
│   ├── docker-compose.yml       # Runs n8n in Docker
│   ├── .env.example             # Gmail + manager email config
│   ├── README.md                # n8n setup guide
│   └── workflows/
│       ├── 1_nightly_po_generator.json   # Nightly AI order generation
│       ├── 2_low_stock_monitor.json      # 4-hour stock check + alert
│       ├── 3_auto_send_po_email.json     # Webhook: auto-email supplier
│       └── 4_daily_report.json           # Morning KPI report
│
├── database/
│   └── schema.sql               # MySQL reference schema
│
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker Desktop (for n8n, optional)

### 1. Clone the Repository
```bash
git clone https://github.com/Nishanthnaik21/AI-Auto-Order-Generator.git
cd AI-Auto-Order-Generator
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python seed_data.py         # Seeds demo data + admin user (run once)
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. n8n Setup (Optional — for workflow automation)
```bash
cd n8n
cp .env.example .env          # Add your Gmail + manager email
docker-compose up -d          # Starts n8n at http://localhost:5678
```
Then import workflows from `n8n/workflows/` via the n8n UI. See `n8n/README.md` for details.

Open **http://localhost:5173** in your browser.

**Default Login:**
- Username: `admin`
- Password: `admin`

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | KPI summary cards |
| GET | `/api/dashboard/sales-chart` | Monthly sales chart data |
| GET | `/api/dashboard/ai-metrics` | Real-time AI model performance metrics |
| GET | `/api/inventory` | List products (search, filter, paginate) |
| POST | `/api/inventory` | Add new product |
| PUT | `/api/inventory/{id}` | Update product |
| DELETE | `/api/inventory/{id}` | Remove product |
| GET | `/api/inventory/low-stock` | Items below reorder level |
| GET | `/api/orders` | List all purchase orders |
| POST | `/api/orders` | Create manual PO |
| POST | `/api/orders/generate-ai` | AI-generate POs for all low-stock items |
| GET | `/api/orders/{id}/pdf` | Download PO as PDF |
| POST | `/api/orders/{id}/send-email` | Email + SMS PO to supplier |
| PUT | `/api/orders/{id}/status` | Update PO status |
| GET | `/api/suppliers` | List suppliers |
| POST | `/api/suppliers` | Add supplier |
| POST | `/api/auth/login` | Login and get JWT token |

Full interactive docs: **http://localhost:8000/docs**

---

## AI Demand Forecasting — How It Works

1. **Fetches** last 90 days of `SalesRecord` data per product
2. **Extracts** temporal features: day-of-week, day-of-month, month, trend index
3. **Trains** a `RandomForestRegressor` model on daily sales totals
4. **Predicts** demand for the next 30 days
5. **Adds** a 20% safety buffer
6. **Falls back** to a 30-day moving average if < 7 data points
7. **Groups** items by supplier, creates one PO per supplier

*Note: The system also includes a `RandomForestClassifier` that trains on historical data to predict the binary probability of a stockout occurring based on current stock vs. expected demand.*

---

## Email Setup (Optional)

The system works fully without email. To enable it:

1. Enable 2-Step Verification on your Google Account
2. Generate an App Password at https://myaccount.google.com/apppasswords
3. Copy `backend/.env.example` → `backend/.env`
4. Fill in your credentials:

```env
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

---

## Database Migration (SQLite → MySQL)

Change one line in `backend/database.py`:

```python
# SQLite (default):
DATABASE_URL = "sqlite:///./ai_auto_order.db"

# MySQL (production):
DATABASE_URL = "mysql+pymysql://user:password@localhost/ai_auto_order"
```

Then run `database/schema.sql` on your MySQL server.

---

## System Workflow

```
Sales History (90 days)
        │
        ▼
AI Demand Forecasting (scikit-learn LinearRegression)
        │
        ▼
Low Stock Detection (stock < reorder_level)
        │
        ▼
Reorder Quantity = Predicted Demand × 1.20 (safety buffer)
        │
        ▼
Group Items by Supplier → Create Purchase Orders (DB)
        │
        ▼
Generate PDF (ReportLab) → Download or Email to Supplier
        │
        ▼
Update Status: Generated → Sent via Email → Confirmed → Received
```

---

## n8n Workflow Automation

n8n is a visual, self-hosted automation tool. It connects to the FastAPI backend via REST API to schedule tasks without writing code.

| Workflow | Schedule | What Happens |
|----------|----------|-------------|
| Nightly PO Generator | 10 PM daily | Calls `/api/orders/generate-ai`, emails manager a summary |
| Low Stock Monitor | Every 4 hours | Polls `/api/inventory/low-stock`, sends HTML alert email |
| Auto Send PO Email | Webhook trigger | Receives PO data, auto-emails supplier, updates status |
| Daily Report | 8 AM daily | Fetches stats + orders, sends morning KPI report |

### n8n Architecture
```
┌──────────────────────────── n8n (port 5678) ─────────────────────────────┐
│                                                                           │
│  [Nightly 10PM] ──┐                                                       │
│  [Every 4 hrs]  ──┼──► HTTP Request Node ──► FastAPI Backend :8000        │
│  [Every 8AM]    ──┘                                                       │
│  [Webhook]      ─────► Condition Check ──► Email / Status Update          │
└───────────────────────────────────────────────────────────────────────────┘
```

**Quick start:** `cd n8n && docker-compose up -d` → open http://localhost:5678

---

## Future Enhancements

- Barcode / QR code scanning
- Computer vision for shelf stock detection
- Mobile application
- Multi-store inventory management
- Voice-based inventory assistant

---

## License

Developed for academic and educational purposes.
