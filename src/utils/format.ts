export function formatRupiah(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return 'Rp ' + safe.toLocaleString('id-ID');
}

export function formatTanggalID(iso: string, withTime = false): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  if (withTime) {
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTanggalSingkat(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getStatusStyle(status: string): string {
  switch (status) {
    case 'Menunggu Pembayaran':
      return 'text-[#9A5B13] bg-[#FEF4E6]';
    case 'Diproses':
      return 'text-[#9E3F62] bg-[#FDEEF3]';
    case 'Dikemas':
      return 'text-[#5A4B8A] bg-[#F2EFFB]';
    case 'Dikirim':
      return 'text-[#1F6482] bg-[#EBF5FA]';
    case 'Selesai':
      return 'text-[#1F6E4A] bg-[#EAF6F0]';
    case 'Dibatalkan':
      return 'text-[#9B2C2C] bg-[#FCEEEE]';
    default:
      return 'text-[#555555] bg-[#F4F4F4]';
  }
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
