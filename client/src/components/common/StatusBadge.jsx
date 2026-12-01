import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import { PATHWAY_STATUS_META, REPORT_STATUS_META } from '../../utils/formatters';

const ICONS = {
  Clock,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Wrench,
};

export function ReportStatusBadge({ status, showShort = false }) {
  const meta = REPORT_STATUS_META[status] || REPORT_STATUS_META.pending;
  const Icon = ICONS[meta.iconName] || Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{showShort ? meta.shortLabel : meta.label}</span>
    </span>
  );
}

export function PathwayStatusBadge({ status }) {
  const meta = PATHWAY_STATUS_META[status] || PATHWAY_STATUS_META.open;
  const Icon =
    status === 'blocked'
      ? ShieldAlert
      : status === 'under_repair'
        ? Wrench
        : CheckCircle2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
