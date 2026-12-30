import React, { useCallback, useEffect, useState } from 'react';
import {
  ClipboardList,
  Grid,
  Home,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import type {
  CartItem,
  Category,
  Order,
  Product,
  ShippingMethod,
  UserProfile,
} from './types';
import { api, getStoredToken, setStoredToken } from './api/client';
import { POLICY_LIST, STORE_CONFIG, type PolicySlug } from './config/storeConfig';
import {
  findProductBySlug,
  getDisplayImageForColor,
  getProductSlug,
} from './utils/productHelpers';
import { ToastContainer, type ToastMessage } from './components/Toast';
import { CustomerHome } from './components/customer/CustomerHome';
import { CustomerCatalog } from './components/customer/CustomerCatalog';
import { ProductDetail } from './components/customer/ProductDetail';
import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutView } from './components/customer/CheckoutView';
import { OrdersHistoryView } from './components/customer/OrdersHistoryView';
import { TrackOrderView } from './components/customer/TrackOrderView';
import { AccountView } from './components/customer/AccountView';
import { PolicyModal } from './components/customer/PolicyModal';
import { AdminLoginView } from './components/admin/AdminLoginView';
import { AdminLayout } from './components/admin/AdminLayout';

type CustomerPage = 'home' | 'catalog' | 'product' | 'checkout' | 'track' | 'orders' | 'account';
type AppMode = 'store' | 'admin';

interface ParsedRoute {
  mode: AppMode;
  page: CustomerPage;
  productSlug: string | null;
  policySlug: PolicySlug | null;
}

const POLICY_SLUGS = new Set<string>(POLICY_LIST.map((p) => p.slug));
const CART_STORAGE_KEY = 'cherryque_cart_items';

function parseHashRoute(rawHash: string): ParsedRoute {
  const clean = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!clean || clean === 'beranda' || clean === 'home') {
    return { mode: 'store', page: 'home', productSlug: null, policySlug: null };
  }
  if (clean === 'admin' || clean.startsWith('admin/')) {
    return { mode: 'admin', page: 'home', productSlug: null, policySlug: null };
  }
  if (clean === 'katalog' || clean === 'catalog') {
    return { mode: 'store', page: 'catalog', productSlug: null, policySlug: null };
  }
  if (clean.startsWith('produk/')) {
    const slug = clean.slice('produk/'.length).trim();
    return {
      mode: 'store',
      page: slug ? 'product' : 'catalog',
      productSlug: slug || null,
      policySlug: null,
    };
  }
  if (clean === 'checkout') {
    return { mode: 'store', page: 'checkout', productSlug: null, policySlug: null };
  }
  if (clean === 'lacak' || clean === 'track') {
    return { mode: 'store', page: 'track', productSlug: null, policySlug: null };
  }
  if (clean === 'riwayat' || clean === 'orders') {
    return { mode: 'store', page: 'orders', productSlug: null, policySlug: null };
  }
  if (clean === 'akun' || clean === 'account' || clean === 'login') {
    return { mode: 'store', page: 'account', productSlug: null, policySlug: null };
  }
  if (POLICY_SLUGS.has(clean)) {
    return {
      mode: 'store',
      page: 'home',
      productSlug: null,
      policySlug: clean as PolicySlug,
    };
  }
  return { mode: 'store', page: 'home', productSlug: null, policySlug: null };
}

