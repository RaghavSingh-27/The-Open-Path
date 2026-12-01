import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, Flame } from 'lucide-react';
import { PathwayStatusBadge } from '../common/StatusBadge';

const STATUS_COLORS = {
  pending: '#d97706',
  verified: '#dc2626',
  disputed: '#ea580c',
  resolved: '#16a34a',
  rejected: '#64748b',
};

export function AnalyticsCharts({ stats }) {
  const categoryData = stats?.categoryBreakdown || [];
  const statusData = stats?.statusDistribution || [];
  const hotspots = stats?.hotspots || [];
  const avgHours = stats?.summary?.averageResolutionHours ?? 0;

  return (
    <section aria-label="Accessibility analytics" className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category breakdown chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-base font-bold text-navy-900">Report Category Breakdown</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution of reported barrier types across campus
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 16, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" name="Reports" fill="#0f2342" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status distribution chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-base font-bold text-navy-900">Report Status Distribution</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Current lifecycle breakdown from backend aggregation
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  label={({ label, count }) => (count > 0 ? `${label}: ${count}` : '')}
                >
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] || '#1e457d'}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Hotspots & Average Resolution Time */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-red-600" aria-hidden="true" />
            <h3 className="text-base font-bold text-navy-900">Accessibility Barrier Hotspots</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Pathways and locations ranked by barrier report frequency
          </p>

          {hotspots.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No hotspot data available yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {hotspots.map((spot) => (
                <li
                  key={spot.name}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{spot.name}</p>
                    <p className="text-xs text-slate-500">
                      {spot.reportCount} total report(s) · {spot.activeVerifiedCount} active
                      verified
                    </p>
                  </div>
                  <PathwayStatusBadge status={spot.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-navy-900">
              <Clock className="h-5 w-5 text-teal-700" aria-hidden="true" />
              <h3 className="text-base font-bold">Average Resolution Time</h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Mean time between report submission and administrator resolution
            </p>
          </div>

          <div className="my-6">
            <p className="text-4xl font-extrabold text-navy-900">
              {avgHours > 0 ? `${avgHours} hrs` : 'N/A'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {avgHours > 0
                ? `Approx. ${(avgHours / 24).toFixed(1)} days across resolved reports`
                : 'No resolved reports recorded yet'}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            Pathways: <strong>{stats?.summary?.openPathways ?? 0}</strong> open ·{' '}
            <strong>{stats?.summary?.blockedPathways ?? 0}</strong> blocked ·{' '}
            <strong>{stats?.summary?.underRepairPathways ?? 0}</strong> under repair
          </div>
        </div>
      </div>
    </section>
  );
}
