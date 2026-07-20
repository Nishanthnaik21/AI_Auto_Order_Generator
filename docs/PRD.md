# Project Requirements Document (PRD)
## AI Auto Order Generator

### 1. Project Overview
AI Auto Order Generator is a full-stack intelligent inventory automation system designed for supermarkets, medical stores, wholesale shops, and retail businesses. The system monitors stock levels, forecasts demand using Machine Learning, automatically generates purchase orders, creates PDF documents, and emails them to suppliers, reducing manual inventory management overhead.

### 2. Target Audience
- Supermarkets
- Medical Stores / Pharmacies
- Wholesale Distributors
- Retail Businesses

### 3. Objectives and Goals
- **Automate Reordering:** Reduce human error and manual effort in generating purchase orders.
- **Intelligent Forecasting:** Use historical sales data to predict future demand and maintain optimal stock levels.
- **Real-Time Visibility:** Provide a dashboard with live KPIs and sales charts.
- **Seamless Communication:** Automatically notify suppliers via email and SMS when purchase orders are generated.

### 4. Features and Scope
#### 4.1 In-Scope Features
- **Inventory Management:** Complete CRUD operations for products.
- **Real-time Low-Stock Detection:** Identify items dropping below reorder thresholds.
- **AI Demand Forecasting:** Predict next 30 days demand using scikit-learn (LinearRegression).
- **Purchase Order (PO) Management:** Auto-generate POs, create manual POs, update PO status.
- **PDF Export:** Generate professional PDF purchase orders using ReportLab.
- **Supplier Management:** CRUD operations for suppliers.
- **Notification System:** Email automation via Gmail SMTP, mock SMS/WhatsApp alerts.
- **Analytics Dashboard:** Sales charts, categories, stock level visualizations.
- **Authentication:** Secure login with JWT.
- **Workflow Automation:** n8n integration for nightly scheduled tasks, low-stock monitoring, and automated reporting.

#### 4.2 Out-of-Scope (Future Enhancements)
- Barcode / QR code scanning
- Computer vision for shelf stock detection
- Native mobile application
- Multi-store inventory management
- Voice-based inventory assistant

### 5. User Roles and Permissions
- **Admin/Manager:** Has full access to dashboard, inventory, orders, analytics, suppliers, and settings. Can trigger manual or AI PO generation.
- **System (Automated):** n8n workflows that run on schedules (e.g., Nightly PO generator, 4-hour low-stock monitor).

### 6. Success Metrics
- Reduction in out-of-stock incidents.
- Time saved in manual purchase order creation.
- Accuracy of AI demand forecasts compared to actual sales.
