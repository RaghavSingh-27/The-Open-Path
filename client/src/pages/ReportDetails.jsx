import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, ShieldCheck, User } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/layout/PageHeader';
import { ReportStatusBadge } from '../components/common/StatusBadge';
import { VoteButtons } from '../components/reports/VoteButtons';
import { ReportTimeline } from '../components/reports/ReportTimeline';
import { Loader } from '../components/common/Loader';
import { ErrorState } from '../components/common/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useReportDetails, useVoteReport } from '../hooks/useReports';
import { formatLatLng, toLeafletLatLng } from '../utils/coordinates';
import { formatDateTime, getCategoryLabel, REPORT_STATUS_META } from '../utils/formatters';
import { resolveMediaUrl } from '../api/config';

export default function ReportDetails() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { data: report, isLoading, error, refetch } = useReportDetails(id);
  const voteMutation = useVoteReport();

  const handleVote = (type) => {
    voteMutation.mutate(
      { reportId: id, type },
      {
        onSuccess: () => {
          toast.success(
            type === 'confirm' ? 'Confirmation recorded.' : 'Dispute recorded.'
          );
          refetch();
        },
        onError: (err) => {
          toast.error(err.message || 'Could not record your vote.');
        },
      }
    );
  };

  if (isLoading) {
    return <Loader label="Loading report details..." fullHeight />;
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-3xl">
        <ErrorState
          title="Could not load report"
          message={error?.message || 'Report not found.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  const latLng = toLeafletLatLng(report.location?.coordinates);
  const statusMeta = REPORT_STATUS_META[report.status] || REPORT_STATUS_META.pending;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/reports"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-navy-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Community Reports
        </Link>
      </div>

      <PageHeader
        title={getCategoryLabel(report.category)}
        description={statusMeta.description}
        badge={<ReportStatusBadge status={report.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-navy-900">Barrier Details</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {report.description}
            </p>

            {report.photoUrl && (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <img
                  src={resolveMediaUrl(report.photoUrl)}
                  alt={`Submitted evidence for ${getCategoryLabel(report.category)}`}
                  className="max-h-96 w-full object-cover"
                />
              </div>
            )}

            <dl className="grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Location / Pathway</dt>
                  <dd className="font-semibold text-slate-900">
                    {report.pathwayName || report.placeName || 'Pinned campus location'}
                  </dd>
                  {latLng && (
                    <dd className="text-xs text-slate-500">Coords: {formatLatLng(latLng)}</dd>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Reported On</dt>
                  <dd className="font-semibold text-slate-900">
                    {formatDateTime(report.createdAt)}
                  </dd>
                  <dd className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <User className="h-3 w-3" aria-hidden="true" />
                    {report.reporter?.name || 'Community member'}
                  </dd>
                </div>
              </div>
            </dl>

            {report.adminNote && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
                  <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Administrator Note</span>
                </div>
                <p className="mt-1 text-sm text-slate-700">{report.adminNote}</p>
              </div>
            )}
          </section>

          <section
            aria-label="Community verification voting"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3"
          >
            <h2 className="text-base font-bold text-navy-900">Community Verification</h2>
            <p className="text-sm text-slate-600">
              Confirm if this barrier currently blocks access, or dispute if the path is clear.
              Backend lifecycle rules determine when a report updates the map.
            </p>

            <VoteButtons
              report={report}
              currentUserId={user?._id}
              isAuthenticated={isAuthenticated}
              onVote={handleVote}
              isVoting={voteMutation.isPending}
            />
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 h-fit">
          <ReportTimeline
            timeline={report.timeline}
            fallbackCreatedAt={report.createdAt}
            reporterName={report.reporter?.name}
          />
        </aside>
      </div>
    </div>
  );
}
