import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

// Attach auth token
api.interceptors.request.use((config) => {
  const token = Cookies.get("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove("auth_token");
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  register: (data: { email: string; password: string; full_name?: string; company_name?: string }) =>
    api.post("/auth/register", data),
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  me: () => api.get("/auth/me"),
};

// Campaigns
export const campaignsApi = {
  create: (data: CampaignCreateInput) => api.post("/campaigns", data),
  list: (params?: { page?: number; page_size?: number; status?: string }) =>
    api.get("/campaigns", { params }),
  get: (id: number) => api.get(`/campaigns/${id}`),
  update: (id: number, data: Partial<CampaignCreateInput>) =>
    api.put(`/campaigns/${id}`, data),
  delete: (id: number) => api.delete(`/campaigns/${id}`),
  analytics: (id: number, days?: number) =>
    api.get(`/campaigns/${id}/analytics`, { params: { days } }),
  dashboard: () => api.get("/campaigns/dashboard"),
  regenerate: (id: number) => api.post(`/campaigns/${id}/regenerate`),
};

// Subscriptions
export const subscriptionsApi = {
  plans: () => api.get("/subscriptions/plans"),
  current: () => api.get("/subscriptions/current"),
  subscribe: (plan: string, paymentMethodId?: string) =>
    api.post("/subscriptions/subscribe", { plan, payment_method_id: paymentMethodId }),
  cancel: () => api.post("/subscriptions/cancel"),
  payments: () => api.get("/subscriptions/payments"),
};

// Types
export interface CampaignCreateInput {
  product_url: string;
  name?: string;
  platform?: "meta" | "google" | "tiktok";
  objective?: "conversions" | "traffic" | "awareness" | "leads" | "sales";
  daily_budget: number;
  total_budget?: number;
  target_location?: string;
  target_age_min?: number;
  target_age_max?: number;
  niche?: string;
}

export interface Campaign {
  id: number;
  name: string;
  product_url: string;
  product_name?: string;
  platform: string;
  objective: string;
  status: string;
  daily_budget?: number;
  total_budget?: number;
  currency: string;
  generated_copy?: Record<string, unknown>;
  generated_images?: string[];
  niche?: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_campaigns: number;
  active_campaigns: number;
  total_spend: number;
  total_revenue: number;
  avg_roas: number;
  total_conversions: number;
  performance_fee_total: number;
}

export interface User {
  id: number;
  email: string;
  full_name?: string;
  company_name?: string;
  role: string;
  plan: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}
