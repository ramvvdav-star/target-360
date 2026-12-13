import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import type { ActivityLogItem } from '../../types/institute.ts';

export interface OverviewPayload {
  kpis: {
    totalEnquiries: number;
    newEnquiries: number;
    pendingFollowups: number;
    totalStudents: number;
    activeCourses: number;
    activeBatches: number;
    totalFaculty: number;
    publishedNotices: number;
  };
  statusBreakdown: { name: string; value: number }[];
  courseBreakdown: { course: string; count: number }[];
  visitorTrend: { date: string; views: number }[];
  recentLogs: ActivityLogItem[];
  integrationReadiness: {
    supabaseConfigured: boolean;
    rfidConfigured: boolean;
    ntaPulseConfigured: boolean;
    mapsConfigured: boolean;
    databaseEngine: string;
  };
}

export function AdminOverviewTab({ overview }: { overview: OverviewPayload | null }) {
  if (!overview) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-slate-200 animate-pulse" />
        ))}
      </div>
    );
  }

  const kpiCards = [
    { label: 'Total Enquiries', value: overview.kpis.totalEnquiries },
    { label: 'New Enquiries', value: overview.kpis.newEnquiries },
    { label: 'Pending Follow-ups', value: overview.kpis.pendingFollowups },
    { label: 'Registered Students', value: overview.kpis.totalStudents },
    { label: 'Active Courses', value: overview.kpis.activeCourses },
    { label: 'Active Batches', value: overview.kpis.activeBatches },
    { label: 'Published Faculty', value: overview.kpis.totalFaculty },
    { label: 'Published Notices', value: overview.kpis.publishedNotices },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k) => (
          <div key={k.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-1 tabular-nums">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-950">Website Page Views (14-Day Trend)</h3>
          <div className="h-64">
            {overview.visitorTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No page view data recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview.visitorTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="views" stroke="#1D4ED8" fill="#DBEAFE" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-950">Enquiries by Course</h3>
          <div className="h-64">
            {overview.courseBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                Enquiry analytics will populate automatically as admission enquiries arrive.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.courseBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="course" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0B1528" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-950">Recent Admin Activity</h3>
          {overview.recentLogs.length === 0 ? (
            <p className="text-sm text-slate-500">No admin actions logged yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Actor</th>
                    <th className="py-2 pr-3 font-semibold">Action</th>
                    <th className="py-2 pr-3 font-semibold">Details</th>
                    <th className="py-2 font-semibold text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.recentLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-3 font-medium text-slate-900">{log.actorEmail}</td>
                      <td className="py-2.5 pr-3 font-mono text-blue-700">{log.action}</td>
                      <td className="py-2.5 pr-3 text-slate-600 truncate max-w-[200px]">{log.details || log.entityType}</td>
                      <td className="py-2.5 font-mono text-slate-500 text-right whitespace-nowrap">
                        {log.createdAt.slice(0, 16).replace('T', ' ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-950">Platform Integration Readiness</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-700">Primary Database</span>
              <span className="font-mono text-xs font-semibold text-emerald-700">Active (SQLite)</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-700">Supabase Cloud Sync</span>
              <span className={`font-mono text-xs font-semibold ${overview.integrationReadiness.supabaseConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                {overview.integrationReadiness.supabaseConfigured ? 'Configured' : 'Env Setup Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-700">Google Maps Campus Locator</span>
              <span className={`font-mono text-xs font-semibold ${overview.integrationReadiness.mapsConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                {overview.integrationReadiness.mapsConfigured ? 'Configured' : 'Env Setup Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-700">RFID Attendance Gateway</span>
              <span className={`font-mono text-xs font-semibold ${overview.integrationReadiness.rfidConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                {overview.integrationReadiness.rfidConfigured ? 'Configured' : 'Awaiting RFID_API_KEY'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-700">NTA Pulse Exam Sync</span>
              <span className={`font-mono text-xs font-semibold ${overview.integrationReadiness.ntaPulseConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                {overview.integrationReadiness.ntaPulseConfigured ? 'Configured' : 'Awaiting NTA_PULSE_API_SECRET'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
