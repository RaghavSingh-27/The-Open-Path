import { Clock } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

export function ReportTimeline({ timeline = [], fallbackCreatedAt, reporterName }) {
  const entries =
    Array.isArray(timeline) && timeline.length > 0
      ? timeline
      : [
          {
            action: 'Report submitted',
            actor: reporterName || 'Community Member',
            timestamp: fallbackCreatedAt,
            note: 'Logged for community confirmation and administrator review.',
          },
        ];

  return (
    <div className="space-y-3">
      <h2 className="text-base font-bold text-navy-900">Report Timeline</h2>
      <ol className="relative space-y-4 border-l-2 border-slate-200 pl-5">
        {entries.map((entry, idx) => (
          <li key={`${entry.timestamp}-${idx}`} className="relative">
            <span
              className="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-navy-800 bg-white"
              aria-hidden="true"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
            </span>
            <p className="text-sm font-semibold text-slate-900">{entry.action}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {formatDateTime(entry.timestamp)}
                {entry.actor ? ` · ${entry.actor}` : ''}
              </span>
            </p>
            {entry.note && <p className="mt-1 text-xs text-slate-600">{entry.note}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
