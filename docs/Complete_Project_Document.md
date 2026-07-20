# Complete Project Document
## AI Auto Order Generator

---

### Executive Summary
The **AI Auto Order Generator** is a full-stack intelligent inventory automation system designed to eliminate manual stock management in retail, medical, and wholesale environments. By continuously monitoring inventory and utilizing Machine Learning to forecast demand, the system automatically triggers purchase orders, generates PDF invoices, and communicates directly with suppliers via Email and SMS interfaces. 

---

### 1. Project Requirements (PRD)

#### 1.1 Objectives
- **Automate Reordering:** Reduce human error and manual effort in generating purchase orders.
- **Intelligent Forecasting:** Use historical sales data to predict future demand and maintain optimal stock levels.
- **Real-Time Visibility:** Provide a dashboard with live KPIs and sales charts.
- **Seamless Communication:** Automatically notify suppliers when purchase orders are generated.

#### 1.2 Core Features
- **Inventory & Supplier Management:** Complete CRUD operations.
- **Real-time Low-Stock Detection:** Identify items dropping below reorder thresholds.
- **AI Demand Forecasting:** Predict next 30 days demand using scikit-learn (RandomForestRegressor).
- **AI Stockout Prediction:** Binary classification of stockout risks using scikit-learn (RandomForestClassifier).
- **AI Metrics Dashboard:** Real-time evaluation of ML models returning Regression and Classification metrics.
- **Purchase Order Automation:** Auto-generate POs, create manual POs, update PO status.
- **Document & Notification Engine:** ReportLab-based PDF creation and Gmail SMTP automation.
- **Workflow Automation:** n8n integration for nightly scheduled tasks, low-stock monitoring, and automated reporting.

---

### 2. Software Requirements Specification (SRS)

#### 2.1 Functional Requirements
- **FR-INV-01:** System shall track current stock and reorder levels, flagging items running low.
- **FR-PO-01:** System shall group items by supplier so that one purchase order is generated per supplier during AI operations.
- **FR-PO-02:** Reorder quantities must be based on a 30-day forecasted demand (RandomForestRegressor) plus a 20% safety buffer.
- **FR-AI-01:** System shall provide live AI model performance evaluation via `/api/dashboard/ai-metrics` and dashboard UI.
- **FR-DOC-01:** System shall dynamically generate PDF versions of purchase orders.
- **FR-COM-01:** System shall automatically email purchase orders (PDF attached) to suppliers.

#### 2.2 Non-Functional Requirements
- **Performance:** Standard CRUD API responses under 300ms.
- **Scalability:** Database engine swappable from SQLite to MySQL via a single connection string.
- **Security:** JWT-based session management, hashed passwords, and environment-protected credentials.

---

### 3. Technical Requirements (TRD)

#### 3.1 Technology Stack
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Chart.js.
- **Backend:** FastAPI (Python), SQLAlchemy, Pydantic v2.
- **Database:** SQLite (default), MySQL (production).
- **AI/ML:** scikit-learn (RandomForestRegressor, RandomForestClassifier), Pandas, NumPy.
- **Automation:** n8n (Visual workflow engine), ReportLab (PDF), Gmail SMTP (Email).

#### 3.2 AI Pipeline (Demand & Stockout)
1. Fetch 90 days of `SalesRecord` per product.
2. Extract temporal features (day-of-week, day-of-month, month, trend index).
3. Train `RandomForestRegressor` model for demand forecasting.
4. Train `RandomForestClassifier` for binary stockout classification.
5. Predict demand for the next 30 days and apply a safety buffer (20%) or moving average fallback.
6. Evaluate models and return metrics (R², MAE, RMSE, Accuracy, F1, ROC-AUC).

#### 3.3 Core Architecture & API
The system is decoupled. A React SPA communicates via REST API with a FastAPI backend.
Key endpoints include:
- `/api/dashboard/ai-metrics`
- `/api/inventory/low-stock`
- `/api/orders/generate-ai`
- `/api/orders/{id}/pdf`
- `/api/orders/{id}/send-email`

---

### 4. Project Implementation (PID)

#### 4.1 Development Setup
1. **Backend:** Clone repository, run `pip install -r requirements.txt`, execute `python seed_data.py`, and start via `uvicorn main:app --reload`.
2. **Frontend:** Navigate to `frontend/`, run `npm install`, and start via `npm run dev`.
3. **Workflow Engine (n8n):** Configure `.env` with email credentials inside `n8n/`, then run `docker-compose up -d`.

#### 4.2 Automation Workflows (n8n)
- **Nightly PO Generator (10 PM):** Fully automates the AI forecasting and PO creation process.
- **Low Stock Monitor (Every 4h):** Scans the database and fires email alerts to managers if anomalies exist.
- **Auto Send PO Email (Webhook):** Listens for generated POs to immediately dispatch emails to suppliers.

---

### 5. Future Enhancements
- Integration of Barcode / QR code scanning.
- Native mobile application for floor staff.
- Multi-store/warehouse inventory synchronization.
- Voice-based inventory assistant capabilities.
