import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  SHIPPING_METHODS,
  type Category,
  type CustomerSummary,
  type DashboardSummary,
  type Order,
  type OrderItem,
  type OrderStatus,
  type PaymentMethod,
  type Product,
  type SalesReport,
  type SalesSeriesPoint,
  type ShippingMethod,
  type UserProfile,
} from '../types';
import {
  STATIC_ADMIN_EMAIL,
  STATIC_ADMIN_PASSWORD_HASH,
  STATIC_CATEGORIES,
  STATIC_ORDER_ITEMS,
  STATIC_ORDERS,
  STATIC_PRODUCTS,
  STATIC_USERS,
} from '../data/staticCatalog';

const STORE_KEY = 'cherryque_local_store_v1';
const LOCAL_SESSIONS_KEY = 'cherryque_local_sessions_v1';

interface LocalUser extends UserProfile {
  passwordHash?: string;
}

interface LocalDatabase {
  categories: Category[];
  products: Product[];
  users: LocalUser[];
  orders: Omit<Order, 'items'>[];
  orderItems: OrderItem[];
}

interface LocalSession {
  token: string;
  userId: string;
  expiresAt: string;
}

const SHIPPING_COST_MAP: Record<ShippingMethod, number> = SHIPPING_METHODS.reduce(
  (acc, m) => {
    acc[m.id] = m.cost;
    return acc;
  },
  {} as Record<ShippingMethod, number>
);

const VALID_PAYMENT_SET = new Set<string>(PAYMENT_METHODS.map((m) => m.id));
const VALID_SHIPPING_SET = new Set<string>(SHIPPING_METHODS.map((m) => m.id));

function isRevenueEligible(status: OrderStatus): boolean {
  return status !== 'Dibatalkan' && status !== 'Menunggu Pembayaran';
}

function makeHttpError(message: string, status = 400): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

function maskPhone(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 6) return '••••••';
  return `${clean.slice(0, 4)}••••${clean.slice(-3)}`;
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback if crypto.subtle is unavailable
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

function cloneSeedDatabase(): LocalDatabase {
  return {
    categories: JSON.parse(JSON.stringify(STATIC_CATEGORIES)),
    products: JSON.parse(JSON.stringify(STATIC_PRODUCTS)),
    users: JSON.parse(JSON.stringify(STATIC_USERS)).map((u: UserProfile) => ({
      ...u,
      ...(u.email.toLowerCase() === STATIC_ADMIN_EMAIL.toLowerCase()
        ? { passwordHash: STATIC_ADMIN_PASSWORD_HASH }
        : {}),
    })),
    orders: JSON.parse(JSON.stringify(STATIC_ORDERS)),
    orderItems: JSON.parse(JSON.stringify(STATIC_ORDER_ITEMS)),
  };
}

function loadDb(): LocalDatabase {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (
        Array.isArray(parsed.products) &&
        parsed.products.length > 0 &&
        Array.isArray(parsed.categories) &&
        parsed.categories.length > 0
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupted storage and re-seed cleanly
  }
  const seeded = cloneSeedDatabase();
  saveDb(seeded);
  return seeded;
}

function saveDb(db: LocalDatabase) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues
  }
}

