import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Building2, Users, DollarSign, ArrowUpRight } from 'lucide-react';
import { getIndustries, getComparisonSummary } from '../api';
import type { Industry, ComparisonSummary } from '../types';
import StatusBadge from '../components/StatusBadge';

function StatCard({ label, value, sub, icon: Icon, color }: { label: string; value: string; sub?: string; icon: React.ElementType; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-slate-800 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [summaries, setSummaries] = useState<ComparisonSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getIndustries(), getComparisonSummary()])
      .then(([inds, sums]) => { setIndustries(inds); setSummaries(sums); })
      .finally(() => setLoading(false));
  }, []);

  const active = industries.filter(i => i.status === 'active').length;
  const pending = industries.filter(i => i.status === 'pending' || i.status === 'invited').length;
  const totalRevenue = summaries.reduce((s, c) => s + (c.avg_revenue ?? 0), 0);
  const totalEmployment = summaries.reduce((s, c) => s + (c.peak_employment ?? 0), 0);

  if (loading) return <div className="flex-1 flex items-center justify-center text-slate-500">Loading…</div>;

  return (
    <div className="flex-1 p-8 overflow-auto bg-slate-50">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of all industries on the platform</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Industries" value={String(industries.length)} sub={`${active} active`} icon={Building2} color="bg-indigo-500" />
        <StatCard label="Pending Onboarding" value={String(pending)} sub="invited + pending" icon={Users} color="bg-amber-500" />
        <StatCard label="Avg Revenue (B)" value={`$${(totalRevenue / 1000).toFixed(1)}B`} sub="across active industries" icon={DollarSign} color="bg-emerald-500" />
        <StatCard label="Peak Employment" value={`${(totalEmployment / 1000).toFixed(0)}K`} sub="combined headcount" icon={TrendingUp} color="bg-rose-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-700">All Industries</h2>
            <Link to="/industries" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {industries.map(ind => (
              <Link key={ind.id} to={`/industries/${ind.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                <span className="text-2xl">{ind.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 text-sm">{ind.name}</p>
                  <p className="text-xs text-slate-400 truncate">{ind.sector}</p>
                </div>
                <StatusBadge status={ind.status} />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-700">Top Industries by Revenue</h2>
            <Link to="/compare" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
              Compare <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {summaries.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3">
                <span className="text-xs text-slate-400 w-4">{i + 1}</span>
                <span className="text-xl">{s.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-slate-700">{s.name}</span>
                    <span className="text-sm font-semibold text-slate-800">${s.avg_revenue?.toFixed(0) ?? '—'}M</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.min(100, ((s.avg_revenue ?? 0) / (summaries[0]?.avg_revenue ?? 1)) * 100)}%`, backgroundColor: s.color }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
