import React, { useMemo, useState } from 'react';
import { Eye, Pencil, Search, X } from 'lucide-react';
import type { CustomerSummary } from '../../types';
import { formatRupiah, formatTanggalID, formatTanggalSingkat, getStatusStyle } from '../../utils/format';
import { api } from '../../api/client';

interface AdminCustomersViewProps {
  customers: CustomerSummary[];
  onRefresh: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AdminCustomersView: React.FC<AdminCustomersViewProps> = ({
  customers,
  onRefresh,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [detailCustomer, setDetailCustomer] = useState<CustomerSummary | null>(null);
  const [editTarget, setEditTarget] = useState<CustomerSummary | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const openEdit = (c: CustomerSummary) => {
    setEditTarget(c);
    setEditName(c.name);
    setEditPhone(c.phone || '');
    setEditAddress(c.address || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    try {
      await api.adminUpdateCustomer(editTarget.id, {
        name: editName.trim(),
        phone: editPhone.trim(),
        address: editAddress.trim(),
      });
      onNotify('success', 'Data pelanggan berhasil diperbarui.');
      setEditTarget(null);
      onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memperbarui data pelanggan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 animate-soft-reveal">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative w-full max-w-sm">
          <Search className="w-4 h-4 text-[#6E5F65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau nomor telepon..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-white border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
          />
        </div>
        <p className="text-xs text-[#6E5F65] tabular-nums">
          Total {filtered.length} pelanggan terdaftar
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#EFE3E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FFFBF9] text-xs font-semibold text-[#6E5F65] border-b border-[#EFE3E6]">
              <tr>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Telepon</th>
                <th className="px-4 py-3">Alamat</th>
                <th className="px-4 py-3">Terdaftar</th>
                <th className="px-4 py-3 text-right">Pesanan</th>
                <th className="px-4 py-3 text-right">Total Belanja</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5ECEF]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#6E5F65]">
                    Belum ada data pelanggan.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FFF9FB] transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold text-[#333333]">{c.name}</p>
                      <p className="text-xs text-[#6E5F65]">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4F4347] whitespace-nowrap">
                      {c.phone || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4F4347] max-w-[220px] truncate">
                      {c.address || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6E5F65] whitespace-nowrap">
                      {formatTanggalSingkat(c.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#333333] tabular-nums">
                      {c.orderCount}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#B94E74] tabular-nums whitespace-nowrap">
                      {formatRupiah(c.totalSpent)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailCustomer(c)}
                          aria-label={`Riwayat ${c.name}`}
                          className="p-2 rounded-lg text-[#574A4F] hover:bg-[#FDEFF3] hover:text-[#B94E74] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          aria-label={`Edit ${c.name}`}
                          className="p-2 rounded-lg text-[#574A4F] hover:bg-[#FDEFF3] hover:text-[#B94E74] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Transaction History Modal */}
      {detailCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#333333]/40" onClick={() => setDetailCustomer(null)} />
          <div className="relative z-10 w-full max-w-xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl border border-[#EFE3E6] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EFE3E6]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#333333]">
                  {detailCustomer.name}
                </h2>
                <p className="text-xs text-[#6E5F65] mt-0.5">
                  {detailCustomer.email} · Terdaftar {formatTanggalID(detailCustomer.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailCustomer(null)}
                className="p-1.5 rounded-lg text-[#6E5F65] hover:bg-[#F8DDE5]/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 text-xs text-[#4F4347] space-y-1 border-b border-[#F4ECEE]">
              <p><strong>Telepon:</strong> {detailCustomer.phone || 'Belum diisi'}</p>
              <p><strong>Alamat:</strong> {detailCustomer.address || 'Belum diisi'}</p>
            </div>

            <div className="mt-4 mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-[#6E5F65]">
                Riwayat Transaksi ({detailCustomer.orders.length})
              </h3>
              <span className="text-[11px] text-[#7F6F75] tabular-nums">
                Total Belanja (Diproses – Selesai):{' '}
                <strong className="text-[#B94E74]">{formatRupiah(detailCustomer.totalSpent)}</strong>
              </span>
            </div>
            {detailCustomer.orders.length === 0 ? (
              <p className="text-sm text-[#6E5F65] py-6 text-center">
                Pelanggan ini belum memiliki transaksi.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {detailCustomer.orders.map((ord) => (
                  <li
                    key={ord.id}
                    className="p-3.5 rounded-xl bg-[#FFFBF9] border border-[#EFE3E6] flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#333333] tabular-nums">
                        {ord.orderNumber}
                      </p>
                      <p className="text-xs text-[#6E5F65]">
                        {formatTanggalSingkat(ord.createdAt)} · {ord.paymentMethod} · {ord.shippingMethod}
                      </p>
                      <p className="text-[11px] text-[#7F6F75] tabular-nums mt-0.5">
                        Subtotal {formatRupiah(ord.subtotal)} + Ongkir {formatRupiah(ord.shippingCost)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-[#B94E74] tabular-nums">
                        {formatRupiah(ord.total)}
                      </p>
                      <span
                        className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${getStatusStyle(
                          ord.status
                        )}`}
                      >
                        {ord.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Edit Customer Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#333333]/40" onClick={() => setEditTarget(null)} />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#EFE3E6] p-6 shadow-2xl space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#333333]">Edit Data Pelanggan</h2>
            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1">Nama</label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1">Nomor Telepon</label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#333333] mb-1">Alamat</label>
              <textarea
                rows={3}
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="h-9 px-4 rounded-lg border border-[#E4D6DB] text-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-9 px-5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
