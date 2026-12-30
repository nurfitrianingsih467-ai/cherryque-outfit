import React, { useEffect, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { POLICY_LIST, POLICY_MAP, type PolicySlug } from '../../config/storeConfig';

interface PolicyModalProps {
  slug: PolicySlug | null;
  onClose: () => void;
  onSwitchSlug: (slug: PolicySlug) => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({ slug, onClose, onSwitchSlug }) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  useEffect(() => {
    setOpenFaqIdx(0);
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slug, onClose]);

  if (!slug) return null;
  const policy = POLICY_MAP[slug];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] bg-[#FFF9F5] rounded-2xl border border-[#EADCE0] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-white border-b border-[#EFE3E6] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#8A4A62] mb-1">Informasi Layanan Toko</p>
            <h2
              id="policy-modal-title"
              className="font-display text-2xl font-semibold text-[#2E272A]"
            >
              {policy.title}
            </h2>
            <p className="text-xs text-[#594B50] mt-1">{policy.updatedAt}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela informasi"
            className="p-2 rounded-lg text-[#594B50] hover:text-[#2E272A] hover:bg-[#F8DDE5]/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation pills inside modal */}
        <div className="px-6 py-3 bg-[#FFFDFB] border-b border-[#F2E7EA] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {POLICY_LIST.map((item) => {
            const active = item.slug === slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSwitchSlug(item.slug)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C4557B] text-white'
                    : 'bg-white border border-[#E7DCE0] text-[#4E4146] hover:border-[#C4557B] hover:text-[#A33D61]'
                }`}
              >
                {item.title === 'Pertanyaan yang Sering Diajukan (FAQ)' ? 'FAQ' : item.title}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          <p className="text-sm leading-relaxed text-[#4E4146]">{policy.subtitle}</p>

          {policy.sections && (
            <div className="space-y-5">
              {policy.sections.map((section) => (
                <div
                  key={section.heading}
                  className="bg-white rounded-xl border border-[#EFE3E6] p-5 space-y-2.5"
                >
                  <h3 className="text-sm font-semibold text-[#2E272A]">{section.heading}</h3>
                  <ul className="space-y-2 text-sm leading-relaxed text-[#4E4146] list-disc pl-5">
                    {section.body.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {policy.faqs && (
            <div className="space-y-2.5">
              {policy.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.question}
                    className="bg-white rounded-xl border border-[#EFE3E6] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-[#FFFBF9]"
                    >
                      <span className="text-sm font-semibold text-[#2E272A]">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8A4A62] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm leading-relaxed text-[#4E4146] border-t border-[#F4ECEE] pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#EFE3E6] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-[#C4557B] hover:bg-[#AE4569] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
