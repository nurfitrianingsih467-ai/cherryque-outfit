import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response, type NextFunction } from 'express';
import {
  INITIAL_CATEGORIES,
  createInitialProducts,
  createInitialSampleOrders,
  type DatabaseSchema,
  type StoredUser,
} from './server/seedData.ts';
import type { Order, OrderItem, OrderStatus, PaymentMethod, Product, ShippingMethod } from './src/types.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'cherryque-db.json');

const SHIPPING_COST_MAP: Record<ShippingMethod, number> = {
  JNE: 18000,
  'J&T': 19000,
  SiCepat: 16000,
  TIKI: 20000,
};

const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'QRIS',
  'GoPay',
  'DANA',
  'OVO',
  'Transfer Bank',
  'COD',
];
const VALID_SHIPPING_METHODS: ShippingMethod[] = ['JNE', 'J&T', 'SiCepat', 'TIKI'];
const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Diproses',
  'Dikemas',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

// Only orders that have progressed past unpaid & are not cancelled count toward revenue/sales
function isRevenueEligibleStatus(status: OrderStatus): boolean {
  return status !== 'Dibatalkan' && status !== 'Menunggu Pembayaran';
}

function isSafeImageUrl(raw: string): boolean {
  if (!raw) return true;
  if (raw.startsWith('/') && !raw.startsWith('//')) return true;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash, salt: actualSalt };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function sanitizeUser(user: StoredUser) {
  const { passwordHash: _h, passwordSalt: _s, ...safe } = user;
  return safe;
}

function createSeedDatabase(): DatabaseSchema {
  const nowIso = new Date().toISOString();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'CherryqueAdmin2026!';
  const adminCreds = hashPassword(adminPassword);
  const samplePass = hashPassword('pelanggan123');

  const users: StoredUser[] = [
    {
      id: 'usr-admin-1',
      name: 'Admin Cherryque',
      email: 'admin@cherryque.id',
      phone: '081200001122',
      address: 'Studio Cherryque Outfit, Jl. Riau No. 24, Bandung',
      role: 'admin',
      passwordHash: adminCreds.hash,
      passwordSalt: adminCreds.salt,
      createdAt: new Date('2026-10-01T08:00:00.000Z').toISOString(),
    },
    {
      id: 'usr-sample-nadia',
      name: 'Nadia Putri',
      email: 'nadia.putri@contoh.id',
      phone: '081234567801',
      address: 'Jl. Dago Asri No. 18, Bandung',
      role: 'customer',
      passwordHash: samplePass.hash,
      passwordSalt: samplePass.salt,
      isSample: true,
      createdAt: new Date('2026-10-12T09:15:00.000Z').toISOString(),
    },
    {
      id: 'usr-sample-salsa',
      name: 'Salsa Rahma',
      email: 'salsa.rahma@contoh.id',
      phone: '081234567802',
      address: 'Jl. Kemang Timur No. 45, Jakarta Selatan',
      role: 'customer',
      passwordHash: samplePass.hash,
      passwordSalt: samplePass.salt,
      isSample: true,
      createdAt: new Date('2026-10-18T14:30:00.000Z').toISOString(),
    },
    {
      id: 'usr-sample-alya',
      name: 'Alya Kartika',
      email: 'alya.kartika@contoh.id',
      phone: '081234567803',
      address: 'Jl. Kaliurang Km 5, Yogyakarta',
      role: 'customer',
      passwordHash: samplePass.hash,
      passwordSalt: samplePass.salt,
      isSample: true,
      createdAt: new Date('2026-10-25T11:20:00.000Z').toISOString(),
    },
  ];

  const products = createInitialProducts();
  const { orders, orderItems } = createInitialSampleOrders(products, {
    nadia: 'usr-sample-nadia',
    salsa: 'usr-sample-salsa',
    alya: 'usr-sample-alya',
  });

  // Update timestamps of sample orders relative to current run if needed
  void nowIso;

  return {
    users,
    sessions: [],
    categories: INITIAL_CATEGORIES,
    products,
    orders,
    orderItems,
  };
}

let db: DatabaseSchema;

