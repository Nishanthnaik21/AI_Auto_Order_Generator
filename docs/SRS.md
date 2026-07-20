# Software Requirements Specification (SRS)
## AI Auto Order Generator

### 1. Introduction
This document specifies the software requirements for the AI Auto Order Generator, a full-stack inventory automation platform designed to detect low stock, forecast demand using AI, and automate purchase order workflows for retail and wholesale environments.

### 2. Functional Requirements

#### 2.1 Inventory Management
- **FR-INV-01:** The system shall allow users to create, read, update, and delete (CRUD) product records.
- **FR-INV-02:** The system shall track the current stock and reorder level for each product.
- **FR-INV-03:** The system shall flag and display a list of products whose current stock is below their defined reorder level.

#### 2.2 Supplier Management
- **FR-SUP-01:** The system shall allow users to maintain a directory of suppliers.
- **FR-SUP-02:** Products must be strictly linked to a valid supplier record.

#### 2.3 Purchase Order Generation
- **FR-PO-01:** The system shall permit users to manually create purchase orders for suppliers.
- **FR-PO-02:** The system shall provide an AI-driven function to automatically generate purchase orders for all low-stock items.
- **FR-PO-03:** The AI engine shall group items by supplier so that one purchase order is generated per supplier.
- **FR-PO-04:** The AI engine shall calculate reorder quantities based on a 30-day forecasted demand (using RandomForest Regression on 90 days of sales history) plus a 20% safety buffer.

#### 2.4 AI Model Evaluation & Metrics
- **FR-AI-01:** The system shall evaluate the demand forecaster returning Regression metrics (R² Score, MAE, RMSE).
- **FR-AI-02:** The system shall feature a Stockout Classifier utilizing RandomForest Classification to predict future stockouts.
- **FR-AI-03:** The system shall evaluate the stockout classifier returning Classification metrics (Accuracy, F1 Score, Recall, ROC-AUC).
- **FR-AI-04:** The frontend dashboard shall visualize these metrics in real-time.

#### 2.5 Document Generation & Communication
- **FR-DOC-01:** The system shall generate PDF versions of purchase orders dynamically.
- **FR-COM-01:** The system shall automatically email purchase orders (with the PDF attached) to the respective suppliers.
- **FR-COM-02:** The system shall support webhook triggers to integrate with SMS/WhatsApp alert mocks.

#### 2.6 Authentication & Access Control
- **FR-SEC-01:** The system shall require users to authenticate using a username and password.
- **FR-SEC-02:** Sessions shall be managed securely using JSON Web Tokens (JWT).

#### 2.7 Automation (n8n Integration)
- **FR-AUT-01:** The system shall expose REST APIs that allow n8n to trigger nightly PO generations, 4-hourly stock checks, and daily morning reports.

### 3. Non-Functional Requirements

#### 3.1 Performance and Scalability
- **NFR-PERF-01:** API responses for standard CRUD operations must be under 300ms.
- **NFR-PERF-02:** The ML forecasting script must be capable of processing up to 10,000 product records within 10 seconds.
- **NFR-SCAL-01:** The database must be easily swappable from SQLite to a scalable RDBMS (MySQL) via a single connection string configuration.

#### 3.2 Security
- **NFR-SEC-01:** All passwords shall be hashed prior to database insertion.
- **NFR-SEC-02:** API endpoints shall be protected against unauthorized access.
- **NFR-SEC-03:** Sensitive external credentials (e.g., SMTP keys) must not be hardcoded in the source code.

#### 3.3 Usability
- **NFR-USE-01:** The dashboard must be responsive, accommodating both desktop and mobile web views using Tailwind CSS.
- **NFR-USE-02:** Charts must provide interactive tooltips for enhanced data readability.

### 4. System Interfaces
- **User Interface:** React-based web interface running on modern web browsers.
- **External Email Server:** Outbound integration with Gmail SMTP server.
- **External Automation Engine:** HTTP/REST connections to and from the self-hosted n8n Docker container.
