'use client';

import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export interface ConfirmDialogConfig {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void | Promise<void>;
}

interface AdminConfirmModalProps {
  config: ConfirmDialogConfig | null;
  busy?: boolean;
  onClose: () => void;
}

export default function AdminConfirmModal({ config, busy = false, onClose }: AdminConfirmModalProps) {
  if (!config) return null;

  const isDanger = config.tone === 'danger';

  return (
    <div
      className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-sm z-[10000] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
    >
      <div className="bg-white w-full max-w-md rounded-sm shadow-2xl border border-[#000731]/15 p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[#000731]/10 pb-3">
          <div className="flex items-center gap-2.5">
            {isDanger ? (
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#B8976C] flex-shrink-0" />
            )}
            <h3 id="admin-confirm-title" className="font-serif text-lg font-bold text-[#000731]">
              {config.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="text-[#8E909A] hover:text-[#000731] disabled:opacity-40"
            aria-label="Close confirmation dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#5A5D6B] leading-relaxed">{config.message}</p>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#000731]/10">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731] border border-[#000731]/15 rounded-sm transition-colors disabled:opacity-50"
          >
            {config.cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              await config.onConfirm();
            }}
            className={`px-5 py-2 text-xs uppercase font-bold tracking-wider rounded-sm text-white transition-colors disabled:opacity-50 ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#000731] hover:bg-[#B8976C]'
            }`}
          >
            {busy ? 'Processing...' : config.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
