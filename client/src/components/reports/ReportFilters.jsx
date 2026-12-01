import { Search } from 'lucide-react';
import { REPORT_CATEGORIES } from '../../utils/formatters';

export function ReportFilters({
  filters,
  onChange,
  isAuthenticated = false,
}) {
  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative">
        <label htmlFor="reports-search" className="sr-only">
          Search reports
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="reports-search"
          type="search"
          value={filters.search || ''}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search descriptions or paths..."
          className="block w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700"
        />
      </div>

      <div>
        <label htmlFor="reports-status-filter" className="sr-only">
          Filter by status
        </label>
        <select
          id="reports-status-filter"
          value={filters.status || 'all'}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="block w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-navy-700"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending Review</option>
          <option value="verified">Verified Barrier</option>
          <option value="disputed">Disputed</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div>
        <label htmlFor="reports-category-filter" className="sr-only">
          Filter by category
        </label>
        <select
          id="reports-category-filter"
          value={filters.category || 'all'}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
          className="block w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-navy-700"
        >
          <option value="all">All categories</option>
          {REPORT_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      <label
        className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border px-3.5 text-sm font-medium ${
          isAuthenticated
            ? 'cursor-pointer border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
            : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
        }`}
      >
        <input
          type="checkbox"
          disabled={!isAuthenticated}
          checked={Boolean(filters.mine)}
          onChange={(e) => onChange({ ...filters, mine: e.target.checked })}
          className="h-4 w-4 rounded border-slate-300 accent-navy-900"
        />
        <span>Only my reports</span>
      </label>
    </div>
  );
}
