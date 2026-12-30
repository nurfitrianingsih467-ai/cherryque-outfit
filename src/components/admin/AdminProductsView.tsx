import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import type { Category, ColorOption, Product } from '../../types';
import { formatRupiah } from '../../utils/format';
import { api } from '../../api/client';
import { ProductVisual } from '../ProductVisual';
import { ARTWORK_OPTIONS } from '../GarmentArtwork';

interface AdminProductsViewProps {
  products: Product[];
  categories: (Category & { productCount: number })[];
  onRefresh: () => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

interface ProductFormState {
  id?: string;
  name: string;
  category: string;
  price: string;
  stock: string;
  description: string;
  imageUrl: string;
  artworkKey: string;
  sizesInput: string;
  colors: ColorOption[];
  isAvailable: boolean;
  featured: boolean;
  isNew: boolean;
  recommended: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  category: 'Blouse',
  price: '79000',
  stock: '15',
  description: '',
  imageUrl: '',
  artworkKey: 'basic_korean_blouse',
  sizesInput: 'S, M, L, XL',
  colors: [
    { name: 'Krem Lembut', hex: '#F3E8DC' },
    { name: 'Baby Pink', hex: '#F4C6D5' },
  ],
  isAvailable: true,
  featured: false,
  isNew: true,
  recommended: false,
};

export const AdminProductsView: React.FC<AdminProductsViewProps> = ({
  products,
  categories,
  onRefresh,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#F4C6D5');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'Semua' && p.category !== categoryFilter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.stock),
      description: p.description,
      imageUrl: p.imageUrl,
      artworkKey: p.artworkKey,
      sizesInput: p.sizes.join(', '),
      colors: p.colors.length > 0 ? p.colors : [{ name: 'Standar', hex: '#F4C6D5' }],
      isAvailable: p.isAvailable,
      featured: p.featured,
      isNew: p.isNew,
      recommended: p.recommended,
    });
    setModalOpen(true);
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      onNotify('error', 'Format foto harus PNG, JPG, atau WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('error', 'Ukuran foto maksimal 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await api.adminUploadImage(dataUrl);
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
      onNotify('success', 'Foto produk berhasil diunggah.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  };

  const addColor = () => {
    const nm = newColorName.trim();
    if (!nm) return;
    setForm((prev) => ({ ...prev, colors: [...prev.colors, { name: nm, hex: newColorHex }] }));
    setNewColorName('');
  };

  const removeColor = (idx: number) => {
    setForm((prev) => ({ ...prev, colors: prev.colors.filter((_, i) => i !== idx) }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const sizes = form.sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (sizes.length === 0) {
      onNotify('error', 'Minimal satu ukuran harus diisi.');
      return;
    }
    if (form.colors.length === 0) {
      onNotify('error', 'Minimal satu pilihan warna harus tersedia.');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      artworkKey: form.artworkKey,
      sizes,
      colors: form.colors,
      isAvailable: form.isAvailable,
      featured: form.featured,
      isNew: form.isNew,
      recommended: form.recommended,
    };

    try {
      if (form.id) {
        await api.adminUpdateProduct(form.id, payload);
        onNotify('success', 'Data produk berhasil diperbarui.');
      } else {
        await api.adminCreateProduct(payload);
        onNotify('success', 'Produk baru berhasil ditambahkan.');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.adminDeleteProduct(deleteTarget.id);
      onNotify('success', `${deleteTarget.name} berhasil dihapus.`);
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menghapus produk.');
    }
  };

  return (
    <div className="space-y-5 animate-soft-reveal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#6E5F65] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-white border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 rounded-lg bg-white border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
          >
            <option value="Semua">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="h-10 px-4 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#EFE3E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FFFBF9] text-xs font-semibold text-[#6E5F65] border-b border-[#EFE3E6]">
              <tr>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-right">Harga</th>
                <th className="px-4 py-3 text-right">Stok</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5ECEF]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[#6E5F65]">
                    Tidak ada produk yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FFF9FB] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-11 h-14 rounded-md overflow-hidden bg-[#FAF6F2] shrink-0 border border-[#EFE3E6]">
                          <ProductVisual
                            imageUrl={p.imageUrl}
                            artworkKey={p.artworkKey}
                            name={p.name}
                            primaryColor={p.colors[0]?.hex}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#333333] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#6E5F65] truncate">
                            {p.sizes.join(', ')} · {p.colors.length} warna ·{' '}
                            <span className={p.imageUrl ? 'text-[#1F6E4A] font-medium' : 'text-[#9A5B13]'}>
                              {p.imageUrl ? 'Foto Studio' : 'Belum Upload Foto'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#4F4347] whitespace-nowrap">{p.category}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#333333] tabular-nums whitespace-nowrap">
                      {formatRupiah(p.price)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                      <span className={p.stock === 0 ? 'text-[#9B2C2C] font-semibold' : 'text-[#333333]'}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${
                          p.isAvailable
                            ? 'bg-[#EAF6F0] text-[#1F6E4A]'
                            : 'bg-[#F4F4F4] text-[#666666]'
                        }`}
                      >
                        {p.isAvailable ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-2 rounded-lg text-[#574A4F] hover:bg-[#FDEFF3] hover:text-[#B94E74] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          aria-label={`Hapus ${p.name}`}
                          className="p-2 rounded-lg text-[#574A4F] hover:bg-[#FCEEEE] hover:text-[#9B2C2C] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#333333]/40" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#EFE3E6] shadow-2xl">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-[#EFE3E6] flex items-center justify-between z-10">
              <h2 className="font-display text-xl font-semibold text-[#333333]">
                {form.id ? 'Edit Produk' : 'Tambah Produk'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6E5F65] hover:bg-[#F8DDE5]/50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Soft Ribbon Blouse"
                    className="w-full h-10 px-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#E4D6DB] text-sm tabular-nums focus:border-[#D96B91] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#333333] mb-1">Stok</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-[#E4D6DB] text-sm tabular-nums focus:border-[#D96B91] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">Deskripsi Produk</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Tuliskan deskripsi bahan, potongan, dan rekomendasi gaya dalam Bahasa Indonesia."
                  className="w-full p-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none resize-none"
                />
              </div>

              {/* Photo Upload + Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-xl bg-[#FFFBF9] border border-[#EFE3E6]">
                <div className="sm:col-span-3 aspect-[4/5] rounded-lg overflow-hidden bg-white border border-[#EFE3E6]">
                  <ProductVisual
                    imageUrl={form.imageUrl}
                    artworkKey={form.artworkKey}
                    name={form.name || 'Pratinjau Produk'}
                    primaryColor={form.colors[0]?.hex}
                    className={form.imageUrl ? 'object-contain bg-[#FAF7F5]' : ''}
                  />
                </div>
                <div className="sm:col-span-9 space-y-2.5">
                  <p className="text-xs font-semibold text-[#333333]">Foto Produk</p>
                  <div className="flex flex-wrap gap-2">
                    <label className="h-9 px-3.5 rounded-lg bg-[#FDEFF3] hover:bg-[#F8DDE5] text-[#B94E74] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? 'Mengunggah...' : 'Unggah Foto (PNG/JPG/WebP)'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleUploadFile}
                        className="hidden"
                      />
                    </label>
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: '' })}
                        className="h-9 px-3 rounded-lg border border-[#E4D6DB] text-xs text-[#6E5F65] hover:text-[#333333] cursor-pointer"
                      >
                        Hapus Foto Unggahan
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6E5F65] mb-1">
                      Atau pilih template visual studio (digunakan jika belum mengunggah foto):
                    </label>
                    <select
                      value={form.artworkKey}
                      onChange={(e) => setForm({ ...form, artworkKey: e.target.value })}
                      className="w-full h-9 px-2.5 rounded-lg border border-[#E4D6DB] bg-white text-xs focus:border-[#D96B91] focus:outline-none"
                    >
                      {ARTWORK_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#333333] mb-1">
                  Pilihan Ukuran (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  required
                  value={form.sizesInput}
                  onChange={(e) => setForm({ ...form, sizesInput: e.target.value })}
                  placeholder="S, M, L, XL atau All Size"
                  className="w-full h-10 px-3 rounded-lg border border-[#E4D6DB] text-sm focus:border-[#D96B91] focus:outline-none"
                />
              </div>

              {/* Colors */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#333333]">Pilihan Warna</label>
                <div className="flex flex-wrap gap-2">
                  {form.colors.map((c, idx) => (
                    <span
                      key={`${c.name}-${idx}`}
                      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#FFFBF9] border border-[#E4D6DB] text-xs"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                      <button
                        type="button"
                        onClick={() => removeColor(idx)}
                        className="text-[#8B7B81] hover:text-[#9B2C2C] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Nama warna (mis. Dusty Rose)"
                    className="flex-1 h-9 px-3 rounded-lg border border-[#E4D6DB] text-xs focus:border-[#D96B91] focus:outline-none"
                  />
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-10 h-9 rounded-lg border border-[#E4D6DB] cursor-pointer p-0.5"
                  />
                  <button
                    type="button"
                    onClick={addColor}
                    className="h-9 px-3 rounded-lg border border-[#C4557B] text-[#B94E74] text-xs font-semibold hover:bg-[#FDEFF3] cursor-pointer"
                  >
                    Tambah Warna
                  </button>
                </div>
              </div>

              {/* Status Checkboxes */}
              <div className="flex flex-wrap gap-5 pt-2 text-xs text-[#333333]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    className="accent-[#C4557B]"
                  />
                  Tampilkan di Katalog (Aktif)
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-[#C4557B]"
                  />
                  Produk Pilihan
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNew}
                    onChange={(e) => setForm({ ...form, isNew: e.target.checked })}
                    className="accent-[#C4557B]"
                  />
                  Produk Terbaru
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.recommended}
                    onChange={(e) => setForm({ ...form, recommended: e.target.checked })}
                    className="accent-[#C4557B]"
                  />
                  Rekomendasi
                </label>
              </div>

              <div className="pt-4 border-t border-[#EFE3E6] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-[#E4D6DB] text-sm font-medium text-[#574A4F] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#333333]/40" onClick={() => setDeleteTarget(null)} />
          <div className="relative z-10 w-full max-w-sm bg-white rounded-2xl border border-[#EFE3E6] p-6 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-[#333333]">Hapus Produk</h3>
            <p className="text-sm text-[#6E5F65] mt-2">
              Yakin ingin menghapus <strong>{deleteTarget.name}</strong> dari katalog? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 px-4 rounded-lg border border-[#E4D6DB] text-sm text-[#574A4F] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="h-9 px-4 rounded-lg bg-[#B83B3B] hover:bg-[#9B2C2C] text-white text-sm font-semibold cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
