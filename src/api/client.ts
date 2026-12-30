import type {
  Category,
  CustomerSummary,
  DashboardSummary,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SalesReport,
  ShippingMethod,
  UserProfile,
} from '../types';
import { localFallbackApi } from './localFallback';

const TOKEN_KEY = 'cherryque_auth_token';

/**
 * Automatic runtime detection:
 * - When Express backend (/api/*) is reachable and returns JSON, use it directly.
 * - On static hosts like Vercel (where /api returns HTML SPA rewrite, 404 non-JSON,
 *   405, 502/503/504, or network error), seamlessly switch to staticCatalog + localStorage.
 */
let backendMode: 'auto' | 'remote' | 'local' = 'auto';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage quota issues
  }
}

function isLocalToken(token: string | null): boolean {
  return Boolean(token && token.startsWith('local_'));
}

async function runWithFallback<T>(
  path: string,
  options: RequestInit,
  fallback: () => T | Promise<T>,
  overrideToken?: string
): Promise<T> {
  const token = overrideToken ?? getStoredToken();

  if (backendMode === 'local' || isLocalToken(token)) {
    return await fallback();
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(path, {
      ...options,
      headers,
    });
  } catch {
    backendMode = 'local';
    return await fallback();
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  // Vercel static SPA rewrites return HTML (200/404) instead of JSON for /api/*
  if (!isJson || res.status === 405 || res.status === 502 || res.status === 503 || res.status === 504) {
    backendMode = 'local';
    return await fallback();
  }

  backendMode = 'remote';
  const data = await res.json().catch(() => null);
  if (!data) {
    backendMode = 'local';
    return await fallback();
  }

  if (!res.ok) {
    const err = new Error(data?.message || 'Terjadi kesalahan saat menghubungi server.');
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return data as T;
}

export const api = {
  // Public
  getCategories: () =>
    runWithFallback<(Category & { productCount: number })[]>(
      '/api/categories',
      {},
      () => localFallbackApi.getCategories()
    ),
  getProducts: (params?: {
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
  }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.category && params.category !== 'Semua') q.set('category', params.category);
    if (params?.minPrice) q.set('minPrice', String(params.minPrice));
    if (params?.maxPrice) q.set('maxPrice', String(params.maxPrice));
    if (params?.sort) q.set('sort', params.sort);
    const qs = q.toString();
    return runWithFallback<Product[]>(
      `/api/products${qs ? `?${qs}` : ''}`,
      {},
      () => localFallbackApi.getProducts(params)
    );
  },
  getProductById: (id: string) =>
    runWithFallback<Product>(
      `/api/products/${encodeURIComponent(id)}`,
      {},
      () => localFallbackApi.getProductById(id)
    ),

  // Auth
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }) =>
    runWithFallback<{ token: string; user: UserProfile; message: string }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.register(payload)
    ),
  login: (email: string, password: string) =>
    runWithFallback<{ token: string; user: UserProfile; message: string }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      () => localFallbackApi.login(email, password)
    ),
  logout: (overrideToken?: string) =>
    runWithFallback<{ message: string }>(
      '/api/auth/logout',
      {
        method: 'POST',
        headers: overrideToken ? { Authorization: `Bearer ${overrideToken}` } : undefined,
      },
      () => localFallbackApi.logout(overrideToken ?? getStoredToken()),
      overrideToken
    ),
  me: () =>
    runWithFallback<{ user: UserProfile }>(
      '/api/auth/me',
      {},
      () => localFallbackApi.me(getStoredToken())
    ),
  updateProfile: (payload: { name: string; phone: string; address: string }) =>
    runWithFallback<{ user: UserProfile; message: string }>(
      '/api/auth/profile',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.updateProfile(getStoredToken(), payload)
    ),

  // Customer Orders
  createOrder: (payload: {
    customerName: string;
    customerEmail?: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: PaymentMethod;
    shippingMethod: ShippingMethod;
    notes?: string;
    clientRequestId?: string;
    items: { productId: string; size: string; color: string; quantity: number }[];
  }) =>
    runWithFallback<{ order: Order; message: string }>(
      '/api/orders',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.createOrder(getStoredToken(), payload)
    ),
  trackOrder: (orderNumber: string, email: string) =>
    runWithFallback<{ order: Order }>(
      '/api/orders/track',
      {
        method: 'POST',
        body: JSON.stringify({ orderNumber, email }),
      },
      () => localFallbackApi.trackOrder(orderNumber, email)
    ),
  getMyOrders: () =>
    runWithFallback<Order[]>(
      '/api/orders/my',
      {},
      () => localFallbackApi.getMyOrders(getStoredToken())
    ),

  // Admin
  adminDashboard: () =>
    runWithFallback<DashboardSummary>(
      '/api/admin/dashboard',
      {},
      () => localFallbackApi.adminDashboard(getStoredToken())
    ),
  adminProducts: () =>
    runWithFallback<Product[]>(
      '/api/admin/products',
      {},
      () => localFallbackApi.adminProducts(getStoredToken())
    ),
  adminCreateProduct: (payload: Partial<Product>) =>
    runWithFallback<{ product: Product; message: string }>(
      '/api/admin/products',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.adminCreateProduct(getStoredToken(), payload)
    ),
  adminUpdateProduct: (id: string, payload: Partial<Product>) =>
    runWithFallback<{ product: Product; message: string }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.adminUpdateProduct(getStoredToken(), id, payload)
    ),
  adminDeleteProduct: (id: string) =>
    runWithFallback<{ message: string }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      () => localFallbackApi.adminDeleteProduct(getStoredToken(), id)
    ),
  adminUploadImage: (dataUrl: string) =>
    runWithFallback<{ url: string; message: string }>(
      '/api/admin/upload',
      {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      },
      () => localFallbackApi.adminUploadImage(getStoredToken(), dataUrl)
    ),
  adminOrders: (params?: { status?: string; type?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.type) q.set('type', params.type);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return runWithFallback<Order[]>(
      `/api/admin/orders${qs ? `?${qs}` : ''}`,
      {},
      () => localFallbackApi.adminOrders(getStoredToken(), params)
    );
  },
  adminUpdateOrderStatus: (id: string, status: OrderStatus) =>
    runWithFallback<{ order: Order; message: string }>(
      `/api/admin/orders/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      () => localFallbackApi.adminUpdateOrderStatus(getStoredToken(), id, status)
    ),
  adminCustomers: () =>
    runWithFallback<CustomerSummary[]>(
      '/api/admin/customers',
      {},
      () => localFallbackApi.adminCustomers(getStoredToken())
    ),
  adminUpdateCustomer: (id: string, payload: { name: string; phone: string; address: string }) =>
    runWithFallback<{ user: UserProfile; message: string }>(
      `/api/admin/customers/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => localFallbackApi.adminUpdateCustomer(getStoredToken(), id, payload)
    ),
  adminReports: (params?: {
    period?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const q = new URLSearchParams();
    if (params?.period) q.set('period', params.period);
    if (params?.startDate) q.set('startDate', params.startDate);
    if (params?.endDate) q.set('endDate', params.endDate);
    const qs = q.toString();
    return runWithFallback<SalesReport>(
      `/api/admin/reports${qs ? `?${qs}` : ''}`,
      {},
      () => localFallbackApi.adminReports(getStoredToken(), params)
    );
  },
};
