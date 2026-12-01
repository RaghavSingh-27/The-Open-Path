import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...', fullHeight = false, className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-slate-600 ${
        fullHeight ? 'min-h-[320px]' : 'py-10'
      } ${className}`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-navy-700" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
