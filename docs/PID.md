# Project Implementation Document (PID)
## AI Auto Order Generator

### 1. Prerequisites
- **Python:** Version 3.10 or higher.
- **Node.js:** Version 18 or higher.
- **Docker Desktop:** Required for running the n8n workflow automation container (optional).
- **Git:** For repository cloning and version control.

---

### 2. Environment Setup & Installation

#### 2.1 Backend Setup (FastAPI + SQLAlchemy)
1. Open terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Initialize database tables and seed initial data (products, suppliers, sales records, admin user):
   ```bash
   python seed_data.py
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   *The REST API will be accessible at http://localhost:8000. Interactive Swagger UI is available at http://localhost:8000/docs.*

#### 2.2 Frontend Setup (React 19 + Vite 8 + Tailwind CSS v4)
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node.js packages:
   ```bash
   npm install
   ```
3. Launch the Vite dev server:
   ```bash
   npm run dev
   ```
   *The user interface will be accessible at http://localhost:5173.*

#### 2.3 Email SMTP & SMS Configuration (Optional)
To enable purchase order email delivery to suppliers:
1. Enable 2-Step Verification on your Google Account.
2. Generate an App Password at https://myaccount.google.com/apppasswords.
3. Copy `backend/.env.example` to `backend/.env`.
4. Add your email credentials:
   ```env
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_app_password
   ```

#### 2.4 Workflow Automation (n8n) Setup
1. Navigate to the `n8n` directory.
2. Copy `.env.example` to `.env` and fill in manager email addresses.
3. Start the n8n container using Docker Compose:
   ```bash
   docker-compose up -d
   ```
4. Open the n8n control panel at http://localhost:5678.
5. Import workflows from `n8n/workflows/` (`1_nightly_po_generator.json`, `2_low_stock_monitor.json`, `3_auto_send_po_email.json`, `4_daily_report.json`) and toggle them to **Active**.

---

### 3. Database Migration Instructions (SQLite → MySQL)
By default, the application runs on SQLite (`backend/ai_auto_order.db`). To migrate to MySQL for production deployment:
1. Open `backend/database.py`.
2. Update the `DATABASE_URL` string:
   ```python
   # SQLite (default):
   # DATABASE_URL = "sqlite:///./ai_auto_order.db"

   # MySQL (production):
   DATABASE_URL = "mysql+pymysql://user:password@localhost/ai_auto_order"
   ```
3. Execute `database/schema.sql` on your target MySQL database instance to build the schema tables.

---

### 4. Implementation Workflows

#### 4.1 AI Forecasting & Order Generation Engine
1. **Data Retrieval:** System queries `SalesRecord` for the past 90 days per product.
2. **Low Stock Detection:** Identifies products where `stock < reorder_level`.
3. **ML Training & Inference:**
   - Fits a `RandomForestRegressor` model using temporal features (day of week, day of month, month, trend index, weekend flag).
   - Forecasts 30-day demand ($D_{30}$).
   - Evaluates stockout probability using a `RandomForestClassifier`.
4. **Safety Buffer:** Calculates $Q = \max(\lceil D_{30} \times 1.20 \rceil, \text{reorder\_level})$.
5. **Supplier Grouping & Order Creation:** Groups low-stock items by supplier and creates consolidated `PurchaseOrder` entries in `Generated` status.

#### 4.2 Automated n8n Workflows
- **Nightly PO Generator (10 PM daily):** Triggers `/api/orders/generate-ai` and emails an order summary report to the store manager.
- **Low Stock Monitor (Every 4 hours):** Polls `/api/inventory/low-stock` and dispatches HTML alert emails if stock deficiencies exist.
- **Auto Send PO Email (Webhook):** Listens for new PO creations, generates PDF via ReportLab, dispatches email to supplier, and updates status to `Sent via Email`.
- **Daily Report (8 AM daily):** Aggregates daily KPIs and order statuses to generate a morning digest.
