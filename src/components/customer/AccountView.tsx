import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, LogOut, User } from 'lucide-react';
import type { Order, UserProfile } from '../../types';
import { api, setStoredToken } from '../../api/client';
import { formatTanggalID } from '../../utils/format';

interface AccountViewProps {
  user: UserProfile | null;
  orders: Order[];
  onAuthChange: (user: UserProfile | null) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onViewOrders: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  orders,
  onAuthChange,
  onNotify,
  onViewOrders,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Profile edit state
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editAddress, setEditAddress] = useState(user?.address || '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditPhone(user.phone || '');
      setEditAddress(user.address || '');
    }
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.login(email.trim(), password);
      setStoredToken(res.token);
      onAuthChange(res.user);
      setPassword('');
      onNotify('success', 'Berhasil masuk ke akun Cherryque Outfit.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Email atau kata sandi tidak sesuai.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        address: address.trim(),
      });
      setStoredToken(res.token);
      onAuthChange(res.user);
      setPassword('');
      onNotify('success', 'Akun pelanggan berhasil didaftarkan.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mendaftarkan akun.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({
        name: editName.trim(),
        phone: editPhone.trim(),
        address: editAddress.trim(),
      });
      onAuthChange(res.user);
      onNotify('success', 'Data berhasil diperbarui.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network error on logout
    }
    setStoredToken(null);
    onAuthChange(null);
    onNotify('info', 'Anda telah keluar dari akun.');
  };

  if (!user) {
    return (
      <section className="max-w-md mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-soft-reveal">
        <div className="bg-white rounded-2xl border border-[#EFE3E6] p-6 sm:p-8">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#333333] text-center">
            Akun Saya
          </h1>
          <p className="text-sm text-[#594B50] text-center mt-1 mb-6">
            Masuk atau daftar sebagai pelanggan Cherryque Outfit.
          </p>

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F7F1F3] rounded-lg mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`h-9 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#2E272A] shadow-sm' : 'text-[#594B50]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`h-9 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#2E272A] shadow-sm' : 'text-[#594B50]'
              }`}
            >
              Daftar
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1.5">Kata Sandi</label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#594B50] hover:text-[#2E272A] rounded-md cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Memproses...' : 'Masuk'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">Kata Sandi</label>
                <div className="relative">
                  <input
                    type={showRegisterPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegisterPassword((prev) => !prev)}
                    aria-label={showRegisterPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#594B50] hover:text-[#2E272A] rounded-md cursor-pointer"
                  >
                    {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">Nomor Telepon</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">Alamat Lengkap</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Alamat pengiriman utama"
                  className="w-full p-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Mendaftarkan...' : 'Daftar'}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10 animate-soft-reveal">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#F8DDE5] flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-[#B94E74]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#333333]">{user.name}</h1>
            <p className="text-xs text-[#594B50]">
              {user.email} · Bergabung {formatTanggalID(user.createdAt)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E4D6DB] bg-white hover:bg-[#FCEEEE] hover:border-[#E7B5B5] text-sm font-medium text-[#333333] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="md:col-span-7 bg-white rounded-2xl border border-[#EFE3E6] p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#333333]">Edit Profil</h2>

          <div>
            <label className="block text-xs font-semibold text-[#333333] mb-1.5">Nama Lengkap</label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#333333] mb-1.5">Email</label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full h-11 px-3.5 rounded-lg border border-[#EFE3E6] bg-[#F8F5F6] text-sm text-[#6E5F65]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#333333] mb-1.5">Nomor Telepon</label>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#333333] mb-1.5">Alamat Lengkap</label>
            <textarea
              rows={3}
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              placeholder="Alamat pengiriman lengkap"
              className="w-full p-3.5 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-2.5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>

        <div className="md:col-span-5 bg-white rounded-2xl border border-[#EFE3E6] p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#333333]">Ringkasan Akun</h2>
          <div className="flex items-center justify-between py-3 border-y border-[#F2E7EA] text-sm">
            <span className="text-[#594B50]">Total Pesanan</span>
            <span className="font-semibold text-[#2E272A] tabular-nums">{orders.length}</span>
          </div>
          <div className="flex items-center justify-between pb-3 border-b border-[#F2E7EA] text-sm">
            <span className="text-[#594B50]">Peran Akun</span>
            <span className="font-medium text-[#2E272A]">
              {user.role === 'admin' ? 'Pengelola Toko' : 'Pelanggan'}
            </span>
          </div>
          <button
            type="button"
            onClick={onViewOrders}
            className="w-full h-11 rounded-lg border border-[#C4557B] text-[#B94E74] hover:bg-[#FDEFF3] text-sm font-semibold transition-colors cursor-pointer"
          >
            Lihat Riwayat Pesanan
          </button>
        </div>
      </div>
    </section>
  );
};
