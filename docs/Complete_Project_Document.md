# Complete Project Document
## AI Auto Order Generator

---

### Executive Summary
The **AI Auto Order Generator** is a full-stack intelligent inventory automation platform designed to eliminate manual stock management in retail, medical, and wholesale environments. By continuously monitoring stock levels and utilizing Machine Learning to forecast 30-day demand and classify stockout risks, the system automatically triggers purchase orders, generates PDF invoices, scans barcodes, and communicates directly with suppliers via Email (Gmail SMTP) and SMS interfaces. The system is enhanced by a self-hosted n8n workflow engine for automated scheduled operations.

---

### 1. Project Requirements Document (PRD)

#### 1.1 Objectives
- **Automate Reordering:** Reduce human error and manual effort in generating purchase orders.
- **Intelligent Forecasting:** Use historical sales data and Machine Learning (`RandomForestRegressor`) to predict future demand and maintain optimal stock levels.
- **Stockout Classification:** Classify binary stockout risks using `RandomForestClassifier` to prevent inventory depletion.
- **Real-Time Visibility:** Provide a dashboard with live KPIs, sales charts, and an AI Core Visualizer (`AICoreVisualizer.tsx`).
- **Barcode Lookup & Seamless Communication:** Enable instant camera barcode scanning (`BarcodeScanner.tsx`) and automatically notify suppliers when purchase orders are generated.

#### 1.2 Core Features
- **Inventory & Supplier Management:** Complete CRUD operations with supplier-to-product mapping.
- **Real-time Low-Stock Detection:** Identify items dropping below reorder thresholds.
- **AI Demand Forecasting:** Predict 30-day demand using scikit-learn (`RandomForestRegressor`).
- **AI Stockout Prediction:** Predict binary stockout risk using scikit-learn (`RandomForestClassifier`).
- **AI Metrics Dashboard UI:** Real-time evaluation of ML models returning Regression ($R^2$, MAE, RMSE) and Classification (Accuracy, F1, Recall, ROC-AUC) metrics.
- **Barcode / QR Code Reader:** Integrated camera barcode scanning modal.
- **Purchase Order Automation:** Auto-generate POs grouped by supplier, create manual POs, update PO status.
- **Document & Notification Engine:** ReportLab-based PDF creation, Gmail SMTP email delivery, and SMS notifications.
- **Workflow Automation:** n8n integration for nightly scheduled tasks, 4-hour low-stock monitoring, and automated reporting.

---

### 2. Software Requirements Specification (SRS)

#### 2.1 Functional Requirements
- **FR-INV-01:** System shall track current stock and reorder levels, flagging items running low (`stock < reorder_level`).
- **FR-INV-02:** System shall support camera-based barcode / QR code scanning for inventory item lookup (`BarcodeScanner.tsx`).
- **FR-PO-01:** System shall group items by supplier so that one consolidated purchase order is generated per supplier during AI operations.
- **FR-PO-02:** Reorder quantities must be based on a 30-day forecasted demand (`RandomForestRegressor`) plus a 20% safety buffer.
- **FR-AI-01:** System shall provide live AI model performance evaluation via `/api/dashboard/ai-metrics` and dashboard UI (`AICoreVisualizer.tsx`).
- **FR-DOC-01:** System shall dynamically generate PDF versions of purchase orders using ReportLab.
- **FR-COM-01:** System shall automatically email purchase orders (PDF attached) and dispatch SMS notifications to suppliers.

#### 2.2 Non-Functional Requirements
- **Performance:** Standard CRUD API responses under 300ms.
- **Scalability:** Database engine swappable from SQLite to MySQL via a single connection string configuration.
- **Security:** JWT-based session management (`/api/auth/login`), hashed passwords (bcrypt), and environment-protected credentials (`.env`).

---

### 3. Technical Requirements Document (TRD)

#### 3.1 Technology Stack
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Chart.js, Lucide React.
- **Backend:** FastAPI (Python 3.10+), SQLAlchemy ORM, Pydantic v2, PyJWT.
- **Database:** SQLite (default), MySQL (production-ready).
- **AI/ML:** scikit-learn (`RandomForestRegressor`, `RandomForestClassifier`), Pandas, NumPy, StandardScaler.
- **Automation:** n8n (Visual workflow engine), ReportLab (PDF generation), Gmail SMTP (Email), Mock SMS (Twilio).

#### 3.2 AI Pipeline (Demand & Stockout)
1. Fetch 90 days of `SalesRecord` per product.
2. Extract temporal features (day-of-week, day-of-month, month, trend index, weekend flag).
3. Train `RandomForestRegressor` model for demand forecasting.
4. Train `RandomForestClassifier` for binary stockout classification.
5. Predict demand for the next 30 days and apply a safety buffer (20%) or moving average fallback.
6. Evaluate models and return metrics ($R^2$, MAE, RMSE, Accuracy, F1, Recall, ROC-AUC) via `/api/dashboard/ai-metrics`.

#### 3.3 Core Architecture & API
The system is decoupled. A React SPA communicates via REST API with a FastAPI backend. Key endpoints include:
- `/api/auth/login`
- `/api/dashboard/stats`
- `/api/dashboard/sales-chart`
- `/api/dashboard/ai-metrics`
- `/api/inventory`
- `/api/inventory/low-stock`
- `/api/orders/generate-ai`
- `/api/orders/{id}/pdf`
- `/api/orders/{id}/send-email`
- `/api/orders/{id}/status`

---

### 4. Project Implementation Document (PID)

#### 4.1 Development Setup
1. **Backend:** Clone repository, run `pip install -r requirements.txt`, execute `python seed_data.py`, and start via `uvicorn main:app --reload --port 8000`.
2. **Frontend:** Navigate to `frontend/`, run `npm install`, and start via `npm run dev`.
3. **Workflow Engine (n8n):** Configure `.env` with email credentials inside `n8n/`, then run `docker-compose up -d`.

#### 4.2 Automation Workflows (n8n)
- **Nightly PO Generator (10 PM):** Fully automates the AI forecasting and PO creation process.
- **Low Stock Monitor (Every 4h):** Scans the database and fires email alerts to managers if deficiencies exist.
- **Auto Send PO Email (Webhook):** Listens for generated POs to immediately dispatch emails with PDF attachments to suppliers.
- **Daily Report (8 AM):** Aggregates KPIs and order statuses to generate a morning summary digest.

---

### 5. Future Enhancements
- Computer vision for shelf stock detection
- Native mobile application for iOS / Android
- Multi-warehouse inventory synchronization
- Voice-activated AI inventory assistant
