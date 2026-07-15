# AI Auto Order Generator

## Overview

AI Auto Order Generator is an intelligent inventory automation system designed for supermarkets, medical stores, wholesale shops, and retail businesses. The system monitors inventory levels, predicts future demand using Machine Learning, automatically calculates reorder quantities, generates purchase orders, and sends them to suppliers via email. This reduces manual effort, minimizes stock shortages, and improves inventory management.

---

## Problem Statement

Small businesses often manage inventory manually, which leads to:

* Time-consuming stock checking
* Human errors in order calculation
* Delayed purchase orders
* Stock shortages or overstocking
* Manual communication with suppliers

---

## Proposed Solution

The AI Auto Order Generator automates the complete inventory replenishment process by:

* Monitoring current inventory
* Detecting low-stock items
* Predicting future demand using AI
* Calculating optimal reorder quantities
* Generating Purchase Orders (PO)
* Sending purchase orders to suppliers via email
* Updating inventory after stock is received

---

## Key Features

* Inventory Management
* AI Demand Forecasting
* Low Stock Detection
* Automatic Reorder Quantity Calculation
* Purchase Order Generation (PDF)
* Supplier Management
* Email Automation
* Sales Analytics Dashboard
* Inventory Reports

---

## Tech Stack

### Frontend

* React.js
* TypeScript
* Vite
* Tailwind CSS
* Chart.js

### Backend

* FastAPI (Python)
* REST API
* SQLAlchemy
* Pydantic

### Database

* MySQL

### AI & Machine Learning

* Python
* Pandas
* NumPy
* Scikit-learn
* Prophet

### Automation

* Gmail SMTP (Email)
* ReportLab (PDF Generation)

### Development Tools

* VS Code
* Git & GitHub
* Postman

---

## System Workflow

```text
Sales Data
      │
      ▼
Current Inventory
      │
      ▼
AI Demand Prediction
      │
      ▼
Low Stock Detection
      │
      ▼
Reorder Quantity Calculation
      │
      ▼
Generate Purchase Order (PDF)
      │
      ▼
Send Email to Supplier
      │
      ▼
Inventory Update
```

---

## Project Structure

```text
AI-Auto-Order-Generator/
│
├── frontend/
├── backend/
├── ai/
├── database/
├── README.md
├── requirements.txt
├── package.json
└── .gitignore
```

---

## Installation

### Clone the Repository

```bash
git clone https://github.com/Nishanthnaik21/AI-Auto-Order-Generator.git
cd AI-Auto-Order-Generator
```

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Future Enhancements

* WhatsApp Supplier Notifications
* Barcode/QR Code Scanning
* Computer Vision for Automatic Shelf Stock Detection
* Mobile Application
* Multi-Store Inventory Management
* Voice-Based Inventory Assistant

---

## Expected Outcome

The system helps shop owners automate inventory management, reduce manual work, prevent stock shortages, and improve purchasing efficiency through AI-powered demand forecasting and intelligent order generation.

---

## Team

**Project:** AI Auto Order Generator

**Domain:** AI Automation and Intelligent Systems

---

## License

This project is developed for academic and educational purposes.
