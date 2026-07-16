# n8n Workflow Automation — AI Auto Order Generator

n8n is a visual workflow automation tool that connects to the FastAPI backend via REST API. No coding required — drag, drop, and connect nodes.

---

## Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### 1. Configure credentials
```bash
cp .env.example .env
# Edit .env with your Gmail and manager email
```

### 2. Start n8n
```bash
cd n8n
docker-compose up -d
```

### 3. Open n8n
- URL: **http://localhost:5678**
- Username: `admin`
- Password: `admin123`

### 4. Import workflows
1. Go to **Workflows → New → Import from file**
2. Import each JSON file from `n8n/workflows/`
3. Open each workflow → click **Activate**

---

## Workflows

| File | Trigger | What it does |
|------|---------|-------------|
| `1_nightly_po_generator.json` | Every night at 10 PM | Calls AI API, emails manager summary |
| `2_low_stock_monitor.json` | Every 4 hours | Checks low stock, sends HTML alert email |
| `3_auto_send_po_email.json` | Webhook (POST) | Auto-emails supplier when PO is created |
| `4_daily_report.json` | Every morning at 8 AM | Sends daily KPI + orders report |

---

## How Workflows Connect to the Backend

All workflows call the FastAPI backend at `http://localhost:8000`:

```
n8n workflow
    │
    ├── POST /api/orders/generate-ai    → Trigger AI order generation
    ├── GET  /api/inventory/low-stock   → Fetch low-stock items
    ├── GET  /api/dashboard/stats       → Dashboard KPI data
    ├── POST /api/orders/{id}/send-email → Send PO to supplier
    └── PUT  /api/orders/{id}/status    → Update PO status
```

---

## Architecture with n8n

```
┌─────────────────────────────────────────────────────────┐
│                     n8n (port 5678)                     │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Nightly Cron │  │ 4-Hour Poll  │  │   Webhook    │  │
│  │  10 PM daily │  │ Stock Check  │  │  PO Created  │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
│         │                 │                 │           │
│         └─────────────────┼─────────────────┘           │
│                           │                             │
│                    HTTP Request Node                    │
└───────────────────────────┼─────────────────────────────┘
                            │
                ┌───────────▼────────────┐
                │  FastAPI Backend       │
                │  localhost:8000        │
                └───────────┬────────────┘
                            │
              ┌─────────────┼──────────────┐
              │             │              │
        ┌─────▼──┐   ┌──────▼──┐   ┌──────▼──┐
        │ SQLite │   │  AI ML  │   │ PDF/SMTP│
        │   DB   │   │ Engine  │   │  Email  │
        └────────┘   └─────────┘   └─────────┘
```

---

## Troubleshooting

**n8n can't reach backend?**
- Make sure `uvicorn main:app --reload --port 8000` is running
- In workflow nodes, use `http://host.docker.internal:8000` instead of `localhost:8000`

**Email not sending?**
- Configure Gmail credentials in `n8n/.env`
- In n8n, set up an **Email (SMTP)** credential under Settings → Credentials

**Workflows not triggering?**
- Make sure each workflow is **Activated** (toggle in top-right of workflow editor)
