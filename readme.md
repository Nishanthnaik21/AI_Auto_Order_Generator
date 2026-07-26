# AI Auto Order Generator

A full-stack intelligent inventory automation system for supermarkets, medical stores, wholesale shops, and retail businesses. It monitors stock levels, forecasts demand using Machine Learning, predicts stockout risks, auto-generates purchase orders, creates PDF documents, scans barcodes, and emails purchase orders to suppliers.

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
| AI Demand Forecasting (RandomForestRegressor) | ✅ Done |
| AI Stockout Predictor (RandomForestClassifier) | ✅ Done |
| AI Core Visualizer & Metrics Dashboard UI | ✅ Done |
| Barcode / QR Code Scanner | ✅ Done |
| Auto Purchase Order Generation | ✅ Done |
| PDF Purchase Order Export (ReportLab) | ✅ Done |
| Supplier Management | ✅ Done |
| Email Automation (Gmail SMTP) | ✅ Done |
| SMS / WhatsApp Supplier Alerts (Mock) | ✅ Done |
| Sales Analytics Dashboard | ✅ Done |
| Notification System (in-app alerts) | ✅ Done |
| Authentication System (JWT + Login) | ✅ Done |
| Store Settings Page | ✅ Done |
| Analytics & Category Breakdown Charts | ✅ Done |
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
- **HTML5 Canvas / MediaDevices** (Barcode / QR scanning integration)

### Backend
- **FastAPI** (Python)
- **SQLAlchemy** ORM
- **SQLite** (default) → swappable to **MySQL** in one line
- **Pydantic v2** for data validation
- **PyJWT + Passlib / Bcrypt** for authentication
- **Uvicorn** ASGI server

### AI & Machine Learning
- **scikit-learn** — Machine learning models and evaluation metrics
  - **Demand Forecasting**: `RandomForestRegressor` with temporal features & trend index
  - **Stockout Prediction**: `RandomForestClassifier` for binary stockout classification
- **Pandas** + **NumPy** — Data processing and feature engineering
- Real-time model evaluation metrics (R², MAE, RMSE for Regression; Accuracy, F1, Recall, ROC-AUC for Classification) exposed via `/api/dashboard/ai-metrics`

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
│       │   └── client.ts        # Typed API client (all REST endpoints)
│       ├── components/
│       │   ├── AICoreVisualizer.tsx # Interactive AI metrics & model visualizer
│       │   ├── BarcodeScanner.tsx   # Live camera barcode scanner modal
│       │   ├── CyberBackground.tsx  # Dynamic UI background effect
│       │   ├── Header.tsx       # Notifications + profile dropdown + search
│       │   └── Sidebar.tsx      # Navigation menu + logout modal trigger
│       ├── layouts/
│       │   └── AppLayout.tsx    # Application shell + authentication context
│       └── pages/
│           ├── Analytics.tsx    # Charts: sales revenue, categories, stock distribution
│           ├── Dashboard.tsx    # Live KPIs + sales chart + stockout alerts
│           ├── Inventory.tsx    # Live table + search + add/edit product + barcode scanner
│           ├── Login.tsx        # Authentication login page (JWT)
│           ├── Orders.tsx       # PO list + AI generator + PDF export + Email dispatch
│           └── Settings.tsx     # Store profile, SMTP settings, AI parameters
│
├── backend/                     # FastAPI backend application
│   ├── main.py                  # App entry point, middleware, CORS & route registration
│   ├── auth.py                  # Password hashing (bcrypt) + JWT token generation & verification
│   ├── database.py              # SQLAlchemy engine & session manager (SQLite/MySQL)
│   ├── models.py                # ORM models: User, Supplier, Product, SalesRecord, PO, POItem
│   ├── schemas.py               # Pydantic request/response validation schemas
│   ├── crud.py                  # Database CRUD and aggregation logic
│   ├── seed_data.py             # Demo dataset seeder + default admin user creation
│   ├── Dockerfile               # Containerization manifest for FastAPI service
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example             # Environment variable template
│   └── routers/
│       ├── auth.py              # /api/auth (Login, Token generation, Me)
│       ├── dashboard.py         # /api/dashboard (stats, sales-chart, ai-metrics)
│       ├── inventory.py         # /api/inventory (CRUD, low-stock, search, filter)
│       ├── orders.py            # /api/orders (list, create, AI-generate, PDF, send-email)
│       └── suppliers.py         # /api/suppliers (CRUD operations)
│
├── ai/                          # AI & automation engine
│   ├── demand_forecaster.py     # RandomForestRegressor demand prediction & regression evaluation
│   ├── stockout_classifier.py   # RandomForestClassifier stockout prediction & classification evaluation
│   ├── po_generator.py          # Orchestrates forecast → grouped purchase order generation
│   ├── pdf_generator.py         # ReportLab PDF invoice generation
│   ├── email_sender.py          # Gmail SMTP email delivery with PDF attachment
│   └── sms_sender.py            # Mock SMS/WhatsApp notification dispatcher
│
├── n8n/                         # n8n workflow automation engine
│   ├── docker-compose.yml       # Docker Compose setup for n8n container
│   ├── .env.example             # n8n environment configuration
│   ├── README.md                # n8n workflow setup and usage guide
│   └── workflows/
│       ├── 1_nightly_po_generator.json   # Nightly AI purchase order generator (10 PM)
│       ├── 2_low_stock_monitor.json      # 4-hour stock monitor & alert system
│       ├── 3_auto_send_po_email.json     # Webhook: auto-email PO to supplier
│       └── 4_daily_report.json           # Daily morning KPI summary report (8 AM)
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
- Docker Desktop (optional, for n8n workflow automation)

