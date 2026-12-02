import { Link } from 'react-router-dom';
import { Calendar, MapPin, ThumbsDown, ThumbsUp } from 'lucide-react';
import { formatDate, getCategoryLabel } from '../../utils/formatters';
import { resolveMediaUrl } from '../../api/config';
import { ReportStatusBadge } from '../common/StatusBadge';

export function ReportCard({ report }) {
  const locationLabel =
    report.pathwayName || report.placeName || 'Campus location pinned';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ReportStatusBadge status={report.status} />
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDate(report.createdAt)}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-navy-900">
          <Link to={`/reports/${report._id}`} className="hover:underline">
            {getCategoryLabel(report.category)}
          </Link>
        </h3>

        <p className="mt-1.5 line-clamp-3 text-sm text-slate-600 leading-relaxed">
          {report.description}
        </p>

        {report.photoUrl && (
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
            <img
              src={resolveMediaUrl(report.photoUrl)}
              alt={`Barrier report: ${getCategoryLabel(report.category)}`}
              className="h-36 w-full object-cover"
            />
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-700" aria-hidden="true" />
          <span className="truncate">{locationLabel}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{report.confirmCount ?? 0}</span>
              <span className="sr-only">confirmations</span>
            </span>
            <span className="inline-flex items-center gap-1 text-red-700">
              <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{report.disputeCount ?? 0}</span>
              <span className="sr-only">disputes</span>
            </span>
          </div>

          <Link
            to={`/reports/${report._id}`}
            className="inline-flex min-h-[38px] items-center rounded-lg px-2.5 text-xs font-semibold text-navy-800 hover:bg-navy-50"
          >
            Inspect &amp; Vote &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
