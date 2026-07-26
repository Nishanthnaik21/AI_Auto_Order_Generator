# Project Requirements Document (PRD)
## AI Auto Order Generator

### 1. Project Overview
AI Auto Order Generator is a full-stack intelligent inventory automation system designed for supermarkets, medical stores, wholesale shops, and retail businesses. The system continuously monitors stock levels, forecasts demand using Machine Learning, predicts stockout risks, automatically generates purchase orders, creates PDF documents, scans barcodes, and emails purchase orders directly to suppliers.

---

### 2. Target Audience
- Supermarkets & Grocery Chains
- Medical Stores & Pharmacies
- Wholesale Distributors
- Retail Shops & Boutiques

---

### 3. Objectives and Goals
- **Automate Purchase Reordering:** Eliminate human error and manual overhead by automatically generating consolidated purchase orders.
- **Intelligent Forecasting:** Utilize historical daily sales records and temporal machine learning models (`RandomForestRegressor`) to predict 30-day product demand.
- **Stockout Risk Prevention:** Use binary classification (`RandomForestClassifier`) to flag products at high risk of inventory depletion.
- **Real-Time Visual Control:** Provide an interactive dashboard featuring live KPIs, sales analytics, and an AI Core Visualizer.
- **Seamless Communication & Barcode Operations:** Enable fast stock lookup via live camera Barcode / QR code scanning, and dispatch purchase orders automatically via Email (Gmail SMTP) and SMS (mock).

---

### 4. Features and Scope

#### 4.1 In-Scope Features
- **Inventory Management:** Full CRUD operations for products, automated low-stock detection, and search/filter controls.
- **Barcode / QR Code Reader:** Live camera-based product lookup modal (`BarcodeScanner.tsx`).
- **AI Demand Forecasting:** 30-day demand prediction using `RandomForestRegressor` with temporal feature extraction and a 20% safety buffer.
- **AI Stockout Prediction:** Binary classification (`RandomForestClassifier`) to evaluate risk probabilities.
- **AI Metrics Visualizer:** Real-time model evaluation returning Regression ($R^2$, MAE, RMSE) and Classification (Accuracy, F1, Recall, ROC-AUC) metrics.
- **Purchase Order (PO) Management:** Auto-generation grouped by supplier, manual PO creation, and workflow status tracking (`Generated`, `Sent via Email`, `Confirmed`, `Received`, `Cancelled`).
- **PDF Export:** Dynamic PDF purchase order creation using ReportLab.
- **Supplier Directory:** Supplier management and product mapping.
- **Notification & Messaging Engine:** Automated email sending with PDF attachments, mock SMS/WhatsApp alerts, and in-app alert feeds.
- **Analytics Dashboard:** Revenue trends, category breakdowns, stock distribution charts using Chart.js.
- **Authentication & Security:** Secure JWT login system with hashed passwords.
- **Workflow Automation:** n8n visual automation engine integration for nightly PO generation, 4-hour low-stock polling, and morning KPI digest reports.

#### 4.2 Out-of-Scope (Future Enhancements)
- Computer vision for shelf stock detection
- Native mobile application (iOS / Android)
- Multi-warehouse inventory synchronization
- Voice-activated AI inventory assistant

---

### 5. User Roles and Permissions
- **Admin / Store Manager:** Full access to dashboard, inventory management, purchase orders, supplier profiles, analytics, AI visualizer, settings, and manual/AI PO generation.
- **System (n8n Automated Tasks):** Automated background worker executing scheduled API calls for nightly order generation, stock monitoring, and morning reporting.

---

### 6. Success Metrics
- 90%+ reduction in out-of-stock incidents.
- 95%+ reduction in manual purchase order creation time.
- High model accuracy ($R^2$ score and F1 score) on daily inventory demand forecasting.
