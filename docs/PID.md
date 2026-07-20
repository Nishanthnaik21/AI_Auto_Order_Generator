# Project Implementation Document (PID)
## AI Auto Order Generator

### 1. Pre-requisites
- **Python:** version 3.10 or higher.
- **Node.js:** version 18 or higher.
- **Docker Desktop:** Required for n8n workflow automation (optional but recommended).
- **Git:** For cloning the repository.

### 2. Environment Setup & Installation

#### 2.1 Backend Setup
1. Open terminal and navigate to the `backend` directory.
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Initialize the database and seed demo data:
   ```bash
   python seed_data.py
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   *The API will be available at http://localhost:8000. Interactive Swagger UI docs at http://localhost:8000/docs.*

#### 2.2 Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory.
2. Install Node modules:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The React application will be available at http://localhost:5173.*

#### 2.3 Email SMTP Configuration (Optional)
To enable the system to email purchase orders to suppliers:
1. Enable 2-Step Verification on the designated Google Account.
2. Generate an App Password at https://myaccount.google.com/apppasswords.
3. Copy `backend/.env.example` to `backend/.env`.
4. Add the credentials to the `.env` file:
   ```env
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_app_password
   ```

#### 2.4 Workflow Automation (n8n) Setup
1. Navigate to the `n8n` directory.
2. Copy `.env.example` to `.env` and fill in the required email details.
3. Start n8n using Docker Compose:
   ```bash
   docker-compose up -d
   ```
4. Access the n8n UI at http://localhost:5678.
5. Import workflows from `n8n/workflows/` manually via the n8n dashboard.

### 3. Database Migration Instructions
By default, the application runs on SQLite. To migrate to MySQL for production:
1. Open `backend/database.py`.
2. Update the `DATABASE_URL` variable:
   ```python
   # SQLite (default):
   # DATABASE_URL = "sqlite:///./ai_auto_order.db"

   # MySQL (production):
   DATABASE_URL = "mysql+pymysql://user:password@localhost/ai_auto_order"
   ```
3. Run the schema script `database/schema.sql` on your MySQL server to initialize the tables.

### 4. Implementation Workflows

#### 4.1 AI Forecasting & Order Generation
1. System reads the last 90 days of `SalesRecord` entries.
2. Identifies items where `stock < reorder_level`.
3. Passes data into the `LinearRegression` AI model.
4. Predicts 30-day demand and adds a 20% safety buffer.
5. Creates grouped Purchase Orders per supplier in the database.

#### 4.2 Automated Operations (n8n Tasks)
- **Nightly PO Generator (10 PM daily):** Invokes `/api/orders/generate-ai` and sends an email summary to the store manager.
- **Low Stock Monitor (Every 4 hours):** Checks `/api/inventory/low-stock` and dispatches HTML alert emails.
- **Daily Report (8 AM daily):** Aggregates KPIs and order statuses to generate a morning report.
- **Auto Send PO Email (Webhook):** Triggers upon PO creation to email the PDF to the supplier and update the database status.
