import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, ArrowUpRight } from 'lucide-react';
import { getIndustries } from '../api';
import type { Industry, IndustryStatus } from '../types';
import StatusBadge from '../components/StatusBadge';

const STATUSES: { value: IndustryStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'invited', label: 'Invited' },
  { value: 'pending', label: 'Pending' },
  { value: 'inactive', label: 'Inactive' },
];

export default function IndustriesList() {
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [filter, setFilter] = useState<IndustryStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getIndustries().then(setIndustries).finally(() => setLoading(false));
  }, []);

  const filtered = industries.filter(i => {
    const matchStatus = filter === 'all' || i.status === filter;
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase()) || i.sector.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="flex-1 p-8 overflow-auto bg-slate-50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Industries</h1>
          <p className="text-slate-500 text-sm mt-1">{industries.length} industries on the platform</p>
        </div>
        <Link to="/invite" className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={16} />
          Invite Industry
        </Link>
      </div>

      <div className="flex gap-3 mb-5 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search industries…"
            className="pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
          />
        </div>
        <div className="flex gap-1 bg-white border border-slate-200 rounded-lg p-1">
          {STATUSES.map(s => (
            <button
              key={s.value}
              onClick={() => setFilter(s.value)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                filter === s.value ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center text-slate-400 py-20">Loading…</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(ind => (
            <Link
              key={ind.id}
              to={`/industries/${ind.id}`}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{ind.icon}</span>
                  <div>
                    <p className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">{ind.name}</p>
                    <p className="text-xs text-slate-400">{ind.sector}</p>
                  </div>
                </div>
                <ArrowUpRight size={16} className="text-slate-300 group-hover:text-indigo-400 transition-colors mt-0.5" />
              </div>
              {ind.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{ind.description}</p>}
              <div className="flex items-center justify-between">
                <StatusBadge status={ind.status} />
                <div className="flex gap-1 flex-wrap justify-end">
                  {ind.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-3 text-center text-slate-400 py-20">No industries match your filters.</div>
          )}
        </div>
      )}
    </div>
  );
}
