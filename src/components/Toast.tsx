import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm animate-soft-reveal ${
            t.type === 'error'
              ? 'bg-[#FFF5F5] border-[#F2C6C6] text-[#8B2626]'
              : t.type === 'success'
              ? 'bg-white border-[#F4C6D5] text-[#333333]'
              : 'bg-white border-[#E5DDD9] text-[#333333]'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#B83B3B]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#C4557B]" />
          )}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button
            onClick={() => onDismiss(t.id)}
            aria-label="Tutup notifikasi"
            className="text-[#6E5F65] hover:text-[#333333] p-0.5 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
