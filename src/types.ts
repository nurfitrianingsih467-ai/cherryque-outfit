export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Diproses'
  | 'Dikemas'
  | 'Dikirim'
  | 'Selesai'
  | 'Dibatalkan';

export type PaymentMethod = 'QRIS' | 'GoPay' | 'DANA' | 'OVO' | 'Transfer Bank' | 'COD';
export type ShippingMethod = 'JNE' | 'J&T' | 'SiCepat' | 'TIKI';

export const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Diproses',
  'Dikemas',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; desc: string }[] = [
  { id: 'QRIS', label: 'QRIS', desc: 'Scan dari semua aplikasi bank & e-wallet' },
  { id: 'Transfer Bank', label: 'Transfer Bank / VA', desc: 'Virtual Account BCA / Mandiri / BNI' },
  { id: 'GoPay', label: 'GoPay', desc: 'Dompet digital instan' },
  { id: 'DANA', label: 'DANA', desc: 'Saldo DANA & verifikasi otomatis' },
  { id: 'OVO', label: 'OVO', desc: 'Pembayaran OVO Cash' },
  { id: 'COD', label: 'COD (Bayar di Tempat)', desc: 'Bayar tunai langsung saat paket diterima' },
];

export const SHIPPING_METHODS: { id: ShippingMethod; label: string; cost: number; eta: string }[] = [
  { id: 'JNE', label: 'JNE Reguler', cost: 18000, eta: '2–3 hari kerja' },
  { id: 'J&T', label: 'J&T Express', cost: 19000, eta: '2–3 hari kerja' },
  { id: 'SiCepat', label: 'SiCepat REG', cost: 16000, eta: '1–3 hari kerja' },
  { id: 'TIKI', label: 'TIKI Reguler', cost: 20000, eta: '3–4 hari kerja' },
];

export interface ColorOption {
  name: string;
  hex: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageUrl: string;
  /** Optional map of color name -> dedicated photo URL for future per-variant uploads */
  variantImages?: Record<string, string>;
  artworkKey: string;
  sizes: string[];
  colors: ColorOption[];
  stock: number;
  isAvailable: boolean;
  featured: boolean;
  isNew: boolean;
  recommended: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
  isSample?: boolean;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  category: string;
  productImage: string;
  artworkKey: string;
  size: string;
  color: string;
  colorHex: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  shippingMethod: ShippingMethod;
  shippingCost: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  isSample: boolean;
  stockDeducted: boolean;
  clientRequestId?: string;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
}

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  category: string;
  price: number;
  imageUrl: string;
  artworkKey: string;
  size: string;
  color: string;
  colorHex: string;
  quantity: number;
  maxStock: number;
}

export interface CustomerSummary extends UserProfile {
  orderCount: number;
  totalSpent: number;
  orders: Order[];
}

export interface SalesSeriesPoint {
  label: string;
  dateKey: string;
  revenue: number;
  orders: number;
  items: number;
}

export interface DashboardSummary {
  includeSample?: boolean;
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  totalProductsSold: number;
  pendingOrdersCount: number;
  sampleOrdersCount: number;
  realOrdersCount: number;
  eligibleRealOrdersCount: number;
  eligibleSampleOrdersCount: number;
  salesGrouping?: 'daily' | 'monthly';
  statusSummary: Record<OrderStatus, number>;
  salesSeries: SalesSeriesPoint[];
  recentOrders: Order[];
}

export interface SalesReport {
  totalSales: number;
  totalItemRevenue?: number;
  totalRevenue: number;
  transactionCount: number;
  eligibleRealOrdersCount: number;
  eligibleSampleOrdersCount: number;
  salesGrouping?: 'daily' | 'monthly';
  bestSellingProducts: {
    productId: string;
    productName: string;
    category: string;
    quantity: number;
    revenue: number;
  }[];
  salesByCategory: {
    category: string;
    quantity: number;
    revenue: number;
    share: number;
  }[];
  salesOverTime: SalesSeriesPoint[];
  filteredOrders: Order[];
}
