import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis
} from 'recharts';
import { getIndustries, getMetrics } from '../api';
import type { Industry, Metric } from '../types';

interface SeriesPoint { label: string; [key: string]: number | string }

export default function Analytics() {
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [allMetrics, setAllMetrics] = useState<Record<string, Metric[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getIndustries().then(async inds => {
      const active = inds.filter(i => i.status === 'active');
      setIndustries(active);
      const metricsMap: Record<string, Metric[]> = {};
      await Promise.all(active.map(async ind => {
        metricsMap[ind.id] = await getMetrics(ind.id);
      }));
      setAllMetrics(metricsMap);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex-1 flex items-center justify-center text-slate-400">Loading…</div>;

  const labels = Array.from(new Set(
    Object.values(allMetrics).flatMap(ms => ms.map(m => `Q${m.quarter} ${m.year}`))
  )).sort();

  const areaData: SeriesPoint[] = labels.map(label => {
    const point: SeriesPoint = { label };
    industries.forEach(ind => {
      const m = allMetrics[ind.id]?.find(x => `Q${x.quarter} ${x.year}` === label);
      point[ind.name] = m?.revenue ?? 0;
    });
    return point;
  });

  const growthData: SeriesPoint[] = labels.map(label => {
    const point: SeriesPoint = { label };
    industries.forEach(ind => {
      const m = allMetrics[ind.id]?.find(x => `Q${x.quarter} ${x.year}` === label);
      point[ind.name] = m?.growth_rate ?? 0;
    });
    return point;
  });

  const scatterData = industries.map(ind => {
    const ms = allMetrics[ind.id] ?? [];
    const avgGrowth = ms.length ? ms.reduce((s, m) => s + (m.growth_rate ?? 0), 0) / ms.length : 0;
    const avgRevenue = ms.length ? ms.reduce((s, m) => s + (m.revenue ?? 0), 0) / ms.length : 0;
    const totalInvestment = ms.reduce((s, m) => s + (m.investment ?? 0), 0);
    return { name: ind.name, color: ind.color, icon: ind.icon, growth: avgGrowth, revenue: avgRevenue, investment: totalInvestment };
  });

  return (
    <div className="flex-1 p-8 overflow-auto bg-slate-50">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Trends and performance across active industries</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <h2 className="font-semibold text-slate-700 mb-4">Revenue Trend (all industries)</h2>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={areaData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            {industries.map(ind => (
              <Area key={ind.id} type="monotone" dataKey={ind.name} stroke={ind.color} fill={ind.color} fillOpacity={0.1} strokeWidth={2} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
        <h2 className="font-semibold text-slate-700 mb-4">Growth Rate Trend (%)</h2>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={growthData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            {industries.map(ind => (
              <Area key={ind.id} type="monotone" dataKey={ind.name} stroke={ind.color} fill={ind.color} fillOpacity={0.08} strokeWidth={2} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="font-semibold text-slate-700 mb-2">Growth vs Revenue Bubble Chart</h2>
        <p className="text-xs text-slate-400 mb-4">Bubble size = total investment</p>
        <ResponsiveContainer width="100%" height={280}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="growth" name="Avg Growth %" tick={{ fontSize: 11 }} label={{ value: 'Avg Growth (%)', position: 'insideBottom', offset: -5, fontSize: 11 }} />
            <YAxis dataKey="revenue" name="Avg Revenue $M" tick={{ fontSize: 11 }} label={{ value: 'Revenue ($M)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
            <ZAxis dataKey="investment" range={[60, 400]} name="Investment $M" />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ payload }) => {
              if (!payload?.length) return null;
              const d = scatterData.find(s => s.growth === payload[0]?.payload?.growth);
              return (
                <div className="bg-white border border-slate-200 rounded-lg p-2 text-xs shadow">
                  <p className="font-semibold">{d?.icon} {d?.name}</p>
                  <p>Growth: {d?.growth.toFixed(1)}%</p>
                  <p>Revenue: ${d?.revenue.toFixed(0)}M</p>
                  <p>Investment: ${d?.investment.toFixed(0)}M</p>
                </div>
              );
            }} />
            {scatterData.map(s => (
              <Scatter key={s.name} name={s.name} data={[s]} fill={s.color} opacity={0.8} />
            ))}
            <Legend />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