function loadDatabase(): DatabaseSchema {
  ensureDirs();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.users)) {
        // Non-destructively fill newly generated studio photos for products that don't yet have an uploaded/set imageUrl
        const seedProducts = createInitialProducts();
        const seedPhotoById = new Map(
          seedProducts.filter((sp) => sp.imageUrl).map((sp) => [sp.id, sp.imageUrl])
        );
        const seedVariantImagesById = new Map(
          seedProducts
            .filter((sp) => sp.variantImages && Object.keys(sp.variantImages).length > 0)
            .map((sp) => [sp.id, sp.variantImages!])
        );
        let changed = false;
        for (const p of parsed.products) {
          const seedUrl = seedPhotoById.get(p.id);
          if (seedUrl && !p.imageUrl) {
            p.imageUrl = seedUrl;
            changed = true;
          }
          const seedVariants = seedVariantImagesById.get(p.id);
          if (seedVariants) {
            const current = p.variantImages ? { ...p.variantImages } : {};
            let variantChanged = false;
            for (const [colorName, url] of Object.entries(seedVariants)) {
              if (!current[colorName] && url) {
                current[colorName] = url;
                variantChanged = true;
              }
            }
            if (variantChanged) {
              p.variantImages = current;
              changed = true;
            }
          }
        }
        if (Array.isArray(parsed.orderItems)) {
          for (const it of parsed.orderItems) {
            const seedUrl = seedPhotoById.get(it.productId);
            if (seedUrl && !it.productImage) {
              it.productImage = seedUrl;
              changed = true;
            }
          }
        }
        // Keep dummy/sample orders synced with current product catalog prices; real orders stay locked at purchase price
        if (syncSampleOrderPrices(parsed)) {
          changed = true;
        }
        if (changed) saveDatabase(parsed);
        return parsed;
      }
    } catch {
      // Fallback to fresh seed if corrupted
    }
  }
  const fresh = createSeedDatabase();
  saveDatabase(fresh);
  return fresh;
}

function saveDatabase(data: DatabaseSchema = db) {
  ensureDirs();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

function syncSampleOrderPrices(data: DatabaseSchema = db): boolean {
  if (!Array.isArray(data.orders) || !Array.isArray(data.orderItems)) return false;
  const prodById = new Map(data.products.map((p) => [p.id, p]));
  let changed = false;

  for (const order of data.orders) {
    if (!order.isSample) continue; // Real customer orders MUST preserve purchase-time prices
    const items = data.orderItems.filter((it) => it.orderId === order.id);
    if (items.length === 0) continue;

    let newSubtotal = 0;
    let orderChanged = false;
    for (const it of items) {
      const live = prodById.get(it.productId);
      if (live) {
        const expectedSub = live.price * it.quantity;
        if (
          it.price !== live.price ||
          it.subtotal !== expectedSub ||
          it.productName !== live.name ||
          it.category !== live.category
        ) {
          it.price = live.price;
          it.subtotal = expectedSub;
          it.productName = live.name;
          it.category = live.category;
          orderChanged = true;
        }
      }
      newSubtotal += it.subtotal;
    }

    const newTotal = newSubtotal + order.shippingCost;
    if (orderChanged || order.subtotal !== newSubtotal || order.total !== newTotal) {
      order.subtotal = newSubtotal;
      order.total = newTotal;
      changed = true;
    }
  }

  return changed;
}

db = loadDatabase();

function attachItemsToOrder(order: Omit<Order, 'items'>): Order {
  const items = db.orderItems.filter((it) => it.orderId === order.id);
  return { ...order, items };
}

function getTokenFromReq(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

function findSessionUser(req: Request): StoredUser | null {
  const token = getTokenFromReq(req);
  if (!token) return null;
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    db.sessions = db.sessions.filter((s) => s.token !== token);
    saveDatabase();
    return null;
  }
  return db.users.find((u) => u.id === session.userId) || null;
}

interface AuthedRequest extends Request {
  user?: StoredUser;
  sessionToken?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = findSessionUser(req);
  if (!user) {
    res.status(401).json({ message: 'Silakan masuk terlebih dahulu untuk melanjutkan.' });
    return;
  }
  req.user = user;
  req.sessionToken = getTokenFromReq(req) || undefined;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = findSessionUser(req);
  if (!user) {
    res.status(401).json({ message: 'Sesi Anda telah berakhir. Silakan masuk sebagai Admin.' });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ message: 'Akses ditolak. Halaman ini khusus untuk Admin Cherryque Outfit.' });
    return;
  }
  req.user = user;
  req.sessionToken = getTokenFromReq(req) || undefined;
  next();
}

function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const exp = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  db.sessions.push({
    token,
    userId,
    createdAt: now.toISOString(),
    expiresAt: exp.toISOString(),
  });
  saveDatabase();
  return token;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function generateOrderNumber(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const seq = String(db.orders.length + 1).padStart(3, '0');
  const rand = String(Math.floor(Math.random() * 90 + 10));
  return `CQ-${y}${m}${day}-${seq}${rand}`;
}

