import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ExternalLink, Search, ShieldCheck, X } from 'lucide-react';
import { formatDate, getCategoryLabel } from '../../utils/formatters';
import { ReportStatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { EmptyState } from '../common/EmptyState';

export function ReportQueue({ reports = [], onUpdateStatus, isUpdating = false }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionModal, setActionModal] = useState(null); // { report, targetStatus }
  const [adminNote, setAdminNote] = useState('');

  const filtered = reports.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.description.toLowerCase().includes(q) ||
        (r.pathwayName || '').toLowerCase().includes(q) ||
        (r.placeName || '').toLowerCase().includes(q) ||
        getCategoryLabel(r.category).toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openActionModal = (report, targetStatus) => {
    setAdminNote(report.adminNote || '');
    setActionModal({ report, targetStatus });
  };

  const confirmAction = async () => {
    if (!actionModal) return;
    await onUpdateStatus({
      reportId: actionModal.report._id,
      status: actionModal.targetStatus,
      adminNote: adminNote.trim(),
    });
    setActionModal(null);
    setAdminNote('');
  };

  return (
    <section aria-label="Report management queue" className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="admin-report-search" className="sr-only">
            Search reports
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="admin-report-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by pathway, category, or description..."
            className="block w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-navy-700"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="admin-status-filter" className="text-xs font-semibold text-slate-600">
            Status:
          </label>
          <select
            id="admin-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            <option value="all">All ({reports.length})</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="disputed">Disputed</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No reports in queue"
          description="No community barrier reports match your current filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Barrier &amp; Location</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Votes</th>
                <th className="px-4 py-3.5">Reported</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((report) => (
                <tr key={report._id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3.5 max-w-sm">
                    <p className="font-semibold text-navy-900">
                      {getCategoryLabel(report.category)}
                    </p>
                    <p className="text-xs font-medium text-teal-700">
                      {report.pathwayName || report.placeName || 'Pinned campus location'}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                      {report.description}
                    </p>
                    {report.adminNote && (
                      <p className="mt-1 text-[11px] italic text-slate-500">
                        Note: {report.adminNote}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <ReportStatusBadge status={report.status} showShort />
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-700">
                    <span className="font-semibold text-emerald-700">
                      +{report.confirmCount ?? 0}
                    </span>{' '}
                    /{' '}
                    <span className="font-semibold text-red-700">
                      -{report.disputeCount ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-600">
                    {formatDate(report.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                      <Link
                        to={`/reports/${report._id}`}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        View
                      </Link>
                      {report.status !== 'verified' && report.status !== 'resolved' && (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={ShieldCheck}
                          onClick={() => openActionModal(report, 'verified')}
                        >
                          Verify
                        </Button>
                      )}
                      {report.status !== 'resolved' && (
                        <Button
                          size="sm"
                          variant="teal"
                          leftIcon={Check}
                          onClick={() => openActionModal(report, 'resolved')}
                        >
                          Resolve
                        </Button>
                      )}
                      {report.status !== 'rejected' && report.status !== 'resolved' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={X}
                          onClick={() => openActionModal(report, 'rejected')}
                          className="text-red-700 hover:bg-red-50"
                        >
                          Reject
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={`Confirm Report ${actionModal?.targetStatus?.toUpperCase() || ''}`}
      >
        {actionModal && (
          <div className="space-y-4">
            <p className="text-sm text-slate-700">
              Update <strong>{getCategoryLabel(actionModal.report.category)}</strong> at{' '}
              <strong>
                {actionModal.report.pathwayName || actionModal.report.placeName || 'pinned location'}
              </strong>{' '}
              to <strong className="capitalize">{actionModal.targetStatus}</strong>.
            </p>

            <div className="space-y-1.5">
              <label htmlFor="admin-action-note" className="block text-sm font-medium text-slate-800">
                Administrator Note
              </label>
              <textarea
                id="admin-action-note"
                rows={3}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Document maintenance status, verification details, or reason for rejection..."
                className="block w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-700"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setActionModal(null)}>
                Cancel
              </Button>
              <Button
                variant={actionModal.targetStatus === 'rejected' ? 'danger' : 'primary'}
                isLoading={isUpdating}
                onClick={confirmAction}
              >
                Save Decision
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
