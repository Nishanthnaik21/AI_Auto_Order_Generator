# Technical Requirements Document (TRD)
## AI Auto Order Generator

### 1. System Architecture
The AI Auto Order Generator follows a client-server architecture with a decoupled frontend and backend, supplemented by a dedicated AI service module and an n8n workflow automation engine.

- **Client:** React single-page application (SPA).
- **API Server:** FastAPI application serving RESTful endpoints.
- **Database:** SQLite (default for development), MySQL (production-ready).
- **Workflow Automation:** n8n instance orchestrated via Docker.

### 2. Technology Stack

#### 2.1 Frontend
- **Framework:** React 19 + TypeScript + Vite 8
- **Styling:** Tailwind CSS v4
- **Charts:** Chart.js / react-chartjs-2 (Line, Bar, Doughnut)
- **Icons:** Lucide React
- **Routing:** React Router v7

#### 2.2 Backend
- **Framework:** FastAPI (Python 3.10+)
- **ORM:** SQLAlchemy
- **Database Engine:** SQLite (swappable to MySQL)
- **Validation:** Pydantic v2
- **Server:** Uvicorn (ASGI server)

#### 2.3 AI & Machine Learning
- **Library:** scikit-learn
- **Model:** LinearRegression with temporal features
- **Data Processing:** Pandas + NumPy

#### 2.4 Automation & Utilities
- **PDF Generation:** ReportLab
- **Email Delivery:** Gmail SMTP
- **SMS/WhatsApp:** Twilio (Mock integration)
- **Workflow Engine:** n8n (Visual workflow automation)

### 3. Data Model
The system uses the following core entities mapped via SQLAlchemy:
- **Supplier:** Stores supplier contact details.
- **Product:** Inventory items, stock levels, reorder thresholds, linked to Suppliers.
- **SalesRecord:** Historical daily sales data for products (used for ML forecasting).
- **PO (Purchase Order):** Order metadata, status (Generated, Sent, Confirmed, Received).
- **POItem:** Line items within a Purchase Order.

### 4. AI Demand Forecasting Pipeline
1. **Data Fetching:** Retrieve last 90 days of `SalesRecord` data per product.
2. **Feature Extraction:** Extract temporal features (day-of-week, day-of-month, month, trend index).
3. **Model Training:** Train `LinearRegression` model on daily sales totals.
4. **Prediction:** Predict demand for the next 30 days.
5. **Adjustments:** Add a 20% safety buffer. Fall back to a 30-day moving average if fewer than 7 data points exist.
6. **Execution:** Group items by supplier and generate purchase orders.

### 5. API Endpoints Reference
- `GET /api/dashboard/stats`: KPI summary cards
- `GET /api/dashboard/sales-chart`: Monthly sales chart data
- `GET /api/inventory`: List, search, filter products
- `POST /api/inventory`: Add product
- `GET /api/inventory/low-stock`: Fetch items below reorder level
- `GET /api/orders`: List purchase orders
- `POST /api/orders/generate-ai`: AI-generate POs for low-stock items
- `GET /api/orders/{id}/pdf`: Download PO as PDF
- `POST /api/orders/{id}/send-email`: Send PO via email
- `POST /api/auth/login`: Authenticate and receive JWT

### 6. Security Requirements
- **Authentication:** JWT-based authentication for API access.
- **Environment Variables:** Sensitive credentials (SMTP password, JWT secrets) stored in `.env`.
- **CORS:** Cross-Origin Resource Sharing enabled strictly for the frontend domains.