function loadSessions(): LocalSession[] {
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSessions(sessions: LocalSession[]) {
  try {
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota issues
  }
}

function createLocalSession(userId: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}${Math.random().toString(36).slice(2, 12)}`;
  const token = `local_${randomPart}`;
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString();
  const active = loadSessions().filter((s) => new Date(s.expiresAt).getTime() > Date.now());
  active.push({ token, userId, expiresAt });
  saveSessions(active);
  return token;
}

function sanitizeUser(u: LocalUser): UserProfile {
  const { passwordHash: _omit, ...safe } = u;
  return safe;
}

function getSessionUser(db: LocalDatabase, token: string | null): LocalUser | null {
  if (!token) return null;
  const sessions = loadSessions();
  const found = sessions.find((s) => s.token === token);
  if (!found) return null;
  if (new Date(found.expiresAt).getTime() <= Date.now()) {
    saveSessions(sessions.filter((s) => s.token !== token));
    return null;
  }
  return db.users.find((u) => u.id === found.userId) || null;
}

function requireUser(db: LocalDatabase, token: string | null): LocalUser {
  const user = getSessionUser(db, token);
  if (!user) throw makeHttpError('Silakan masuk terlebih dahulu untuk melanjutkan.', 401);
  return user;
}

function requireAdminUser(db: LocalDatabase, token: string | null): LocalUser {
  const user = getSessionUser(db, token);
  if (!user) throw makeHttpError('Sesi Anda telah berakhir. Silakan masuk sebagai Admin.', 401);
  if (user.role !== 'admin') {
    throw makeHttpError('Akses ditolak. Halaman ini khusus untuk Admin Cherryque Outfit.', 403);
  }
  return user;
}

function attachItems(db: LocalDatabase, order: Omit<Order, 'items'>): Order {
  return {
    ...order,
    items: db.orderItems.filter((it) => it.orderId === order.id),
  };
}

function generateOrderNumber(db: LocalDatabase): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const prefix = `CQ-${yyyy}${mm}${dd}-`;
  const seq = db.orders.filter((o) => o.orderNumber.startsWith(prefix)).length + 1;
  return `${prefix}${String(seq).padStart(3, '0')}`;
}

function formatDateKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function formatMonthKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function buildSalesSeries(orders: Order[]): { grouping: 'daily' | 'monthly'; points: SalesSeriesPoint[] } {
  const bucket = new Map<string, { label: string; revenue: number; orders: number; items: number }>();
  const dayKeys = new Set(orders.map((o) => formatDateKey(o.createdAt)));
  const useMonthly = dayKeys.size > 14;

  for (const o of orders) {
    const key = useMonthly ? formatMonthKey(o.createdAt) : formatDateKey(o.createdAt);
    const d = new Date(o.createdAt);
    const label = useMonthly
      ? `${MONTH_SHORT_ID[d.getMonth()]} ${d.getFullYear()}`
      : `${d.getDate()} ${MONTH_SHORT_ID[d.getMonth()]}`;
    const entry = bucket.get(key) || { label, revenue: 0, orders: 0, items: 0 };
    entry.revenue += o.total;
    entry.orders += 1;
    entry.items += (o.items || []).reduce((s, it) => s + it.quantity, 0);
    bucket.set(key, entry);
  }

  const points: SalesSeriesPoint[] = [...bucket.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, val]) => ({ dateKey, ...val }));

  return { grouping: useMonthly ? 'monthly' : 'daily', points };
}

export const localFallbackApi = {
  getCategories(): (Category & { productCount: number })[] {
    const db = loadDb();
    return db.categories.map((cat) => ({
      ...cat,
      productCount: db.products.filter((p) => p.isAvailable && p.category === cat.name).length,
    }));
  },

  getProducts(params?: {
    search?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
  }): Product[] {
    const db = loadDb();
    let list = db.products.filter((p) => p.isAvailable);

    if (params?.category && params.category !== 'Semua') {
      list = list.filter((p) => p.category === params.category);
    }
    if (params?.search) {
      const q = params.search.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
        );
      }
    }
    if (params?.minPrice && params.minPrice > 0) {
      list = list.filter((p) => p.price >= params.minPrice!);
    }
    if (params?.maxPrice && params.maxPrice > 0) {
      list = list.filter((p) => p.price <= params.maxPrice!);
    }

    if (params?.sort === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (params?.sort === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort(
        (a, b) =>
          (b.imageUrl ? 1 : 0) - (a.imageUrl ? 1 : 0) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return list;
  },

  getProductById(id: string): Product {
    const db = loadDb();
    const found = db.products.find((p) => p.id === id && p.isAvailable);
    if (!found) throw makeHttpError('Produk tidak ditemukan.', 404);
    return found;
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }): Promise<{ token: string; user: UserProfile; message: string }> {
    const db = loadDb();
    const name = payload.name.trim();
    const email = payload.email.trim().toLowerCase();
    const password = payload.password;

    if (name.length < 2) throw makeHttpError('Nama lengkap minimal 2 karakter.', 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw makeHttpError('Format email tidak valid.', 400);
    }
    if (!password || password.length < 6) {
      throw makeHttpError('Kata sandi minimal 6 karakter.', 400);
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw makeHttpError('Email sudah terdaftar. Silakan masuk ke akun Anda.', 409);
    }

    const newUser: LocalUser = {
      id: `usr-${Date.now().toString(36)}`,
      name: name.slice(0, 100),
      email,
      phone: payload.phone.trim().slice(0, 30),
      address: payload.address.trim().slice(0, 400),
      role: 'customer',
      isSample: false,
      passwordHash: await sha256Hex(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);
    const token = createLocalSession(newUser.id);
    return {
      token,
      user: sanitizeUser(newUser),
      message: 'Akun pelanggan berhasil didaftarkan.',
    };
  },

  async login(
    emailRaw: string,
    password: string
  ): Promise<{ token: string; user: UserProfile; message: string }> {
    const db = loadDb();
    const email = emailRaw.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) throw makeHttpError('Email atau kata sandi tidak sesuai.', 401);

    const hashed = await sha256Hex(password);
    if (!user.passwordHash || user.passwordHash !== hashed) {
      throw makeHttpError('Email atau kata sandi tidak sesuai.', 401);
    }

    const token = createLocalSession(user.id);
    return {
      token,
      user: sanitizeUser(user),
      message: 'Berhasil masuk ke akun.',
    };
  },

  logout(token: string | null): { message: string } {
    if (token) {
      saveSessions(loadSessions().filter((s) => s.token !== token));
    }
    return { message: 'Berhasil keluar dari akun.' };
  },

  me(token: string | null): { user: UserProfile } {
    const db = loadDb();
    return { user: sanitizeUser(requireUser(db, token)) };
  },

  updateProfile(
    token: string | null,
    payload: { name: string; phone: string; address: string }
  ): { user: UserProfile; message: string } {
    const db = loadDb();
    const user = requireUser(db, token);
    const name = payload.name.trim();
    if (name.length < 2) throw makeHttpError('Nama lengkap minimal 2 karakter.', 400);
    user.name = name.slice(0, 100);
    user.phone = payload.phone.trim().slice(0, 30);
    user.address = payload.address.trim().slice(0, 400);
    saveDb(db);
    return { user: sanitizeUser(user), message: 'Profil berhasil diperbarui.' };
  },

  createOrder(
    token: string | null,
    payload: {
      customerName: string;
      customerEmail?: string;
      customerPhone: string;
      shippingAddress: string;
      paymentMethod: PaymentMethod;
      shippingMethod: ShippingMethod;
      notes?: string;
      clientRequestId?: string;
      items: { productId: string; size: string; color: string; quantity: number }[];
    }
  ): { order: Order; message: string } {
    const db = loadDb();
    const user = getSessionUser(db, token);
    const ownerId = user ? user.id : 'guest';
    const customerName = String(payload.customerName || '').trim();
    const guestEmail = String(payload.customerEmail || '').trim().toLowerCase();
    const customerPhone = String(payload.customerPhone || '').trim();
    const shippingAddress = String(payload.shippingAddress || '').trim();
    const paymentMethod = payload.paymentMethod;
    const shippingMethod = payload.shippingMethod;
    const notes = String(payload.notes || '').trim().slice(0, 300);
    const clientRequestId = String(payload.clientRequestId || '').trim().slice(0, 80);
    const itemsInput = Array.isArray(payload.items) ? payload.items : [];

    if (clientRequestId) {
      const existing = db.orders.find(
        (o) => o.userId === ownerId && o.clientRequestId === clientRequestId
      );
      if (existing) {
        return { order: attachItems(db, existing), message: 'Pesanan berhasil dibuat.' };
      }
    }

    if (customerName.length < 2) throw makeHttpError('Nama penerima wajib diisi.', 400);
    if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      throw makeHttpError(
        'Alamat email yang valid wajib diisi untuk konfirmasi pesanan.',
        400
      );
    }
    if (customerPhone.length < 8) {
      throw makeHttpError('Nomor telepon penerima tidak valid.', 400);
    }
    if (shippingAddress.length < 8) {
      throw makeHttpError('Alamat lengkap pengiriman wajib diisi.', 400);
    }
    if (!VALID_PAYMENT_SET.has(paymentMethod)) {
      throw makeHttpError('Metode pembayaran tidak valid.', 400);
    }
    if (!VALID_SHIPPING_SET.has(shippingMethod)) {
      throw makeHttpError('Metode pengiriman tidak valid.', 400);
    }
    if (itemsInput.length === 0) {
      throw makeHttpError('Keranjang belanja masih kosong.', 400);
    }

    const qtyByProduct = new Map<string, number>();
    const validatedLines: {
      product: Product;
      size: string;
      color: string;
      colorHex: string;
      quantity: number;
    }[] = [];

    for (const raw of itemsInput) {
      const quantity = Math.floor(Number(raw.quantity));
      const product = db.products.find((p) => p.id === raw.productId);
      if (!product || !product.isAvailable) {
        throw makeHttpError('Salah satu produk tidak tersedia lagi di katalog.', 400);
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw makeHttpError(`Jumlah pembelian untuk ${product.name} tidak valid.`, 400);
      }
      const nextTotal = (qtyByProduct.get(product.id) || 0) + quantity;
      if (product.stock <= 0 || nextTotal > product.stock) {
        throw makeHttpError(
          `Stok produk ${product.name} tidak mencukupi (tersisa ${product.stock}).`,
          400
        );
      }
      qtyByProduct.set(product.id, nextTotal);

      const matchedColor = product.colors.find((c) => c.name === raw.color);
      if (!matchedColor) {
        throw makeHttpError(
          `Pilihan warna "${raw.color || '-'}" untuk ${product.name} sudah tidak tersedia.`,
          400
        );
      }
      if (!product.sizes.includes(raw.size)) {
        throw makeHttpError(
          `Pilihan ukuran "${raw.size || '-'}" untuk ${product.name} sudah tidak tersedia.`,
          400
        );
      }
      validatedLines.push({
        product,
        size: raw.size,
        color: matchedColor.name,
        colorHex: matchedColor.hex,
        quantity,
      });
    }

    const nowIso = new Date().toISOString();
    const orderId = `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const orderNumber = generateOrderNumber(db);
    const shippingCost = SHIPPING_COST_MAP[shippingMethod] || 18000;
    let subtotal = 0;
    const newItems: OrderItem[] = [];

    for (const [productId, totalQty] of qtyByProduct.entries()) {
      const target = db.products.find((p) => p.id === productId)!;
      target.stock = Math.max(0, target.stock - totalQty);
      target.updatedAt = nowIso;
    }

    validatedLines.forEach((line, idx) => {
      const lineSub = line.product.price * line.quantity;
      subtotal += lineSub;
      const variantImg = line.product.variantImages?.[line.color];
      newItems.push({
        id: `${orderId}-item-${idx + 1}`,
        orderId,
        productId: line.product.id,
        productName: line.product.name,
        category: line.product.category,
        productImage: variantImg || line.product.imageUrl,
        artworkKey: line.product.artworkKey,
        size: line.size,
        color: line.color,
        colorHex: line.colorHex,
        price: line.product.price,
        quantity: line.quantity,
        subtotal: lineSub,
      });
    });

    const newOrder: Omit<Order, 'items'> = {
      id: orderId,
      orderNumber,
      userId: ownerId,
      customerName: customerName.slice(0, 100),
      customerEmail: user ? user.email : guestEmail.slice(0, 120),
      customerPhone: customerPhone.slice(0, 30),
      shippingAddress: shippingAddress.slice(0, 400),
      paymentMethod,
      shippingMethod,
      shippingCost,
      subtotal,
      total: subtotal + shippingCost,
      status: paymentMethod === 'COD' ? 'Diproses' : 'Menunggu Pembayaran',
      notes,
      isSample: false,
      stockDeducted: true,
      ...(clientRequestId ? { clientRequestId } : {}),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.orders.unshift(newOrder);
    db.orderItems.push(...newItems);

    if (user) {
      if (!user.phone) user.phone = customerPhone;
      if (!user.address) user.address = shippingAddress;
    }
    saveDb(db);

    return { order: attachItems(db, newOrder), message: 'Pesanan berhasil dibuat.' };
  },

  trackOrder(orderNumberRaw: string, emailRaw: string): { order: Order } {
    const db = loadDb();
    const orderNumber = orderNumberRaw.trim().toUpperCase();
    const email = emailRaw.trim().toLowerCase();

    if (orderNumber.length < 4 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw makeHttpError('Masukkan nomor pesanan dan alamat email yang valid.', 400);
    }

    const found = db.orders.find(
      (o) =>
        !o.isSample &&
        o.orderNumber.toUpperCase() === orderNumber &&
        (o.customerEmail || '').trim().toLowerCase() === email
    );
    if (!found) {
      throw makeHttpError(
        'Pesanan tidak ditemukan. Pastikan nomor pesanan dan email sesuai dengan yang digunakan saat checkout.',
        404
      );
    }

    const full = attachItems(db, found);
    return {
      order: {
        ...full,
        customerPhone: maskPhone(full.customerPhone || ''),
      },
    };
  },

  getMyOrders(token: string | null): Order[] {
    const db = loadDb();
    const user = requireUser(db, token);
    return db.orders
      .filter((o) => o.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((o) => attachItems(db, o));
  },

  // --- Admin fallback (fully functional in browser storage) ---
  adminDashboard(token: string | null): DashboardSummary {
    const db = loadDb();
    requireAdminUser(db, token);
    const realOrders = db.orders.filter((o) => !o.isSample).map((o) => attachItems(db, o));
    const eligibleOrders = realOrders.filter((o) => isRevenueEligible(o.status));
    const totalRevenue = eligibleOrders.reduce((s, o) => s + o.total, 0);
    const totalProductsSold = eligibleOrders.reduce(
      (s, o) => s + (o.items || []).reduce((acc, it) => acc + it.quantity, 0),
      0
    );
    const statusSummary = ORDER_STATUSES.reduce((acc, st) => {
      acc[st] = realOrders.filter((o) => o.status === st).length;
      return acc;
    }, {} as Record<OrderStatus, number>);
    const { grouping, points } = buildSalesSeries(eligibleOrders);

    return {
      includeSample: false,
      totalRevenue,
      totalOrders: realOrders.length,
      totalProducts: db.products.length,
      totalCustomers: db.users.filter((u) => u.role === 'customer' && !u.isSample).length,
      totalProductsSold,
      pendingOrdersCount: realOrders.filter((o) => o.status === 'Menunggu Pembayaran').length,
      sampleOrdersCount: 0,
      realOrdersCount: realOrders.length,
      eligibleRealOrdersCount: eligibleOrders.length,
      eligibleSampleOrdersCount: 0,
      salesGrouping: grouping,
      statusSummary,
      salesSeries: points,
      recentOrders: realOrders
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
    };
  },

  adminProducts(token: string | null): Product[] {
    const db = loadDb();
    requireAdminUser(db, token);
    return [...db.products].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  adminCreateProduct(
    token: string | null,
    payload: Partial<Product>
  ): { product: Product; message: string } {
    const db = loadDb();
    requireAdminUser(db, token);
    const nowIso = new Date().toISOString();
    const newProduct: Product = {
      id: `cq-${Date.now().toString(36)}`,
      name: String(payload.name || '').trim(),
      category: String(payload.category || db.categories[0]?.name || 'Blouse'),
      price: Math.max(0, Math.round(Number(payload.price || 0))),
      description: String(payload.description || '').trim(),
      imageUrl: String(payload.imageUrl || ''),
      ...(payload.variantImages ? { variantImages: payload.variantImages } : {}),
      artworkKey: String(payload.artworkKey || 'blouse_ribbon'),
      sizes: Array.isArray(payload.sizes) && payload.sizes.length > 0 ? payload.sizes : ['All Size'],
      colors:
        Array.isArray(payload.colors) && payload.colors.length > 0
          ? payload.colors
          : [{ name: 'Baby Pink', hex: '#F4C6D5' }],
      stock: Math.max(0, Math.floor(Number(payload.stock ?? 0))),
      isAvailable: payload.isAvailable !== false,
      featured: Boolean(payload.featured),
      isNew: payload.isNew !== false,
      recommended: Boolean(payload.recommended),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    db.products.unshift(newProduct);
    saveDb(db);
    return { product: newProduct, message: 'Produk berhasil ditambahkan.' };
  },

  adminUpdateProduct(
    token: string | null,
    id: string,
    payload: Partial<Product>
  ): { product: Product; message: string } {
    const db = loadDb();
    requireAdminUser(db, token);
    const target = db.products.find((p) => p.id === id);
    if (!target) throw makeHttpError('Produk tidak ditemukan.', 404);
    Object.assign(target, payload, { id: target.id, updatedAt: new Date().toISOString() });
    saveDb(db);
    return { product: target, message: 'Produk berhasil diperbarui.' };
  },

  adminDeleteProduct(token: string | null, id: string): { message: string } {
    const db = loadDb();
    requireAdminUser(db, token);
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) throw makeHttpError('Produk tidak ditemukan.', 404);
    saveDb(db);
    return { message: 'Produk berhasil dihapus.' };
  },

  adminUploadImage(token: string | null, dataUrl: string): { url: string; message: string } {
    const db = loadDb();
    requireAdminUser(db, token);
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      throw makeHttpError('Format file gambar tidak valid.', 400);
    }
    return { url: dataUrl, message: 'Gambar berhasil dimuat.' };
  },

  adminOrders(
    token: string | null,
    params?: { status?: string; type?: string; search?: string }
  ): Order[] {
    const db = loadDb();
    requireAdminUser(db, token);
    let list = db.orders.filter((o) => !o.isSample).map((o) => attachItems(db, o));
    if (params?.status && params.status !== 'Semua') {
      list = list.filter((o) => o.status === params.status);
    }
    if (params?.search) {
      const q = params.search.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (o) =>
            o.orderNumber.toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q) ||
            o.customerEmail.toLowerCase().includes(q)
        );
      }
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  adminUpdateOrderStatus(
    token: string | null,
    id: string,
    status: OrderStatus
  ): { order: Order; message: string } {
    const db = loadDb();
    requireAdminUser(db, token);
    const target = db.orders.find((o) => o.id === id);
    if (!target) throw makeHttpError('Pesanan tidak ditemukan.', 404);
    target.status = status;
    target.updatedAt = new Date().toISOString();
    saveDb(db);
    return { order: attachItems(db, target), message: 'Status pesanan berhasil diperbarui.' };
  },

  adminCustomers(token: string | null): CustomerSummary[] {
    const db = loadDb();
    requireAdminUser(db, token);
    return db.users
      .filter((u) => u.role === 'customer' && !u.isSample)
      .map((u) => {
        const userOrders = db.orders
          .filter((o) => o.userId === u.id && !o.isSample)
          .map((o) => attachItems(db, o));
        const totalSpent = userOrders
          .filter((o) => isRevenueEligible(o.status))
          .reduce((s, o) => s + o.total, 0);
        return {
          ...sanitizeUser(u),
          orderCount: userOrders.length,
          totalSpent,
          orders: userOrders,
        };
      });
  },

  adminUpdateCustomer(
    token: string | null,
    id: string,
    payload: { name: string; phone: string; address: string }
  ): { user: UserProfile; message: string } {
    const db = loadDb();
    requireAdminUser(db, token);
    const target = db.users.find((u) => u.id === id && u.role === 'customer');
    if (!target) throw makeHttpError('Pelanggan tidak ditemukan.', 404);
    target.name = payload.name.trim().slice(0, 100);
    target.phone = payload.phone.trim().slice(0, 30);
    target.address = payload.address.trim().slice(0, 400);
    saveDb(db);
    return { user: sanitizeUser(target), message: 'Data pelanggan berhasil diperbarui.' };
  },

  adminReports(
    token: string | null,
    params?: { period?: string; startDate?: string; endDate?: string }
  ): SalesReport {
    const db = loadDb();
    requireAdminUser(db, token);
    let eligible = db.orders
      .filter((o) => !o.isSample && isRevenueEligible(o.status))
      .map((o) => attachItems(db, o));

    if (params?.startDate) {
      const startMs = new Date(params.startDate).getTime();
      if (!Number.isNaN(startMs)) {
        eligible = eligible.filter((o) => new Date(o.createdAt).getTime() >= startMs);
      }
    }
    if (params?.endDate) {
      const endMs = new Date(params.endDate).getTime() + 86_400_000;
      if (!Number.isNaN(endMs)) {
        eligible = eligible.filter((o) => new Date(o.createdAt).getTime() <= endMs);
      }
    }

    const totalRevenue = eligible.reduce((s, o) => s + o.total, 0);
    const totalItemRevenue = eligible.reduce((s, o) => s + o.subtotal, 0);
    const totalSales = eligible.reduce(
      (s, o) => s + (o.items || []).reduce((acc, it) => acc + it.quantity, 0),
      0
    );

    const byProd = new Map<
      string,
      { productId: string; productName: string; category: string; quantity: number; revenue: number }
    >();
    const byCat = new Map<string, { category: string; quantity: number; revenue: number }>();

    for (const o of eligible) {
      for (const it of o.items || []) {
        const pEntry = byProd.get(it.productId) || {
          productId: it.productId,
          productName: it.productName,
          category: it.category,
          quantity: 0,
          revenue: 0,
        };
        pEntry.quantity += it.quantity;
        pEntry.revenue += it.subtotal;
        byProd.set(it.productId, pEntry);

        const cEntry = byCat.get(it.category) || {
          category: it.category,
          quantity: 0,
          revenue: 0,
        };
        cEntry.quantity += it.quantity;
        cEntry.revenue += it.subtotal;
        byCat.set(it.category, cEntry);
      }
    }

    const { grouping, points } = buildSalesSeries(eligible);

    return {
      totalSales,
      totalItemRevenue,
      totalRevenue,
      transactionCount: eligible.length,
      eligibleRealOrdersCount: eligible.length,
      eligibleSampleOrdersCount: 0,
      salesGrouping: grouping,
      bestSellingProducts: [...byProd.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 8),
      salesByCategory: [...byCat.values()]
        .sort((a, b) => b.revenue - a.revenue)
        .map((c) => ({
          ...c,
          share: totalItemRevenue > 0 ? Math.round((c.revenue / totalItemRevenue) * 100) : 0,
        })),
      salesOverTime: points,
      filteredOrders: eligible.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    };
  },
};
