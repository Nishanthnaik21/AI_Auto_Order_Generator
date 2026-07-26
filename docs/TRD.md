# Technical Requirements Document (TRD)
## AI Auto Order Generator

### 1. System Architecture
The AI Auto Order Generator follows a decoupled client-server architecture. A React single-page application (SPA) communicates via RESTful APIs with a FastAPI backend, supported by an integrated Machine Learning module and an n8n workflow automation engine.

- **Client:** React 19 single-page application built with TypeScript and Vite 8.
- **API Server:** FastAPI application serving REST endpoints with asynchronous background tasks.
- **Database:** SQLite (default for development/local execution), swappable to MySQL (production).
- **AI/ML Engine:** Dual scikit-learn models for regression demand forecasting and classification stockout prediction.
- **Workflow Automation:** Self-hosted n8n instance orchestrated via Docker Compose.

---

### 2. Technology Stack

#### 2.1 Frontend
- **Framework:** React 19 + TypeScript + Vite 8
- **Styling:** Tailwind CSS v4 + Custom Cyberpunk CSS tokens
- **Data Visualization:** Chart.js / `react-chartjs-2` (Line, Bar, Doughnut charts)
- **Icons & UI Utilities:** Lucide React icons
- **Routing:** React Router v7
- **Specialized Components:**
  - `AICoreVisualizer.tsx`: Real-time rendering of ML regression & classification metrics.
  - `BarcodeScanner.tsx`: Camera-driven HTML5 canvas barcode/QR code reader modal.
  - `CyberBackground.tsx`: Dynamic visual effects container.

#### 2.2 Backend
- **Framework:** FastAPI (Python 3.10+)
- **ORM:** SQLAlchemy ORM
- **Database Engine:** SQLite / MySQL (`ai_auto_order.db` / `mysql+pymysql`)
- **Data Validation:** Pydantic v2 schemas
- **Authentication & Security:** JWT tokens (`PyJWT`), Password hashing (`passlib`/`bcrypt`)
- **Web Server:** Uvicorn ASGI server

#### 2.3 AI & Machine Learning
- **Machine Learning Library:** scikit-learn
- **Demand Forecasting Model:** `RandomForestRegressor` (`n_estimators=35`, `max_depth=8`)
- **Stockout Prediction Model:** `RandomForestClassifier` (`n_estimators=35`, `max_depth=8`)
- **Feature Engineering & Preprocessing:** Pandas + NumPy + `StandardScaler`
- **Evaluation Metrics:**
  - Regression: $R^2$ Score, MAE, RMSE
  - Classification: Accuracy, F1-Score, Recall, ROC-AUC

#### 2.4 Automation & Infrastructure
- **PDF Generation:** ReportLab engine (`ai/pdf_generator.py`)
- **Email Delivery:** Gmail SMTP client (`ai/email_sender.py`)
- **SMS/WhatsApp Alerts:** Mock notification dispatcher (`ai/sms_sender.py`)
- **Workflow Orchestration:** n8n visual automation engine (`n8n/docker-compose.yml`)

---

### 3. Data Model & Database Schema
The database uses SQLAlchemy ORM mapping for the following core entities:
- **User:** Authentication record (username, hashed password, role, creation timestamp).
- **Supplier:** Supplier directory (name, contact person, email, phone, address).
- **Product:** Inventory catalog (name, SKU, category, stock, reorder level, unit price, supplier relationship).
- **SalesRecord:** Historical transaction data (product_id, sale_date, quantity_sold, total_price).
- **PurchaseOrder (PO):** PO envelope (po_number, supplier_id, status, total_amount, is_ai_generated, created_at).
- **POItem:** Individual line items inside a PO (po_id, product_id, quantity, unit_price, total_price).

---

### 4. AI Machine Learning Pipeline

#### 4.1 Demand Forecasting Pipeline (`RandomForestRegressor`)
1. **Data Fetching:** Retrieves up to 90 days of daily sales records per product from `SalesRecord`.
2. **Feature Extraction:** Constructs temporal features:
   - Day-of-week (0–6)
   - Day-of-month (1–31)
   - Month (1–12)
   - Sequential trend index
   - Weekend flag (0 or 1)
3. **Model Training:** Standardizes inputs using `StandardScaler` and trains a `RandomForestRegressor`.
4. **Prediction:** Forecasts daily demand for the next 30 days ($D_{30}$).
5. **Safety Buffer:** Calculates recommended quantity: $Q_{reorder} = \max(\lceil D_{30} \times 1.20 \rceil, \text{reorder\_level})$.
6. **Fallback Mechanism:** Uses moving average for datasets with 3–6 sales records, or `reorder_level * 1.5` for < 3 records.

#### 4.2 Stockout Risk Classifier Pipeline (`RandomForestClassifier`)
1. **Feature Engineering:** Evaluates current stock, reorder level, unit price, and past 30-day sales volume.
2. **Binary Classification:** Target label is `1` if future 30-day demand exceeds current stock level, otherwise `0`.
3. **Model Evaluation:** Exposes model performance ($R^2$, MAE, RMSE, Accuracy, F1, Recall, ROC-AUC) via `/api/dashboard/ai-metrics`.

---

### 5. API Endpoints Reference

| Category | Endpoint | Method | Description |
|----------|----------|--------|-------------|
| Auth | `/api/auth/login` | POST | Authenticates credentials and returns JWT bearer token |
| Dashboard | `/api/dashboard/stats` | GET | Aggregated KPI cards (total products, low stock count, pending POs) |
| Dashboard | `/api/dashboard/sales-chart` | GET | Monthly aggregated sales revenue series |
| Dashboard | `/api/dashboard/ai-metrics` | GET | Real-time ML regression & classification evaluation metrics |
| Inventory | `/api/inventory` | GET | Fetch inventory items with search, filter, and pagination |
| Inventory | `/api/inventory` | POST | Add a new inventory product |
| Inventory | `/api/inventory/{id}` | PUT | Update existing product |
| Inventory | `/api/inventory/{id}` | DELETE | Remove product |
| Inventory | `/api/inventory/low-stock` | GET | List items where `stock < reorder_level` |
| Orders | `/api/orders` | GET | List purchase orders with status filtering |
| Orders | `/api/orders/{id}` | GET | Fetch single purchase order details |
| Orders | `/api/orders` | POST | Create a manual purchase order |
| Orders | `/api/orders/generate-ai` | POST | Execute AI engine to auto-generate POs grouped by supplier |
| Orders | `/api/orders/{id}/pdf` | GET | Stream formatted PDF purchase order |
| Orders | `/api/orders/{id}/send-email` | POST | Dispatch PO PDF to supplier via Email & SMS |
| Orders | `/api/orders/{id}/status` | PUT | Transition PO status (`Generated` -> `Sent` -> `Confirmed` -> `Received`) |
| Suppliers | `/api/suppliers` | GET | List supplier directory |
| Suppliers | `/api/suppliers` | POST | Add new supplier |

---

### 6. Security Requirements
- **JWT Authentication:** Stateful user session tokens using `HS256` signing algorithm.
- **Password Security:** Salted `bcrypt` password hashing.
- **Secret Protection:** SMTP keys and database credentials stored safely in environment variables (`.env`).
- **CORS Middleware:** Strict origin restrictions applied in `backend/main.py`.
