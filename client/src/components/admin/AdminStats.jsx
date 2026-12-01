import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  ShieldAlert,
} from 'lucide-react';

export function AdminStats({ summary }) {
  const cards = [
    {
      label: 'Total Reports',
      value: summary?.totalReports ?? 0,
      icon: FileText,
      tone: 'bg-navy-50 text-navy-900 border-sky-200',
    },
    {
      label: 'Pending Reports',
      value: summary?.pendingReports ?? 0,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-900 border-amber-200',
    },
    {
      label: 'Verified Reports',
      value: summary?.verifiedReports ?? 0,
      icon: ShieldAlert,
      tone: 'bg-red-50 text-red-900 border-red-200',
    },
    {
      label: 'Disputed Reports',
      value: summary?.disputedReports ?? 0,
      icon: AlertTriangle,
      tone: 'bg-orange-50 text-orange-900 border-orange-200',
    },
    {
      label: 'Resolved Reports',
      value: summary?.resolvedReports ?? 0,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    },
  ];

  return (
    <section aria-label="Report summary statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${card.tone}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-navy-900">{card.value}</p>
          </div>
        );
      })}
    </section>
  );
}
