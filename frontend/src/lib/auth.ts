import Cookies from "js-cookie";
import { User } from "./api";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

export const setAuth = (token: string, user: User) => {
  Cookies.set(TOKEN_KEY, token, { expires: 7 });
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuth = () => {
  Cookies.remove(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getToken = () => Cookies.get(TOKEN_KEY);

export const getStoredUser = (): User | null => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(USER_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const isAuthenticated = () => !!getToken();

export const PLAN_LABELS: Record<string, string> = {
  free: "Free",
  pro: "Pro",
  growth: "Growth",
  white_label: "White Label",
};

export const PLAN_COLORS: Record<string, string> = {
  free: "bg-gray-100 text-gray-700",
  pro: "bg-blue-100 text-blue-700",
  growth: "bg-purple-100 text-purple-700",
  white_label: "bg-amber-100 text-amber-700",
};

export const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  generating: "bg-yellow-100 text-yellow-700",
  ready: "bg-blue-100 text-blue-700",
  active: "bg-green-100 text-green-700",
  paused: "bg-orange-100 text-orange-700",
  completed: "bg-purple-100 text-purple-700",
  failed: "bg-red-100 text-red-700",
};

export const STATUS_LABELS: Record<string, string> = {
  draft: "Rascunho",
  generating: "A gerar...",
  ready: "Pronto",
  active: "Ativo",
  paused: "Pausado",
  completed: "Concluído",
  failed: "Falhou",
};