### 1. Clone the Repository
```bash
git clone https://github.com/Nishanthnaik21/AI-Auto-Order-Generator.git
cd AI-Auto-Order-Generator
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python seed_data.py         # Seeds demo data + default admin account (admin / admin)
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
cp .env.example .env          # Set your email credentials
docker-compose up -d          # Starts n8n at http://localhost:5678
```
Then import workflows from `n8n/workflows/` via the n8n UI. See `n8n/README.md` for full instructions.

Open **http://localhost:5173** in your browser.

**Default Admin Credentials:**
- Username: `admin`
- Password: `admin`

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Authenticate user and return JWT access token |
| GET | `/api/dashboard/stats` | Return KPI summary statistics |
| GET | `/api/dashboard/sales-chart` | Return monthly sales aggregated chart data |
| GET | `/api/dashboard/ai-metrics` | Return live AI model evaluation metrics (Regression & Classification) |
| GET | `/api/inventory` | List products with search, filtering, and pagination |
| POST | `/api/inventory` | Create a new product entry |
| PUT | `/api/inventory/{id}` | Update an existing product |
| DELETE | `/api/inventory/{id}` | Remove a product |
| GET | `/api/inventory/low-stock` | Retrieve products below reorder threshold |
| GET | `/api/orders` | List all purchase orders |
| GET | `/api/orders/{id}` | Get purchase order details by ID |
| POST | `/api/orders` | Create a manual purchase order |
| POST | `/api/orders/generate-ai` | Auto-generate purchase orders using AI demand forecasting |
| GET | `/api/orders/{id}/pdf` | Download purchase order as formatted PDF |
| POST | `/api/orders/{id}/send-email` | Dispatch purchase order PDF via Email & SMS to supplier |
| PUT | `/api/orders/{id}/status` | Update purchase order workflow status |
| GET | `/api/suppliers` | List all suppliers |
| POST | `/api/suppliers` | Add a new supplier |

Full interactive API documentation is available at: **http://localhost:8000/docs**

---

## AI Machine Learning Pipeline — How It Works

### 1. AI Demand Forecasting (`RandomForestRegressor`)
1. **Fetches** historical sales records (up to 90 days) per product from `SalesRecord`.
2. **Extracts** temporal features: day-of-week, day-of-month, month, trend index, and weekend flag.
3. **Scales** features using `StandardScaler` and trains a `RandomForestRegressor` model (`n_estimators=35`, `max_depth=8`).
4. **Predicts** daily sales for the next 30 days.
5. **Applies Safety Buffer**: Adds a 20% safety buffer (`predicted_demand * 1.20`) to prevent out-of-stock events.
6. **Fallback Strategy**: Uses a 30-day moving average if fewer than 7 sales records exist, or `reorder_level * 1.5` for minimal data.
7. **Supplier Grouping**: Groups low-stock items by supplier to generate one consolidated Purchase Order per supplier.

### 2. Stockout Classification (`RandomForestClassifier`)
1. **Feature Matrix**: Evaluates current stock, reorder level, unit price, and past 30-day sales volume.
2. **Target Label**: Binary classification (`1` if expected 30-day demand exceeds current stock, else `0`).
3. **Model Training**: Trains a `RandomForestClassifier` to identify high-risk stockout items.
4. **Metrics**: Evaluates Accuracy, F1 Score, Recall, and ROC-AUC in real-time.

---

## Email & SMS Setup (Optional)

To enable email dispatch of purchase orders:
1. Enable 2-Step Verification on your Google Account.
2. Generate an App Password at https://myaccount.google.com/apppasswords
3. Copy `backend/.env.example` → `backend/.env`
4. Configure your credentials:

```env
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

---

## Database Migration (SQLite → MySQL)

To use MySQL in production, update `backend/database.py`:

```python
# SQLite (default):
DATABASE_URL = "sqlite:///./ai_auto_order.db"

# MySQL (production):
DATABASE_URL = "mysql+pymysql://user:password@localhost/ai_auto_order"
```

Run `database/schema.sql` on your MySQL server to set up tables.

---

## System Workflow

```
Sales History (90 days)
        │
        ▼
AI Engine (RandomForestRegressor & RandomForestClassifier)
        │
        ▼
Low Stock & Risk Detection (stock < reorder_level OR stockout risk == 1)
        │
        ▼
Reorder Qty Calculation = Predicted 30-Day Demand × 1.20 (safety buffer)
        │
        ▼
Group Items by Supplier → Auto-Generate Purchase Orders (DB)
        │
        ▼
Generate PDF Invoice (ReportLab) → Stream Download or Email PDF to Supplier
        │
        ▼
Update Order Status: Generated → Sent via Email → Confirmed → Received
```

---

## n8n Workflow Automation

n8n is a visual, self-hosted automation engine connected to the FastAPI backend via REST APIs.

| Workflow | Schedule / Trigger | Action |
|----------|-------------------|--------|
| Nightly PO Generator | 10 PM daily | Invokes `/api/orders/generate-ai` and emails a summary report to manager |
| Low Stock Monitor | Every 4 hours | Scans `/api/inventory/low-stock` and dispatches HTML alert emails |
| Auto Send PO Email | Webhook trigger | Listens for PO generation and emails PDF attachment to supplier |
| Daily Report | 8 AM daily | Aggregates daily KPIs and order statistics into morning digest |

---

## Future Enhancements

- Computer vision for shelf stock detection
- Native mobile application (iOS / Android)
- Multi-warehouse inventory synchronization
- Voice-based AI inventory assistant

---

## License

Developed for academic, educational, and commercial automation purposes.