function formatDayKey(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatLabelDay(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

function formatLabelMonth(monthKey: string): string {
  const d = new Date(`${monthKey}-01T00:00:00`);
  if (Number.isNaN(d.getTime())) return monthKey;
  return d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded product photos safely
  app.use('/api/uploads', express.static(UPLOADS_DIR, { fallthrough: false }));

  // Health & config info (never exposes secrets)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      storage: 'local_unified_db',
      firebaseConfigured: false,
      totalProducts: db.products.length,
    });
  });

  // --- Categories ---
  app.get('/api/categories', (_req, res) => {
    const counts: Record<string, number> = {};
    for (const p of db.products) {
      if (p.isAvailable) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    }
    res.json(
      db.categories.map((c) => ({
        ...c,
        productCount: counts[c.name] || 0,
      }))
    );
  });

  // --- Public Products ---
  app.get('/api/products', (req, res) => {
    const search = String(req.query.search || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const minPrice = Number(req.query.minPrice);
    const maxPrice = Number(req.query.maxPrice);
    const sort = String(req.query.sort || 'newest');

    let list = db.products.filter((p) => p.isAvailable);

    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search)
      );
    }

    if (category && category !== 'Semua') {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (Number.isFinite(minPrice) && minPrice > 0) {
      list = list.filter((p) => p.price >= minPrice);
    }

    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      list = list.filter((p) => p.price <= maxPrice);
    }

    if (sort === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json(list);
  });

  app.get('/api/products/:id', (req, res) => {
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product || !product.isAvailable) {
      res.status(404).json({ message: 'Produk tidak ditemukan.' });
      return;
    }
    res.json(product);
  });

  // --- Auth ---
  app.post('/api/auth/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const phone = String(req.body?.phone || '').trim();
    const address = String(req.body?.address || '').trim();

    if (name.length < 2) {
      res.status(400).json({ message: 'Nama lengkap minimal 2 karakter.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ message: 'Format email tidak valid.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ message: 'Kata sandi minimal 6 karakter.' });
      return;
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ message: 'Email tersebut sudah terdaftar. Silakan masuk.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    // CRITICAL: Always force customer role regardless of request body
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.slice(0, 100),
      email,
      phone: phone.slice(0, 30),
      address: address.slice(0, 400),
      role: 'customer',
      passwordHash: hash,
      passwordSalt: salt,
      isSample: false,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    const token = createSession(newUser.id);
    res.status(201).json({ token, user: sanitizeUser(newUser), message: 'Registrasi akun berhasil.' });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ message: 'Email atau kata sandi tidak sesuai.' });
      return;
    }

    const token = createSession(user.id);
    res.json({ token, user: sanitizeUser(user), message: 'Berhasil masuk ke akun.' });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = getTokenFromReq(req);
    if (token) {
      db.sessions = db.sessions.filter((s) => s.token !== token);
      saveDatabase();
    }
    res.json({ message: 'Anda telah keluar dari akun.' });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: sanitizeUser(req.user!) });
  });

  app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
    const user = db.users.find((u) => u.id === req.user!.id);
    if (!user) {
      res.status(404).json({ message: 'Akun tidak ditemukan.' });
      return;
    }
    const name = String(req.body?.name ?? user.name).trim();
    const phone = String(req.body?.phone ?? user.phone).trim();
    const address = String(req.body?.address ?? user.address).trim();

    if (name.length < 2) {
      res.status(400).json({ message: 'Nama lengkap minimal 2 karakter.' });
      return;
    }
    // Never allow role modification via profile endpoint
    user.name = name.slice(0, 100);
    user.phone = phone.slice(0, 30);
    user.address = address.slice(0, 400);
    saveDatabase();

    res.json({ user: sanitizeUser(user), message: 'Profil berhasil diperbarui.' });
  });

  // --- Customer Orders (supports logged-in customers & guest checkout) ---
  app.post('/api/orders', (req: AuthedRequest, res) => {
    const user = findSessionUser(req);
    const customerName = String(req.body?.customerName || '').trim();
    const guestEmail = String(req.body?.customerEmail || '').trim().toLowerCase();
    const customerPhone = String(req.body?.customerPhone || '').trim();
    const shippingAddress = String(req.body?.shippingAddress || '').trim();
    const paymentMethod = String(req.body?.paymentMethod || '') as PaymentMethod;
    const shippingMethod = String(req.body?.shippingMethod || '') as ShippingMethod;
    const notes = String(req.body?.notes || '').trim().slice(0, 300);
    const clientRequestId = String(req.body?.clientRequestId || '').trim().slice(0, 80);
    const itemsInput = Array.isArray(req.body?.items) ? req.body.items : [];
    const ownerId = user ? user.id : 'guest';

    // Idempotency: return existing order if the exact same submission is retried
    if (clientRequestId) {
      const existingOrder = db.orders.find(
        (o) => o.userId === ownerId && o.clientRequestId === clientRequestId
      );
      if (existingOrder) {
        res.status(200).json({
          order: attachItemsToOrder(existingOrder),
          message: 'Pesanan berhasil dibuat.',
        });
        return;
      }
    }

    if (customerName.length < 2) {
      res.status(400).json({ message: 'Nama penerima wajib diisi.' });
      return;
    }
    if (!user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      res.status(400).json({ message: 'Alamat email yang valid wajib diisi untuk konfirmasi pesanan.' });
      return;
    }
    if (customerPhone.length < 8) {
      res.status(400).json({ message: 'Nomor telepon penerima tidak valid.' });
      return;
    }
    if (shippingAddress.length < 8) {
      res.status(400).json({ message: 'Alamat lengkap pengiriman wajib diisi.' });
      return;
    }
    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      res.status(400).json({ message: 'Metode pembayaran tidak valid.' });
      return;
    }
    if (!VALID_SHIPPING_METHODS.includes(shippingMethod)) {
      res.status(400).json({ message: 'Metode pengiriman tidak valid.' });
      return;
    }
    if (itemsInput.length === 0) {
      res.status(400).json({ message: 'Keranjang belanja masih kosong.' });
      return;
    }

    // Aggregate requested quantities per productId so combined variants cannot exceed stock
    const qtyByProduct = new Map<string, number>();
    const validatedLines: {
      product: Product;
      size: string;
      color: string;
      colorHex: string;
      quantity: number;
    }[] = [];

    for (const raw of itemsInput) {
      const productId = String(raw?.productId || '');
      const quantity = Math.floor(Number(raw?.quantity));
      const size = String(raw?.size || '').trim();
      const color = String(raw?.color || '').trim();

      const product = db.products.find((p) => p.id === productId);
      if (!product || !product.isAvailable) {
        res.status(400).json({ message: 'Salah satu produk tidak tersedia lagi di katalog.' });
        return;
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        res.status(400).json({ message: `Jumlah pembelian untuk ${product.name} tidak valid.` });
        return;
      }
      const nextTotalQty = (qtyByProduct.get(product.id) || 0) + quantity;
      if (product.stock <= 0 || nextTotalQty > product.stock) {
        res.status(400).json({
          message: `Stok produk ${product.name} tidak mencukupi (tersisa ${product.stock}).`,
        });
        return;
      }
      qtyByProduct.set(product.id, nextTotalQty);

      const matchedColor = product.colors.find((c) => c.name === color);
      if (!matchedColor) {
        res.status(400).json({
          message: `Pilihan warna "${color || '-'}" untuk ${product.name} sudah tidak tersedia. Silakan perbarui keranjang.`,
        });
        return;
      }
      if (!product.sizes.includes(size)) {
        res.status(400).json({
          message: `Pilihan ukuran "${size || '-'}" untuk ${product.name} sudah tidak tersedia. Silakan perbarui keranjang.`,
        });
        return;
      }
      validatedLines.push({
        product,
        size,
        color: matchedColor.name,
        colorHex: matchedColor.hex,
        quantity,
      });
    }

    // Atomic single-pass stock decrement & order creation
    const nowIso = new Date().toISOString();
    const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
    const orderNumber = generateOrderNumber();
    const shippingCost = SHIPPING_COST_MAP[shippingMethod];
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

    // Update customer contact details if previously blank
    if (user) {
      const storedUser = db.users.find((u) => u.id === user.id);
      if (storedUser) {
        if (!storedUser.phone) storedUser.phone = customerPhone;
        if (!storedUser.address) storedUser.address = shippingAddress;
      }
    }

    saveDatabase();
    res.status(201).json({ order: attachItemsToOrder(newOrder), message: 'Pesanan berhasil dibuat.' });
  });

  // --- Public Order Tracking (Order Number + Matching Email) ---
  const trackRateMap = new Map<string, { count: number; resetAt: number }>();
  const maskPhone = (raw: string): string => {
    const clean = raw.trim();
    if (clean.length <= 6) return '••••••';
    return `${clean.slice(0, 4)}••••${clean.slice(-3)}`;
  };

  app.post('/api/orders/track', (req, res) => {
    const ip = String(req.ip || req.socket.remoteAddress || 'unknown');
    const now = Date.now();
    const bucket = trackRateMap.get(ip);
    if (!bucket || bucket.resetAt <= now) {
      trackRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    } else {
      bucket.count += 1;
      if (bucket.count > 25) {
        res.status(429).json({
          message: 'Terlalu banyak percobaan pelacakan. Silakan coba lagi dalam 1 menit.',
        });
        return;
      }
    }

    const orderNumber = String(req.body?.orderNumber || '').trim().toUpperCase();
    const email = String(req.body?.email || '').trim().toLowerCase();

    if (orderNumber.length < 4 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({
        message: 'Masukkan nomor pesanan dan alamat email yang valid.',
      });
      return;
    }

    const found = db.orders.find(
      (o) =>
        !o.isSample &&
        o.orderNumber.toUpperCase() === orderNumber &&
        (o.customerEmail || '').trim().toLowerCase() === email
    );

    if (!found) {
      res.status(404).json({
        message:
          'Pesanan tidak ditemukan. Pastikan nomor pesanan dan email sesuai dengan yang digunakan saat checkout.',
      });
      return;
    }

    const full = attachItemsToOrder(found);
    res.json({
      order: {
        ...full,
        customerPhone: maskPhone(full.customerPhone || ''),
      },
    });
  });

  app.get('/api/orders/my', requireAuth, (req: AuthedRequest, res) => {
    const mine = db.orders
      .filter((o) => o.userId === req.user!.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(attachItemsToOrder);
    res.json(mine);
  });

  app.get('/api/orders/:id', requireAuth, (req: AuthedRequest, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
      return;
    }
    if (order.userId !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ message: 'Anda tidak memiliki akses ke pesanan ini.' });
      return;
    }
    res.json(attachItemsToOrder(order));
  });

  // --- Admin Routes ---
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    // Strictly exclude internal test records from operational Admin dashboard metrics & lists
    const realOrders = db.orders.filter((o) => !o.isSample);
    const validOrders = realOrders.filter((o) => isRevenueEligibleStatus(o.status));
    const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
    const totalOrders = realOrders.length;
    const totalProducts = db.products.length;
    const totalCustomers = db.users.filter((u) => u.role === 'customer' && !u.isSample).length;
    const validOrderIds = new Set(validOrders.map((o) => o.id));
    const totalProductsSold = db.orderItems
      .filter((it) => validOrderIds.has(it.orderId))
      .reduce((acc, it) => acc + it.quantity, 0);

    const statusSummary: Record<OrderStatus, number> = {
      'Menunggu Pembayaran': 0,
      Diproses: 0,
      Dikemas: 0,
      Dikirim: 0,
      Selesai: 0,
      Dibatalkan: 0,
    };
    for (const o of realOrders) {
      statusSummary[o.status] = (statusSummary[o.status] || 0) + 1;
    }

    const pendingOrdersCount =
      statusSummary['Menunggu Pembayaran'] + statusSummary.Diproses + statusSummary.Dikemas;

    const timestamps = validOrders.map((o) => new Date(o.createdAt).getTime());
    const spanDays =
      timestamps.length > 1
        ? (Math.max(...timestamps) - Math.min(...timestamps)) / (24 * 60 * 60 * 1000)
        : 0;
    const groupByMonth = spanDays > 45;

    const seriesMap = new Map<string, { revenue: number; orders: number; items: number }>();
    for (const o of validOrders) {
      const dayKey = formatDayKey(o.createdAt);
      const key = groupByMonth ? dayKey.slice(0, 7) : dayKey;
      const curr = seriesMap.get(key) || { revenue: 0, orders: 0, items: 0 };
      const orderQty = db.orderItems
        .filter((it) => it.orderId === o.id)
        .reduce((a, b) => a + b.quantity, 0);
      curr.revenue += o.total;
      curr.orders += 1;
      curr.items += orderQty;
      seriesMap.set(key, curr);
    }

    const salesSeries = Array.from(seriesMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateKey, vals]) => ({
        dateKey,
        label: groupByMonth ? formatLabelMonth(dateKey) : formatLabelDay(dateKey),
        ...vals,
      }));

    const recentOrders = [...realOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6)
      .map(attachItemsToOrder);

    res.json({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      totalProductsSold,
      pendingOrdersCount,
      sampleOrdersCount: 0,
      realOrdersCount: realOrders.length,
      eligibleRealOrdersCount: validOrders.length,
      eligibleSampleOrdersCount: 0,
      salesGrouping: groupByMonth ? 'monthly' : 'daily',
      statusSummary,
      salesSeries,
      recentOrders,
    });
  });

  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    const sorted = [...db.products].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    res.json(sorted);
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const name = String(req.body?.name || '').trim();
    const category = String(req.body?.category || '').trim();
    const price = Math.round(Number(req.body?.price));
    const description = String(req.body?.description || '').trim();
    const imageUrl = String(req.body?.imageUrl || '').trim();
    const artworkKey = String(req.body?.artworkKey || 'basic_korean_blouse').trim();
    const stock = Math.max(0, Math.floor(Number(req.body?.stock)));
    const isAvailable = req.body?.isAvailable !== false;
    const featured = Boolean(req.body?.featured);
    const isNew = Boolean(req.body?.isNew);
    const recommended = Boolean(req.body?.recommended);
    const sizes = Array.isArray(req.body?.sizes)
      ? req.body.sizes.map((s: unknown) => String(s).trim()).filter(Boolean)
      : ['S', 'M', 'L', 'XL'];
    const colors = Array.isArray(req.body?.colors)
      ? req.body.colors
          .map((c: { name?: unknown; hex?: unknown }) => ({
            name: String(c?.name || '').trim(),
            hex: /^#[0-9A-Fa-f]{6}$/.test(String(c?.hex || '')) ? String(c.hex) : '#F4C6D5',
          }))
          .filter((c: { name: string }) => c.name.length > 0)
      : [{ name: 'Merah Muda Lembut', hex: '#F4C6D5' }];

    if (name.length < 2) {
      res.status(400).json({ message: 'Nama produk minimal 2 karakter.' });
      return;
    }
    if (!db.categories.some((c) => c.name === category)) {
      res.status(400).json({ message: 'Kategori produk tidak valid.' });
      return;
    }
    if (!Number.isFinite(price) || price < 1000) {
      res.status(400).json({ message: 'Harga produk harus minimal Rp 1.000.' });
      return;
    }
    if (description.length < 5) {
      res.status(400).json({ message: 'Deskripsi produk wajib diisi.' });
      return;
    }
    if (!isSafeImageUrl(imageUrl)) {
      res.status(400).json({ message: 'URL foto produk tidak valid.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const product: Product = {
      id: `cq-${crypto.randomUUID().slice(0, 6)}`,
      name: name.slice(0, 120),
      category,
      price,
      description: description.slice(0, 1000),
      imageUrl: imageUrl.slice(0, 500),
      artworkKey,
      sizes: sizes.length > 0 ? sizes : ['All Size'],
      colors: colors.length > 0 ? colors : [{ name: 'Krem Lembut', hex: '#F5EDE1' }],
      stock: Number.isFinite(stock) ? stock : 0,
      isAvailable,
      featured,
      isNew,
      recommended,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.products.unshift(product);
    saveDatabase();
    res.status(201).json({ product, message: 'Produk baru berhasil ditambahkan.' });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ message: 'Produk tidak ditemukan.' });
      return;
    }
    const existing = db.products[idx];
    const name = String(req.body?.name ?? existing.name).trim();
    const category = String(req.body?.category ?? existing.category).trim();
    const price = req.body?.price !== undefined ? Math.round(Number(req.body.price)) : existing.price;
    const description = String(req.body?.description ?? existing.description).trim();
    const imageUrl =
      req.body?.imageUrl !== undefined ? String(req.body.imageUrl).trim() : existing.imageUrl;
    const artworkKey =
      req.body?.artworkKey !== undefined
        ? String(req.body.artworkKey).trim()
        : existing.artworkKey;
    const stock =
      req.body?.stock !== undefined ? Math.max(0, Math.floor(Number(req.body.stock))) : existing.stock;

    if (name.length < 2) {
      res.status(400).json({ message: 'Nama produk minimal 2 karakter.' });
      return;
    }
    if (!db.categories.some((c) => c.name === category)) {
      res.status(400).json({ message: 'Kategori produk tidak valid.' });
      return;
    }
    if (!Number.isFinite(price) || price < 1000) {
      res.status(400).json({ message: 'Harga produk tidak valid.' });
      return;
    }
    if (!isSafeImageUrl(imageUrl)) {
      res.status(400).json({ message: 'URL foto produk tidak valid.' });
      return;
    }

    const sizes = Array.isArray(req.body?.sizes)
      ? req.body.sizes.map((s: unknown) => String(s).trim()).filter(Boolean)
      : existing.sizes;
    const colors = Array.isArray(req.body?.colors)
      ? req.body.colors
          .map((c: { name?: unknown; hex?: unknown }) => ({
            name: String(c?.name || '').trim(),
            hex: /^#[0-9A-Fa-f]{6}$/.test(String(c?.hex || '')) ? String(c.hex) : '#F4C6D5',
          }))
          .filter((c: { name: string }) => c.name.length > 0)
      : existing.colors;

    const updated: Product = {
      ...existing,
      name: name.slice(0, 120),
      category,
      price,
      description: description.slice(0, 1000),
      imageUrl: imageUrl.slice(0, 500),
      artworkKey,
      sizes: sizes.length > 0 ? sizes : existing.sizes,
      colors: colors.length > 0 ? colors : existing.colors,
      stock: Number.isFinite(stock) ? stock : existing.stock,
      isAvailable: req.body?.isAvailable !== undefined ? Boolean(req.body.isAvailable) : existing.isAvailable,
      featured: req.body?.featured !== undefined ? Boolean(req.body.featured) : existing.featured,
      isNew: req.body?.isNew !== undefined ? Boolean(req.body.isNew) : existing.isNew,
      recommended: req.body?.recommended !== undefined ? Boolean(req.body.recommended) : existing.recommended,
      updatedAt: new Date().toISOString(),
    };

    db.products[idx] = updated;
    // Sync only dummy/sample orders with updated product price; real orders keep purchase-time prices
    syncSampleOrderPrices(db);
    saveDatabase();
    res.json({ product: updated, message: 'Data produk berhasil diperbarui.' });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const exists = db.products.some((p) => p.id === req.params.id);
    if (!exists) {
      res.status(404).json({ message: 'Produk tidak ditemukan.' });
      return;
    }
    db.products = db.products.filter((p) => p.id !== req.params.id);
    saveDatabase();
    res.json({ message: 'Produk berhasil dihapus dari katalog.' });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = String(req.body?.dataUrl || '');
    const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp));base64,(.+)$/);
    if (!match) {
      res.status(400).json({ message: 'Format gambar harus PNG, JPG, atau WebP.' });
      return;
    }
    const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
    const buffer = Buffer.from(match[3], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ message: 'Ukuran foto maksimal 5 MB.' });
      return;
    }
    ensureDirs();
    const filename = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ message: 'Lokasi penyimpanan file tidak valid.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({
      url: `/api/uploads/${filename}`,
      message: 'Foto produk berhasil diunggah.',
    });
  });

  app.get('/api/admin/orders', requireAdmin, (req, res) => {
    const statusFilter = String(req.query.status || 'Semua');
    const search = String(req.query.search || '').trim().toLowerCase();

    // Only real customer orders are shown in operational Admin orders list
    let list = db.orders.filter((o) => !o.isSample);
    if (statusFilter && statusFilter !== 'Semua') {
      list = list.filter((o) => o.status === statusFilter);
    }
    if (search) {
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(search) ||
          o.customerName.toLowerCase().includes(search) ||
          o.customerEmail.toLowerCase().includes(search)
      );
    }

    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(list.map(attachItemsToOrder));
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const nextStatus = String(req.body?.status || '') as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(nextStatus)) {
      res.status(400).json({ message: 'Status pesanan tidak valid.' });
      return;
    }
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
      return;
    }

    const prevStatus = order.status;
    if (prevStatus !== nextStatus) {
      const items = db.orderItems.filter((it) => it.orderId === order.id);

      // Restore stock ONCE when cancelling an order whose stock was deducted
      if (nextStatus === 'Dibatalkan' && order.stockDeducted) {
        for (const it of items) {
          const p = db.products.find((prod) => prod.id === it.productId);
          if (p) {
            p.stock += it.quantity;
            p.updatedAt = new Date().toISOString();
          }
        }
        order.stockDeducted = false;
      }

      // Re-deduct stock ONCE when reopening a cancelled real order (aggregated per productId)
      if (prevStatus === 'Dibatalkan' && nextStatus !== 'Dibatalkan' && !order.stockDeducted && !order.isSample) {
        const requiredByProduct = new Map<string, { qty: number; name: string }>();
        for (const it of items) {
          const prev = requiredByProduct.get(it.productId);
          requiredByProduct.set(it.productId, {
            qty: (prev?.qty || 0) + it.quantity,
            name: it.productName,
          });
        }
        for (const [productId, reqInfo] of requiredByProduct.entries()) {
          const p = db.products.find((prod) => prod.id === productId);
          if (!p || p.stock < reqInfo.qty) {
            res.status(400).json({
              message: `Tidak dapat mengaktifkan kembali pesanan: stok ${reqInfo.name} tidak mencukupi.`,
            });
            return;
          }
        }
        for (const [productId, reqInfo] of requiredByProduct.entries()) {
          const p = db.products.find((prod) => prod.id === productId);
          if (p) {
            p.stock -= reqInfo.qty;
            p.updatedAt = new Date().toISOString();
          }
        }
        order.stockDeducted = true;
      }

      order.status = nextStatus;
      order.updatedAt = new Date().toISOString();
      saveDatabase();
    }

    res.json({ order: attachItemsToOrder(order), message: 'Status pesanan berhasil diperbarui.' });
  });

  app.get('/api/admin/customers', requireAdmin, (_req, res) => {
    // Only real registered customers are shown in Admin operational customer list
    const customers = db.users
      .filter((u) => u.role === 'customer' && !u.isSample)
      .map((u) => {
        const userOrders = db.orders
          .filter((o) => o.userId === u.id && !o.isSample)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .map(attachItemsToOrder);
        const totalSpent = userOrders
          .filter((o) => isRevenueEligibleStatus(o.status))
          .reduce((acc, o) => acc + o.total, 0);
        return {
          ...sanitizeUser(u),
          orderCount: userOrders.length,
          totalSpent,
          orders: userOrders,
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(customers);
  });

  app.put('/api/admin/customers/:id', requireAdmin, (req, res) => {
    const user = db.users.find((u) => u.id === req.params.id && u.role === 'customer');
    if (!user) {
      res.status(404).json({ message: 'Data pelanggan tidak ditemukan.' });
      return;
    }
    const name = String(req.body?.name ?? user.name).trim();
    const phone = String(req.body?.phone ?? user.phone).trim();
    const address = String(req.body?.address ?? user.address).trim();
    if (name.length < 2) {
      res.status(400).json({ message: 'Nama pelanggan minimal 2 karakter.' });
      return;
    }
    user.name = name.slice(0, 100);
    user.phone = phone.slice(0, 30);
    user.address = address.slice(0, 400);
    saveDatabase();
    res.json({ user: sanitizeUser(user), message: 'Data pelanggan berhasil diperbarui.' });
  });

  app.get('/api/admin/reports', requireAdmin, (req, res) => {
    const period = String(req.query.period || 'monthly');
    const startDateStr = String(req.query.startDate || '').trim();
    const endDateStr = String(req.query.endDate || '').trim();

    // Strictly calculate revenue and sales reports from real customer transactions only
    const allEligibleReal = db.orders.filter(
      (o) => !o.isSample && isRevenueEligibleStatus(o.status)
    );
    const eligibleRealOrdersCount = allEligibleReal.length;

    let list = [...allEligibleReal];

    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    if (period === 'daily') {
      const cutoff = now - 7 * dayMs;
      list = list.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
    } else if (period === 'weekly') {
      const cutoff = now - 35 * dayMs;
      list = list.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
    } else if (period === 'custom' && startDateStr && endDateStr) {
      const s = new Date(`${startDateStr}T00:00:00`).getTime();
      const e = new Date(`${endDateStr}T23:59:59`).getTime();
      if (Number.isFinite(s) && Number.isFinite(e)) {
        list = list.filter((o) => {
          const t = new Date(o.createdAt).getTime();
          return t >= s && t <= e;
        });
      }
    }

    const orderIds = new Set(list.map((o) => o.id));
    const relevantItems = db.orderItems.filter((it) => orderIds.has(it.orderId));

    const totalRevenue = list.reduce((acc, o) => acc + o.total, 0);
    const totalItemRevenue = relevantItems.reduce((acc, it) => acc + it.subtotal, 0);
    const totalSales = relevantItems.reduce((acc, it) => acc + it.quantity, 0);
    const transactionCount = list.length;

    // Best-selling products & sales by category
    const productMap = new Map<
      string,
      { productId: string; productName: string; category: string; quantity: number; revenue: number }
    >();
    const categoryMap = new Map<string, { category: string; quantity: number; revenue: number }>();

    for (const it of relevantItems) {
      const categoryName = it.category || 'Lainnya';
      const pCurr = productMap.get(it.productId) || {
        productId: it.productId,
        productName: it.productName,
        category: categoryName,
        quantity: 0,
        revenue: 0,
      };
      pCurr.quantity += it.quantity;
      pCurr.revenue += it.subtotal;
      productMap.set(it.productId, pCurr);

      const cCurr = categoryMap.get(categoryName) || {
        category: categoryName,
        quantity: 0,
        revenue: 0,
      };
      cCurr.quantity += it.quantity;
      cCurr.revenue += it.subtotal;
      categoryMap.set(categoryName, cCurr);
    }

    const bestSellingProducts = Array.from(productMap.values())
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
      .slice(0, 8);

    const catTotalBase = totalItemRevenue || 1;
    const salesByCategory = Array.from(categoryMap.values())
      .map((c) => ({
        ...c,
        share: Math.round((c.revenue / catTotalBase) * 100),
      }))
      .sort((a, b) => b.revenue - a.revenue);

    const timestamps = list.map((o) => new Date(o.createdAt).getTime());
    const spanDays =
      timestamps.length > 1
        ? (Math.max(...timestamps) - Math.min(...timestamps)) / dayMs
        : 0;
    const groupByMonth = period === 'monthly' || period === 'all' || (period === 'custom' && spanDays > 45);

    const timeMap = new Map<string, { revenue: number; orders: number; items: number }>();
    for (const o of list) {
      const dayKey = formatDayKey(o.createdAt);
      const key = groupByMonth ? dayKey.slice(0, 7) : dayKey;
      const curr = timeMap.get(key) || { revenue: 0, orders: 0, items: 0 };
      const qty = relevantItems
        .filter((it) => it.orderId === o.id)
        .reduce((a, b) => a + b.quantity, 0);
      curr.revenue += o.total;
      curr.orders += 1;
      curr.items += qty;
      timeMap.set(key, curr);
    }

    const salesOverTime = Array.from(timeMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, vals]) => ({
        dateKey: key,
        label: groupByMonth ? formatLabelMonth(key) : formatLabelDay(key),
        ...vals,
      }));

    res.json({
      totalSales,
      totalItemRevenue,
      totalRevenue,
      transactionCount,
      eligibleRealOrdersCount,
      eligibleSampleOrdersCount: 0,
      salesGrouping: groupByMonth ? 'monthly' : 'daily',
      bestSellingProducts,
      salesByCategory,
      salesOverTime,
      filteredOrders: list
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .map(attachItemsToOrder),
    });
  });

  // Mount Vite middleware in dev or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cherryque Outfit server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
