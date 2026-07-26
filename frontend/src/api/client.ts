/**
 * Central API client — all backend calls go through here.
 * Base URL points to the FastAPI server running on port 8000.
 */

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(options.headers as Record<string, string>) };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    headers,
    ...options,
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      // ignore JSON parse error
    }
    throw new ApiError(res.status, detail);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Supplier {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  created_at: string;
}

export interface Product {
  id: number;
  product_code: string;
  name: string;
  category: string;
  stock: number;
  reorder_level: number;
  unit_price: number;
  status: "In Stock" | "Low Stock" | "Critical" | "Out of Stock";
  updated_at?: string;
  supplier?: Supplier;
  supplier_id?: number;
}

export interface InventoryListResponse {
  total: number;
  skip: number;
  limit: number;
  items: Product[];
}

export interface POItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  supplier_id: number;
  status: "Generated" | "Sent via Email" | "Confirmed" | "Received" | "Cancelled";
  total_amount: number;
  is_ai_generated: boolean;
  notes?: string;
  created_at: string;
  supplier?: Supplier;
  items: POItem[];
}

export interface DashboardStats {
  total_products: number;
  low_stock_count: number;
  critical_count: number;
  pending_orders: number;
  total_order_value: number;
  ai_generated_this_week: number;
}

export interface SalesChartData {
  labels: string[];
  values: number[];
}

export interface AIMetricsResponse {
  regression: {
    r2_score: number;
    mae: number;
    rmse: number;
  };
  classification: {
    accuracy: number;
    f1_score: number;
    recall: number;
    roc_auc: number;
  };
}

export interface ProductCreate {
  name: string;
  category: string;
  stock: number;
  reorder_level: number;
  unit_price: number;
  supplier_id?: number;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export const api = {
  auth: {
    login: async (username: string, password: string): Promise<{ access_token: string; token_type: string }> => {
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);
      return request<{ access_token: string; token_type: string }>("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      });
    },
  },

  dashboard: {
    stats: () => request<DashboardStats>("/api/dashboard/stats"),
    salesChart: (months = 7) =>
      request<SalesChartData>(`/api/dashboard/sales-chart?months=${months}`),
    aiMetrics: () => request<AIMetricsResponse>("/api/dashboard/ai-metrics"),
  },

  // ─── Inventory ───────────────────────────────────────────────────────────

  inventory: {
    list: (params?: { skip?: number; limit?: number; search?: string; category?: string }) => {
      const qs = new URLSearchParams();
      if (params?.skip !== undefined) qs.set("skip", String(params.skip));
      if (params?.limit !== undefined) qs.set("limit", String(params.limit));
      if (params?.search) qs.set("search", params.search);
      if (params?.category) qs.set("category", params.category);
      return request<InventoryListResponse>(`/api/inventory?${qs}`);
    },
    lowStock: () => request<Product[]>("/api/inventory/low-stock"),
    stats: () =>
      request<{ total: number; low_stock: number; critical: number; categories: string[] }>(
        "/api/inventory/stats"
      ),
    get: (id: number) => request<Product>(`/api/inventory/${id}`),
    create: (data: ProductCreate) =>
      request<Product>("/api/inventory", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<ProductCreate>) =>
      request<Product>(`/api/inventory/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/api/inventory/${id}`, { method: "DELETE" }),
  },

  // ─── Orders ──────────────────────────────────────────────────────────────

  orders: {
    list: (skip = 0, limit = 50) =>
      request<PurchaseOrder[]>(`/api/orders?skip=${skip}&limit=${limit}`),
    get: (id: number) => request<PurchaseOrder>(`/api/orders/${id}`),
    createManual: (data: { supplier_id: number; items: { product_id: number; quantity: number; unit_price: number }[]; notes?: string }) =>
      request<PurchaseOrder>("/api/orders", { method: "POST", body: JSON.stringify(data) }),
    generateAI: () =>
      request<PurchaseOrder[]>("/api/orders/generate-ai", { method: "POST" }),
    updateStatus: (id: number, status: string) =>
      request<PurchaseOrder>(`/api/orders/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      }),
    downloadPdf: async (id: number, poNumber: string) => {
      const res = await fetch(`${BASE_URL}/api/orders/${id}/pdf`);
      if (!res.ok) throw new ApiError(res.status, "PDF generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${poNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    },
    sendEmail: (id: number) =>
      request<{ message: string }>(`/api/orders/${id}/send-email`, { method: "POST" }),
  },

  // ─── Suppliers ───────────────────────────────────────────────────────────

  suppliers: {
    list: () => request<Supplier[]>("/api/suppliers"),
    get: (id: number) => request<Supplier>(`/api/suppliers/${id}`),
    create: (data: { name: string; email: string; phone?: string; address?: string }) =>
      request<Supplier>("/api/suppliers", { method: "POST", body: JSON.stringify(data) }),
  },
};

export { ApiError };
export default api;
