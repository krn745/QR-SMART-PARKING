import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useSmartPark } from '@/hooks/useSmartPark';
import { cn } from '@/lib/utils';

export function ToastContainer() {
  const { toasts, dismissToast } = useSmartPark();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 w-[calc(100%-2rem)] max-w-sm pointer-events-none">
      {toasts.map((t) => {
        const Icon =
          t.variant === 'success'
            ? CheckCircle2
            : t.variant === 'error'
              ? XCircle
              : t.variant === 'warning'
                ? AlertTriangle
                : Info;
        const accent =
          t.variant === 'success'
            ? 'border-l-emerald-500 text-emerald-600'
            : t.variant === 'error'
              ? 'border-l-red-500 text-red-600'
              : t.variant === 'warning'
                ? 'border-l-amber-500 text-amber-600'
                : 'border-l-[#2563EB] text-[#2563EB]';

        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 border-l-4 bg-white p-3.5 shadow-lg',
              accent
            )}
          >
            <Icon className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#142D4E]">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
