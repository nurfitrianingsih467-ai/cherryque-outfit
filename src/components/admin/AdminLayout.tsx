import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Store,
  Users,
  X,
} from 'lucide-react';
import type {
  Category,
  CustomerSummary,
  DashboardSummary,
  Order,
  Product,
  UserProfile,
} from '../../types';
import { api, setStoredToken } from '../../api/client';
import { AdminDashboardHome } from './AdminDashboardHome';
import { AdminProductsView } from './AdminProductsView';
import { AdminOrdersView } from './AdminOrdersView';
import { AdminCustomersView } from './AdminCustomersView';
import { AdminReportsView } from './AdminReportsView';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'customers' | 'reports';

interface AdminLayoutProps {
  user: UserProfile;
  categories: (Category & { productCount: number })[];
  onBackToStore: () => void;
  onLogout: () => void;
  onStoreDataMutated: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Kelola Produk', icon: Package },
  { id: 'orders', label: 'Kelola Pesanan', icon: ClipboardList },
  { id: 'customers', label: 'Data Pelanggan', icon: Users },
  { id: 'reports', label: 'Laporan Penjualan', icon: BarChart3 },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  user,
  categories,
  onBackToStore,
  onLogout,
  onStoreDataMutated,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [d, p, o, c] = await Promise.all([
        api.adminDashboard(),
        api.adminProducts(),
        api.adminOrders(),
        api.adminCustomers(),
      ]);
      setDashboard(d);
      setProducts(p);
      setOrders(o);
      setCustomers(c);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat data Admin.');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen]);

  const notifications = useMemo(() => {
    const items: {
      id: string;
      kind: 'order' | 'stock';
      title: string;
      subtitle: string;
      targetTab: AdminTab;
      urgent: boolean;
    }[] = [];

    const attentionOrders = orders
      .filter((o) => o.status === 'Menunggu Pembayaran' || o.status === 'Diproses')
      .slice(0, 5);
    for (const ord of attentionOrders) {
      items.push({
        id: `ord-${ord.id}`,
        kind: 'order',
        title: `${ord.orderNumber} — ${ord.status}`,
        subtitle: `Pelanggan: ${ord.customerName} (${ord.paymentMethod})`,
        targetTab: 'orders',
        urgent: ord.status === 'Menunggu Pembayaran',
      });
    }

    const lowStockProducts = products
      .filter((p) => p.stock <= 10)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5);
    for (const prod of lowStockProducts) {
      items.push({
        id: `stk-${prod.id}`,
        kind: 'stock',
        title: prod.stock <= 0 ? `Stok habis: ${prod.name}` : `Stok menipis: ${prod.name}`,
        subtitle:
          prod.stock <= 0
            ? `Kategori ${prod.category} — segera tambah stok`
            : `Tersisa ${prod.stock} buah · ${prod.category}`,
        targetTab: 'products',
        urgent: prod.stock <= 0,
      });
    }

    return items;
  }, [orders, products]);

  const handleDataMutated = () => {
    loadAll();
    onStoreDataMutated();
  };

  const handleLogoutClick = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore error
    }
    setStoredToken(null);
    onLogout();
  };

  const activeTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard';

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-6 py-6 border-b border-[#F2E7EA]">
        <p className="font-display text-[22px] font-semibold tracking-tight text-[#2E272A] whitespace-nowrap">
          Cherryque Outfit
        </p>
        <p className="text-[11px] font-medium text-[#8A6D77] mt-1">Panel Pengelola Toko</p>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FBEBF0] text-[#9A3558] font-semibold'
                  : 'text-[#574A4F] font-medium hover:bg-[#FDF5F7] hover:text-[#9A3558]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#F0E2E6] space-y-1">
        <button
          type="button"
          onClick={onBackToStore}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#4F4347] hover:bg-[#FDEFF3] hover:text-[#B94E74] cursor-pointer"
        >
          <Store className="w-4 h-4 shrink-0" />
          <span>Lihat Toko</span>
        </button>
        <button
          type="button"
          onClick={handleLogoutClick}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#8B2626] hover:bg-[#FCEEEE] cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF9F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-white border-r border-[#EFE3E6] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#333333]/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu"
              className="absolute right-3 top-4 p-1.5 rounded-lg text-[#6E5F65]"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#EFE3E6] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 rounded-lg text-[#333333] hover:bg-[#FDEFF3]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="hidden sm:inline text-xs text-[#8A6D77] whitespace-nowrap">
                Admin /
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#2E272A] truncate">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notification Bell Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifikasi pengelola"
                aria-expanded={notifOpen}
                className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#4E4146] hover:bg-[#FDEFF3] hover:text-[#9A3558] transition-colors cursor-pointer"
              >
                <Bell className="w-[18px] h-[18px]" />
                {!loading && notifications.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C4557B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="Daftar notifikasi"
                  className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-[#EADCE0] shadow-xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 bg-[#FFFBF9] border-b border-[#F2E7EA] flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#2E272A]">Notifikasi</p>
                    <span className="text-xs text-[#594B50] tabular-nums">
                      {notifications.length} pemberitahuan
                    </span>
                  </div>

                  {loading ? (
                    <div className="p-5 space-y-2.5">
                      <div className="h-10 rounded-lg bg-[#F4E9EC] animate-pulse" />
                      <div className="h-10 rounded-lg bg-[#F4E9EC] animate-pulse" />
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="px-5 py-8 text-center">
                      <CheckCircle2 className="w-7 h-7 text-[#1F6E4A] mx-auto mb-2" />
                      <p className="text-sm font-semibold text-[#2E272A]">Semua aman</p>
                      <p className="text-xs text-[#594B50] mt-0.5">
                        Tidak ada pesanan tertunda atau stok menipis saat ini.
                      </p>
                    </div>
                  ) : (
                    <ul className="max-h-80 overflow-y-auto divide-y divide-[#F4ECEE]">
                      {notifications.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab(item.targetTab);
                              setNotifOpen(false);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-[#FFF9F5] transition-colors flex items-start gap-3 cursor-pointer"
                          >
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                item.kind === 'stock'
                                  ? item.urgent
                                    ? 'bg-[#FCEEEE] text-[#8B2626]'
                                    : 'bg-[#FFF5E6] text-[#9A5B13]'
                                  : 'bg-[#FDEFF3] text-[#9A3558]'
                              }`}
                            >
                              {item.kind === 'stock' ? (
                                <AlertTriangle className="w-4 h-4" />
                              ) : (
                                <ClipboardList className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#2E272A] leading-snug">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-[#594B50] mt-0.5 truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="text-right hidden sm:block pl-1 border-l border-[#EFE3E6]">
              <p className="text-xs font-semibold text-[#2E272A]">{user.name}</p>
              <p className="text-[11px] text-[#594B50]">{user.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#F8DDE5] text-[#9A3558] font-semibold text-sm flex items-center justify-center">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <AdminDashboardHome
              data={dashboard}
              loading={loading}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}
          {activeTab === 'products' && (
            <AdminProductsView
              products={products}
              categories={categories}
              onRefresh={handleDataMutated}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'orders' && (
            <AdminOrdersView
              orders={orders}
              onRefresh={handleDataMutated}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'customers' && (
            <AdminCustomersView
              customers={customers}
              onRefresh={handleDataMutated}
              onNotify={onNotify}
            />
          )}
          {activeTab === 'reports' && <AdminReportsView onNotify={onNotify} />}
        </main>
      </div>
    </div>
  );
};