function pageToHash(page: CustomerPage, product?: Product | null): string {
  switch (page) {
    case 'catalog':
      return '#katalog';
    case 'product':
      return product ? `#produk/${getProductSlug(product)}` : '#katalog';
    case 'checkout':
      return '#checkout';
    case 'track':
      return '#lacak';
    case 'orders':
      return '#riwayat';
    case 'account':
      return '#akun';
    case 'home':
    default:
      return '#beranda';
  }
}

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const initialRoute = parseHashRoute(window.location.hash);

  const [mode, setMode] = useState<AppMode>(initialRoute.mode);
  const [page, setPage] = useState<CustomerPage>(initialRoute.page);
  const [pendingProductSlug, setPendingProductSlug] = useState<string | null>(
    initialRoute.productSlug
  );
  const [activePolicy, setActivePolicy] = useState<PolicySlug | null>(initialRoute.policySlug);

  const [categories, setCategories] = useState<(Category & { productCount: number })[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingStore, setLoadingStore] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [catalogCategory, setCatalogCategory] = useState('Semua');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('SiCepat');

  const [user, setUser] = useState<UserProfile | null>(null);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [trackPrefill, setTrackPrefill] = useState<{ orderNumber: string; email: string }>({
    orderNumber: '',
    email: '',
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  const refreshStoreData = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingStore(true);
      try {
        const [cats, prods] = await Promise.all([api.getCategories(), api.getProducts()]);
        setCategories(cats);
        setProducts(prods);

        // Keep selected product synced with latest DB state
        setSelectedProduct((prev) => (prev ? prods.find((p) => p.id === prev.id) || null : null));

        // Sync cart prices, stock, and color-specific variant thumbnails
        setCart((prevCart) => {
          const remainingStockByProduct = new Map<string, number>();
          let adjusted = false;
          const nextCart: CartItem[] = [];

          for (const item of prevCart) {
            const live = prods.find((p) => p.id === item.productId);
            if (!live || live.stock <= 0) {
              adjusted = true;
              continue;
            }
            const matchedColor = live.colors.find((c) => c.name === item.color);
            if (!live.sizes.includes(item.size) || !matchedColor) {
              adjusted = true;
              continue;
            }

            const remaining = remainingStockByProduct.has(live.id)
              ? remainingStockByProduct.get(live.id)!
              : live.stock;
            const clampedQty = Math.min(item.quantity, remaining);
            if (clampedQty <= 0) {
              adjusted = true;
              continue;
            }
            if (clampedQty !== item.quantity) {
              adjusted = true;
            }
            remainingStockByProduct.set(live.id, remaining - clampedQty);

            nextCart.push({
              ...item,
              productName: live.name,
              category: live.category,
              price: live.price,
              imageUrl: getDisplayImageForColor(live, matchedColor.name),
              artworkKey: live.artworkKey,
              colorHex: matchedColor.hex,
              maxStock: live.stock,
              quantity: clampedQty,
            });
          }

          if (adjusted) {
            queueMicrotask(() => {
              notify(
                'info',
                'Sebagian item di keranjang disesuaikan dengan stok atau varian terbaru.'
              );
            });
          }
          return nextCart;
        });
      } catch {
        if (!silent) notify('error', 'Gagal memuat katalog produk dari server.');
      } finally {
        if (!silent) setLoadingStore(false);
      }
    },
    [notify]
  );

  const refreshMyOrders = useCallback(async () => {
    if (!getStoredToken()) {
      setMyOrders([]);
      return;
    }
    setLoadingOrders(true);
    try {
      const list = await api.getMyOrders();
      setMyOrders(list);
    } catch {
      setMyOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // Resolve deep-linked product slug once catalog is loaded
  useEffect(() => {
    if (!pendingProductSlug || products.length === 0) return;
    const match = findProductBySlug(products, pendingProductSlug);
    if (match) {
      setSelectedProduct(match);
      setPage('product');
    } else {
      setSelectedProduct(null);
      setPage('product');
    }
    setPendingProductSlug(null);
  }, [pendingProductSlug, products]);

  // Full SPA hash routing (supports Back/Forward, bookmarks, and shared links)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      if (parsed.policySlug) {
        setActivePolicy(parsed.policySlug);
        setMode('store');
        return;
      }
      setActivePolicy(null);
      setMode(parsed.mode);
      if (parsed.mode === 'store') {
        setPage(parsed.page);
        if (parsed.page === 'product' && parsed.productSlug) {
          const match = findProductBySlug(products, parsed.productSlug);
          if (match) {
            setSelectedProduct(match);
            setPendingProductSlug(null);
          } else {
            setPendingProductSlug(parsed.productSlug);
          }
        }
        if (parsed.page === 'orders' && getStoredToken()) {
          refreshMyOrders();
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [products, refreshMyOrders]);

  // Boot: restore session + load catalog
  useEffect(() => {
    refreshStoreData();
    if (getStoredToken()) {
      api
        .me()
        .then((res) => {
          setUser(res.user);
          return refreshMyOrders();
        })
        .catch(() => {
          setStoredToken(null);
          setUser(null);
        });
    }
  }, [refreshStoreData, refreshMyOrders]);

  // Keep customer prices & stock synced when returning to this tab
  useEffect(() => {
    const onFocus = () => {
      if (mode === 'store') {
        refreshStoreData(true);
        if (getStoredToken()) refreshMyOrders();
      }
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [mode, refreshStoreData, refreshMyOrders]);

  // Reset scroll position immediately to top whenever page, mode, or selected product changes
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [mode, page, selectedProduct?.id]);

  const navigateCustomer = (nextPage: CustomerPage, productOverride?: Product | null) => {
    setMode('store');
    setActivePolicy(null);
    const targetProduct = productOverride !== undefined ? productOverride : selectedProduct;
    if (nextPage === 'product' && productOverride !== undefined) {
      setSelectedProduct(productOverride);
    }
    const targetHash = pageToHash(nextPage, targetProduct);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setPage(nextPage);
    if (
      nextPage === 'home' ||
      nextPage === 'catalog' ||
      nextPage === 'product' ||
      nextPage === 'checkout'
    ) {
      refreshStoreData(true);
    }
    if (nextPage === 'orders' && user) {
      refreshMyOrders();
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const openPolicy = (slug: PolicySlug) => {
    setActivePolicy(slug);
    const targetHash = `#${slug}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  const closePolicy = () => {
    setActivePolicy(null);
    const restoreHash = pageToHash(page, selectedProduct);
    if (POLICY_SLUGS.has(window.location.hash.replace(/^#\/?/, ''))) {
      window.history.replaceState(null, '', restoreHash);
    }
  };

  const backToStore = () => {
    window.history.replaceState(null, '', '#beranda');
    setMode('store');
    setPage('home');
    setActivePolicy(null);
    refreshStoreData();
    if (user) refreshMyOrders();
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    navigateCustomer('product', product);
  };

  const handleSelectCategory = (categoryName: string) => {
    setCatalogCategory(categoryName);
    navigateCustomer('catalog');
  };

  const handleAddToCart = (
    product: Product,
    size: string,
    colorName: string,
    colorHex: string,
    qty: number
  ): boolean => {
    if (product.stock <= 0) {
      notify('error', 'Stok produk sedang habis.');
      return false;
    }
    const key = `${product.id}__${size}__${colorName}`;
    const existingQtyForProduct = cart
      .filter((c) => c.productId === product.id)
      .reduce((acc, c) => acc + c.quantity, 0);

    if (existingQtyForProduct + qty > product.stock) {
      notify('error', `Stok produk tidak mencukupi (tersisa ${product.stock}).`);
      return false;
    }

    const variantImg = getDisplayImageForColor(product, colorName);

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          productName: product.name,
          category: product.category,
          price: product.price,
          imageUrl: variantImg,
          artworkKey: product.artworkKey,
          colorHex,
          quantity: next[idx].quantity + qty,
          maxStock: product.stock,
        };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          category: product.category,
          price: product.price,
          imageUrl: variantImg,
          artworkKey: product.artworkKey,
          size,
          color: colorName,
          colorHex,
          quantity: qty,
          maxStock: product.stock,
        },
      ];
    });
    notify('success', `${product.name} (${colorName}) ditambahkan ke keranjang.`);
    return true;
  };

  const handleBuyNow = (
    product: Product,
    size: string,
    colorName: string,
    colorHex: string,
    qty: number
  ) => {
    const added = handleAddToCart(product, size, colorName, colorHex, qty);
    if (added) {
      navigateCustomer('checkout');
    }
  };

  const handleUpdateCartQty = (key: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((it) => it.key !== key));
      return;
    }
    setCart((prev) => {
      const target = prev.find((it) => it.key === key);
      if (!target) return prev;
      const otherQty = prev
        .filter((it) => it.productId === target.productId && it.key !== key)
        .reduce((acc, it) => acc + it.quantity, 0);
      if (otherQty + nextQty > target.maxStock) {
        notify('error', 'Stok produk tidak mencukupi.');
        return prev;
      }
      return prev.map((it) => (it.key === key ? { ...it, quantity: nextQty } : it));
    });
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((it) => it.key !== key));
    notify('info', 'Produk dihapus dari keranjang.');
  };

  const handleOrderCreated = () => {
    setCart([]);
    refreshStoreData();
    if (user) refreshMyOrders();
  };

  const handleAuthChange = (nextUser: UserProfile | null) => {
    setUser(nextUser);
    if (nextUser) {
      refreshMyOrders();
    } else {
      setMyOrders([]);
    }
  };

  const totalCartCount = cart.reduce((acc, it) => acc + it.quantity, 0);

  // Separate Admin Dashboard Mode (accessible directly via /#admin)
  if (mode === 'admin') {
    if (!user || user.role !== 'admin') {
      return (
        <>
          <AdminLoginView
            currentUser={user}
            onAdminAuthenticated={(adminUser) => {
              setUser(adminUser);
            }}
            onBackToStore={backToStore}
            onNotify={notify}
          />
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      );
    }

    return (
      <>
        <AdminLayout
          user={user}
          categories={categories}
          onBackToStore={backToStore}
          onLogout={() => {
            setUser(null);
            setMyOrders([]);
            backToStore();
            notify('info', 'Anda telah keluar dari Panel Admin.');
          }}
          onStoreDataMutated={() => {
            refreshStoreData();
            refreshMyOrders();
          }}
          onNotify={notify}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const relatedProducts = selectedProduct
    ? products
        .filter((p) => p.category === selectedProduct.category && p.id !== selectedProduct.id)
        .slice(0, 4)
    : [];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, target: CustomerPage) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateCustomer(target);
  };

  const navItems: { id: CustomerPage; label: string; href: string }[] = [
    { id: 'home', label: 'Beranda', href: '#beranda' },
    { id: 'catalog', label: 'Katalog Produk', href: '#katalog' },
    { id: 'track', label: 'Lacak Pesanan', href: '#lacak' },
    { id: 'orders', label: 'Riwayat Pesanan', href: '#riwayat' },
  ];

  const socialIcon = (id: string) => {
    if (id === 'instagram') return <Instagram className="w-4 h-4" />;
    if (id === 'tiktok') return <Music2 className="w-4 h-4" />;
    return <MessageCircle className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F5] text-[#2E272A]">
      {/* Public Customer Header — Focused purely on shopping (no Admin links) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#EFE3E6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-6">
          {/* Left: Brand Wordmark */}
          <a
            href="#beranda"
            onClick={(e) => handleNavClick(e, 'home')}
            className="font-display text-lg sm:text-xl lg:text-[22px] font-semibold tracking-tight text-[#2E272A] hover:text-[#A33D61] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {STORE_CONFIG.brandName}
          </a>

          {/* Center: Primary Customer Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center justify-center gap-6 lg:gap-8 text-[13px] lg:text-sm font-medium text-[#4E4146]"
          >
            {navItems.map((item) => {
              const isActive =
                page === item.id || (item.id === 'catalog' && page === 'product');
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#C4557B] text-[#2E272A] font-semibold'
                      : 'border-transparent text-[#4E4146] hover:text-[#2E272A]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Customer Shopping Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Cari produk"
              className="w-9 h-9 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center text-[#4E4146] hover:bg-[#FDEFF3] hover:text-[#A33D61] transition-colors cursor-pointer"
            >
              {searchOpen ? (
                <X className="w-[18px] h-[18px] lg:w-5 lg:h-5" />
              ) : (
                <Search className="w-[18px] h-[18px] lg:w-5 lg:h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Keranjang belanja"
              className="relative w-9 h-9 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center text-[#4E4146] hover:bg-[#FDEFF3] hover:text-[#A33D61] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px] lg:w-5 lg:h-5" />
              {totalCartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C4557B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {totalCartCount}
                </span>
              )}
            </button>

            <a
              href="#akun"
              aria-label="Akun Saya"
              aria-current={page === 'account' ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, 'account')}
              className={`h-9 lg:h-10 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer ${
                page === 'account'
                  ? 'bg-[#FDEFF3] text-[#A33D61] font-semibold'
                  : 'text-[#4E4146] hover:bg-[#FDEFF3] hover:text-[#A33D61]'
              }`}
            >
              <User className="w-[18px] h-[18px] lg:w-5 lg:h-5 shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap max-w-[96px] truncate">
                {user ? user.name.split(' ')[0] : 'Masuk'}
              </span>
            </a>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#F4ECEE] bg-white px-4 sm:px-6 py-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchOpen(false);
                setCatalogCategory('Semua');
                navigateCustomer('catalog');
              }}
              className="max-w-2xl mx-auto flex gap-2"
            >
              <input
                type="text"
                autoFocus
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Cari blouse, kemeja, cardigan, dress, rok, celana..."
                className="flex-1 h-10 px-4 rounded-lg bg-[#FFF9F5] border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 px-5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Cari
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1 pb-16 md:pb-0">
        {page === 'home' && (
          <CustomerHome
            categories={categories}
            products={products}
            loading={loadingStore}
            onShopNow={() => {
              setCatalogCategory('Semua');
              navigateCustomer('catalog');
            }}
            onSelectCategory={handleSelectCategory}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {page === 'catalog' && (
          <CustomerCatalog
            categories={categories}
            products={products}
            loading={loadingStore}
            initialCategory={catalogCategory}
            initialSearch={catalogSearch}
            onSelectProduct={handleSelectProduct}
            onCategoryChange={setCatalogCategory}
            onSearchChange={setCatalogSearch}
          />
        )}

        {page === 'product' && selectedProduct && (
          <ProductDetail
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={relatedProducts}
            onBack={() => navigateCustomer('catalog')}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {page === 'product' && !selectedProduct && loadingStore && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 aspect-[3/4] rounded-2xl bg-[#F4E9EC] animate-pulse" />
              <div className="lg:col-span-6 space-y-4 p-6">
                <div className="h-5 w-1/3 rounded bg-[#F4E9EC] animate-pulse" />
                <div className="h-9 w-3/4 rounded bg-[#F4E9EC] animate-pulse" />
                <div className="h-7 w-1/4 rounded bg-[#F4E9EC] animate-pulse" />
                <div className="h-24 w-full rounded bg-[#F4E9EC] animate-pulse" />
              </div>
            </div>
          </section>
        )}

        {page === 'product' && !selectedProduct && !loadingStore && !pendingProductSlug && (
          <section className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center animate-soft-reveal">
            <div className="bg-white rounded-2xl border border-[#EFE3E6] p-8">
              <h1 className="font-display text-2xl font-semibold text-[#2E272A] mb-2">
                Produk Tidak Tersedia
              </h1>
              <p className="text-sm text-[#594B50] mb-6">
                Produk ini mungkin sudah dihapus atau tautan yang dibuka tidak sesuai dengan katalog Cherryque Outfit.
              </p>
              <a
                href="#katalog"
                onClick={(e) => handleNavClick(e, 'catalog')}
                className="inline-block px-6 py-3 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold cursor-pointer"
              >
                Kembali ke Katalog Produk
              </a>
            </div>
          </section>
        )}

        {page === 'checkout' && (
          <CheckoutView
            items={cart}
            user={user}
            shippingMethod={shippingMethod}
            onShippingMethodChange={setShippingMethod}
            onBack={() => navigateCustomer('catalog')}
            onRequireLogin={() => navigateCustomer('account')}
            onOrderCreated={handleOrderCreated}
            onNotify={notify}
            onViewOrders={() => navigateCustomer('orders')}
            onTrackOrder={(orderNumber, email) => {
              setTrackPrefill({ orderNumber, email });
              navigateCustomer('track');
            }}
            onContinueShopping={() => navigateCustomer('catalog')}
          />
        )}

        {page === 'track' && (
          <TrackOrderView
            initialOrderNumber={trackPrefill.orderNumber}
            initialEmail={trackPrefill.email}
            onBrowse={() => navigateCustomer('catalog')}
          />
        )}

        {page === 'orders' && (
          <OrdersHistoryView
            user={user}
            orders={myOrders}
            loading={loadingOrders}
            onRequireLogin={() => navigateCustomer('account')}
            onTrackGuest={() => {
              setTrackPrefill({ orderNumber: '', email: '' });
              navigateCustomer('track');
            }}
            onBrowse={() => navigateCustomer('catalog')}
            onNotify={notify}
          />
        )}

        {page === 'account' && (
          <AccountView
            user={user}
            orders={myOrders}
            onAuthChange={handleAuthChange}
            onNotify={notify}
            onViewOrders={() => navigateCustomer('orders')}
          />
        )}
      </main>

      {/* Complete Indonesian Editorial Footer */}
      <footer className="bg-white border-t border-[#EFE3E6] mt-10 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand & Socials */}
          <div className="lg:col-span-4 space-y-3.5">
            <a
              href="#beranda"
              onClick={(e) => handleNavClick(e, 'home')}
              className="font-display text-2xl font-semibold text-[#2E272A] hover:text-[#A33D61] transition-colors inline-block"
            >
              {STORE_CONFIG.brandName}
            </a>
            <p className="text-sm text-[#4E4146] max-w-sm leading-relaxed">
              {STORE_CONFIG.tagline}
            </p>
            <div className="pt-1 flex items-center gap-2.5">
              {STORE_CONFIG.socials.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${soc.label} ${STORE_CONFIG.brandName}`}
                  title={`${soc.label}: ${soc.handle}`}
                  className="w-9 h-9 rounded-lg border border-[#E7DCE0] bg-[#FFF9F5] hover:border-[#C4557B] hover:bg-[#FDEFF3] text-[#4E4146] hover:text-[#A33D61] flex items-center justify-center transition-colors"
                >
                  {socialIcon(soc.id)}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2E272A] mb-3.5">
              Navigasi
            </p>
            <ul className="space-y-2.5 text-sm text-[#4E4146]">
              <li>
                <a
                  href="#beranda"
                  onClick={(e) => handleNavClick(e, 'home')}
                  className="hover:text-[#A33D61] transition-colors"
                >
                  Beranda
                </a>
              </li>
              <li>
                <a
                  href="#katalog"
                  onClick={(e) => handleNavClick(e, 'catalog')}
                  className="hover:text-[#A33D61] transition-colors"
                >
                  Katalog Produk
                </a>
              </li>
              <li>
                <a
                  href="#lacak"
                  onClick={(e) => handleNavClick(e, 'track')}
                  className="hover:text-[#A33D61] transition-colors"
                >
                  Lacak Pesanan
                </a>
              </li>
              <li>
                <a
                  href="#riwayat"
                  onClick={(e) => handleNavClick(e, 'orders')}
                  className="hover:text-[#A33D61] transition-colors"
                >
                  Riwayat Pesanan
                </a>
              </li>
              <li>
                <a
                  href="#akun"
                  onClick={(e) => handleNavClick(e, 'account')}
                  className="hover:text-[#A33D61] transition-colors"
                >
                  Akun Saya
                </a>
              </li>
            </ul>
          </div>

          {/* Help & Policies */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2E272A] mb-3.5">
              Bantuan & Kebijakan
            </p>
            <ul className="space-y-2.5 text-sm text-[#4E4146]">
              {POLICY_LIST.map((pol) => (
                <li key={pol.slug}>
                  <a
                    href={`#${pol.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      openPolicy(pol.slug);
                    }}
                    className="hover:text-[#A33D61] transition-colors"
                  >
                    {pol.slug === 'faq' ? 'FAQ (Tanya Jawab)' : pol.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Store Contact */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2E272A] mb-3.5">
              Kontak Toko
            </p>
            <ul className="space-y-2.5 text-sm text-[#4E4146]">
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#A33D61] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${STORE_CONFIG.email}`}
                  className="hover:text-[#A33D61] underline decoration-[#E2C2CD] underline-offset-4 transition-colors break-all"
                >
                  {STORE_CONFIG.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#A33D61] shrink-0 mt-0.5" />
                <a
                  href={STORE_CONFIG.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#A33D61] underline decoration-[#E2C2CD] underline-offset-4 transition-colors"
                >
                  WhatsApp: {STORE_CONFIG.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#A33D61] shrink-0 mt-0.5" />
                <span className="leading-snug">{STORE_CONFIG.address}</span>
              </li>
              <li className="text-xs text-[#594B50] pl-6">{STORE_CONFIG.hours}</li>
            </ul>
          </div>
        </div>

        {/* Supported Payment Methods */}
        <div className="border-t border-[#F2E7EA] bg-[#FFFBF9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#4E4146] mr-1">
                Metode Pembayaran:
              </span>
              {STORE_CONFIG.paymentBadges.map((badge) => (
                <span
                  key={badge.id}
                  className="px-2.5 py-1 rounded-md bg-white border border-[#E7DCE0] text-xs font-medium text-[#2E272A]"
                >
                  {badge.label}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#594B50] shrink-0">
              <span>© 2026 {STORE_CONFIG.brandName}. Hak cipta dilindungi.</span>
              <span aria-hidden="true" className="text-[#D4C3C9]">·</span>
              <a
                href="#admin"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  setActivePolicy(null);
                  window.location.hash = 'admin';
                  setMode('admin');
                  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
                }}
                className="text-[#6E5F65] hover:text-[#A33D61] underline-offset-4 hover:underline transition-colors"
              >
                Pengelola
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white border-t border-[#EFE3E6] grid grid-cols-4"
      >
        {[
          { id: 'home' as CustomerPage, label: 'Beranda', href: '#beranda', icon: Home },
          { id: 'catalog' as CustomerPage, label: 'Katalog', href: '#katalog', icon: Grid },
          { id: 'orders' as CustomerPage, label: 'Riwayat', href: '#riwayat', icon: ClipboardList },
          { id: 'account' as CustomerPage, label: 'Akun', href: '#akun', icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const active = page === item.id || (item.id === 'catalog' && page === 'product');
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active ? 'text-[#A33D61] font-semibold' : 'text-[#594B50]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        shippingMethod={shippingMethod}
        onShippingMethodChange={setShippingMethod}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setCartOpen(false);
          navigateCustomer('checkout');
        }}
        onBrowse={() => navigateCustomer('catalog')}
      />

      {/* Info & Store Policy Modal */}
      <PolicyModal
        slug={activePolicy}
        onClose={closePolicy}
        onSwitchSlug={openPolicy}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
