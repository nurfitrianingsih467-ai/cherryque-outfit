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

const TOKEN_KEY = 'cherryque_auth_token';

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

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || 'Terjadi kesalahan saat menghubungi server.');
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return data as T;
}

export const api = {
  // Public
  getCategories: () => request<(Category & { productCount: number })[]>('/api/categories'),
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
    return request<Product[]>(`/api/products${qs ? `?${qs}` : ''}`);
  },
  getProductById: (id: string) => request<Product>(`/api/products/${encodeURIComponent(id)}`),

  // Auth
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }) => request<{ token: string; user: UserProfile; message: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  login: (email: string, password: string) =>
    request<{ token: string; user: UserProfile; message: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: (overrideToken?: string) =>
    request<{ message: string }>('/api/auth/logout', {
      method: 'POST',
      headers: overrideToken ? { Authorization: `Bearer ${overrideToken}` } : undefined,
    }),
  me: () => request<{ user: UserProfile }>('/api/auth/me'),
  updateProfile: (payload: { name: string; phone: string; address: string }) =>
    request<{ user: UserProfile; message: string }>('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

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
    request<{ order: Order; message: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackOrder: (orderNumber: string, email: string) =>
    request<{ order: Order }>('/api/orders/track', {
      method: 'POST',
      body: JSON.stringify({ orderNumber, email }),
    }),
  getMyOrders: () => request<Order[]>('/api/orders/my'),

  // Admin
  adminDashboard: () => request<DashboardSummary>('/api/admin/dashboard'),
  adminProducts: () => request<Product[]>('/api/admin/products'),
  adminCreateProduct: (payload: Partial<Product>) =>
    request<{ product: Product; message: string }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateProduct: (id: string, payload: Partial<Product>) =>
    request<{ product: Product; message: string }>(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (id: string) =>
    request<{ message: string }>(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  adminUploadImage: (dataUrl: string) =>
    request<{ url: string; message: string }>('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    }),
  adminOrders: (params?: { status?: string; type?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.type) q.set('type', params.type);
    if (params?.search) q.set('search', params.search);
    const qs = q.toString();
    return request<Order[]>(`/api/admin/orders${qs ? `?${qs}` : ''}`);
  },
  adminUpdateOrderStatus: (id: string, status: OrderStatus) =>
    request<{ order: Order; message: string }>(
      `/api/admin/orders/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    ),
  adminCustomers: () => request<CustomerSummary[]>('/api/admin/customers'),
  adminUpdateCustomer: (id: string, payload: { name: string; phone: string; address: string }) =>
    request<{ user: UserProfile; message: string }>(
      `/api/admin/customers/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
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
    return request<SalesReport>(`/api/admin/reports${qs ? `?${qs}` : ''}`);
  },
};
