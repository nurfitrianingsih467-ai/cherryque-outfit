import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import type { UserProfile } from '../../types';
import { api, setStoredToken } from '../../api/client';

interface AdminLoginViewProps {
  currentUser: UserProfile | null;
  onAdminAuthenticated: (user: UserProfile) => void;
  onBackToStore: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  currentUser,
  onAdminAuthenticated,
  onBackToStore,
  onNotify,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.login(email.trim(), password);
      if (res.user.role !== 'admin') {
        await api.logout(res.token).catch(() => undefined);
        onNotify('error', 'Akun ini tidak memiliki akses Admin Dashboard.');
        setSubmitting(false);
        return;
      }
      setStoredToken(res.token);
      onAdminAuthenticated(res.user);
      onNotify('success', 'Selamat datang di Admin Dashboard Cherryque Outfit.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Email atau kata sandi tidak sesuai.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F5] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#EFE3E6] p-7 sm:p-9 shadow-sm">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-12 h-12 rounded-xl bg-[#F8DDE5] flex items-center justify-center mb-3.5">
            <ShieldCheck className="w-6 h-6 text-[#B94E74]" />
          </div>
          <p className="font-display text-2xl font-semibold text-[#333333]">Cherryque Outfit</p>
          <p className="text-xs font-medium text-[#594B50] mt-1">
            Masuk ke Panel Admin / Pengelola Toko
          </p>
        </div>

        {currentUser && currentUser.role === 'customer' && (
          <div className="mb-5 p-3.5 rounded-xl bg-[#FCEEEE] border border-[#F0C8C8] text-xs text-[#8B2626] leading-relaxed">
            Saat ini Anda masuk sebagai pelanggan (<strong>{currentUser.email}</strong>). Pelanggan tidak memiliki akses ke Admin Dashboard. Silakan masuk menggunakan akun Admin.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#333333] mb-1.5">
              Email Admin
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email pengelola"
              className="w-full h-11 px-3.5 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#333333] mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-[#E4D6DB] text-sm text-[#2E272A] placeholder:text-[#7B6B71] focus:border-[#D96B91] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#594B50] hover:text-[#2E272A] rounded-md cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
          </button>
        </form>

        <button
          type="button"
          onClick={onBackToStore}
          className="mt-6 w-full inline-flex items-center justify-center gap-2 text-sm text-[#594B50] hover:text-[#2E272A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Toko Pelanggan
        </button>
      </div>
    </div>
  );
};
