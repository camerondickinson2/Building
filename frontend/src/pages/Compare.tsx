import { useEffect, useState } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { getComparisonSummary } from '../api';
import type { ComparisonSummary } from '../types';

function normalize(values: (number | null)[]): number[] {
  const valid = values.filter((v): v is number => v !== null);
  const max = Math.max(...valid, 1);
  return values.map(v => v === null ? 0 : Math.round((v / max) * 100));
}

export default function Compare() {
  const [summaries, setSummaries] = useState<ComparisonSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComparisonSummary().then(setSummaries).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex-1 flex items-center justify-center text-slate-400">Loading…</div>;

  const revenueNorm = normalize(summaries.map(s => s.avg_revenue));
  const growthNorm = normalize(summaries.map(s => s.avg_growth));
  const shareNorm = normalize(summaries.map(s => s.avg_market_share));
  const employNorm = normalize(summaries.map(s => s.peak_employment));
  const investNorm = normalize(summaries.map(s => s.total_investment));

  const radarData = [
    { metric: 'Revenue', ...Object.fromEntries(summaries.map((s, i) => [s.name, revenueNorm[i]])) },
    { metric: 'Growth', ...Object.fromEntries(summaries.map((s, i) => [s.name, growthNorm[i]])) },
    { metric: 'Market Share', ...Object.fromEntries(summaries.map((s, i) => [s.name, shareNorm[i]])) },
    { metric: 'Employment', ...Object.fromEntries(summaries.map((s, i) => [s.name, employNorm[i]])) },
    { metric: 'Investment', ...Object.fromEntries(summaries.map((s, i) => [s.name, investNorm[i]])) },
  ];

  const barData = summaries.map(s => ({
    name: s.name,
    Revenue: s.avg_revenue?.toFixed(0) ?? 0,
    Investment: s.total_investment?.toFixed(0) ?? 0,
  }));

  return (
    <div className="flex-1 p-8 overflow-auto bg-slate-50">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Industry Comparison</h1>
        <p className="text-slate-500 text-sm mt-1">Side-by-side analysis of active industries</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {summaries.map(s => (
          <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <p className="font-semibold text-slate-800 text-sm">{s.name}</p>
                <p className="text-xs text-slate-400">{s.sector}</p>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Avg Revenue</span>
                <span className="font-medium text-slate-700">${s.avg_revenue?.toFixed(0) ?? '—'}M</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Avg Growth</span>
                <span className="font-medium text-slate-700">{s.avg_growth?.toFixed(1) ?? '—'}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Market Share</span>
                <span className="font-medium text-slate-700">{s.avg_market_share?.toFixed(1) ?? '—'}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Employment</span>
                <span className="font-medium text-slate-700">{s.peak_employment ? `${(s.peak_employment / 1000).toFixed(0)}K` : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Investment</span>
                <span className="font-medium text-slate-700">${s.total_investment?.toFixed(0) ?? '—'}M</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-700 mb-4">Multi-Dimension Radar (Normalised)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
              {summaries.map(s => (
                <Radar key={s.id} name={s.name} dataKey={s.name} stroke={s.color} fill={s.color} fillOpacity={0.15} />
              ))}
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-700 mb-4">Revenue vs Investment ($M)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Investment" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
