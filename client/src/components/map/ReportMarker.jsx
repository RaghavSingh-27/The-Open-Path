import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Marker, Popup } from 'react-leaflet';
import { toLeafletLatLng } from '../../utils/coordinates';
import { formatDate, getCategoryLabel } from '../../utils/formatters';
import { ReportStatusBadge } from '../common/StatusBadge';

function createReportIcon(status) {
  const colorMap = {
    verified: '#dc2626',
    pending: '#d97706',
    disputed: '#ea580c',
    resolved: '#16a34a',
    rejected: '#64748b',
  };
  const symbolMap = {
    verified: '!',
    pending: '?',
    disputed: '~',
    resolved: '✓',
    rejected: '×',
  };
  const bg = colorMap[status] || '#d97706';
  const symbol = symbolMap[status] || '!';

  return L.divIcon({
    className: 'pathable-report-marker',
    html: `<div style="width:26px;height:26px;border-radius:8px;background:${bg};border:2px solid #ffffff;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;box-shadow:0 2px 8px rgba(15,23,42,0.35);">${symbol}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

export function ReportMarker({ report }) {
  const position = toLeafletLatLng(report?.location?.coordinates);
  if (!position) return null;

  return (
    <Marker
      position={position}
      icon={createReportIcon(report.status)}
      title={`${getCategoryLabel(report.category)} (${report.status})`}
    >
      <Popup minWidth={230} maxWidth={280}>
        <div className="space-y-2 text-slate-800">
          <div className="flex flex-col gap-1">
            <ReportStatusBadge status={report.status} />
            <h3 className="mt-1 text-sm font-bold text-navy-900">
              {getCategoryLabel(report.category)}
            </h3>
          </div>
          <p className="text-xs text-slate-600 line-clamp-3">{report.description}</p>
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>
              Confirm: {report.confirmCount ?? 0} · Dispute: {report.disputeCount ?? 0}
            </span>
            <span>{formatDate(report.createdAt)}</span>
          </div>
          <Link
            to={`/reports/${report._id}`}
            className="inline-block text-xs font-semibold text-navy-800 hover:underline"
          >
            View report &amp; vote &rarr;
          </Link>
        </div>
      </Popup>
    </Marker>
  );
}
