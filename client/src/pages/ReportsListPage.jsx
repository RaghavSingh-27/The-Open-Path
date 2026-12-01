import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, FileWarning } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { ReportFilters } from '../components/reports/ReportFilters';
import { ReportCard } from '../components/reports/ReportCard';
import { Loader } from '../components/common/Loader';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useReports } from '../hooks/useReports';

export default function ReportsListPage() {
  const { isAuthenticated } = useAuth();
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    search: '',
    mine: false,
  });

  const { data: reports = [], isLoading, error, refetch } = useReports(filters);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Community Barrier Reports"
        description="Browse reported accessibility barriers across campus, review status updates, and confirm or dispute active issues."
        actions={
          <Link
            to="/report"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 shadow-xs"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            New Barrier Report
          </Link>
        }
      />

      <ReportFilters
        filters={filters}
        onChange={setFilters}
        isAuthenticated={isAuthenticated}
      />

      {isLoading ? (
        <Loader label="Loading community reports..." fullHeight />
      ) : error ? (
        <ErrorState
          title="Could not load reports"
          message={error.message || 'Unable to connect to the server. Please try again.'}
          onRetry={refetch}
        />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FileWarning}
          title="No barrier reports match these filters"
          description="Try clearing your search filters or submit a new accessibility barrier report."
          action={
            <Link
              to="/report"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              Report a Barrier
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {reports.map((report) => (
            <ReportCard key={report._id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
}
