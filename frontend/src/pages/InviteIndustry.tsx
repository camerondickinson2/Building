import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Send } from 'lucide-react';
import { createIndustry } from '../api';

const ICONS = ['🏭','💻','🏥','🏦','⚡','🛒','🚗','✈️','🌾','🏗️','📡','🎓','🛡️','💊','🔬'];
const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#f97316'];
const SECTORS = ['Information Technology','Health Services','Financial Services','Utilities & Energy','Industrial','Consumer Goods','Transportation','Agriculture','Real Estate','Education','Defence','Pharmaceuticals','Telecommunications'];

export default function InviteIndustry() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', sector: '', description: '', icon: '🏭', color: '#6366f1' });
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags(prev => [...prev, t]);
    setTagInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.sector) { setError('Name and sector are required.'); return; }
    setSubmitting(true);
    setError('');
    try {
      const ind = await createIndustry({ ...form, tags });
      navigate(`/industries/${ind.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg || 'Failed to invite industry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 p-8 overflow-auto bg-slate-50">
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Invite an Industry</h1>
          <p className="text-slate-500 text-sm mt-1">Add a new industry to the platform for analysis</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">{error}</div>}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Industry Name *</label>
            <input
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Aerospace"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Sector *</label>
            <select
              value={form.sector}
              onChange={e => setForm(p => ({ ...p, sector: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="">Select a sector…</option>
              {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Brief description of this industry…"
              rows={3}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(icon => (
                <button
                  type="button"
                  key={icon}
                  onClick={() => setForm(p => ({ ...p, icon }))}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center border-2 transition-colors ${
                    form.icon === icon ? 'border-indigo-500 bg-indigo-50' : 'border-transparent hover:border-slate-200'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Accent Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(color => (
                <button
                  type="button"
                  key={color}
                  onClick={() => setForm(p => ({ ...p, color }))}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${form.color === color ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tags</label>
            <div className="flex gap-2 mb-2">
              <input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                placeholder="Add a tag…"
                className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button type="button" onClick={addTag} className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-sm transition-colors">
                <Plus size={14} />
              </button>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full">
                  {tag}
                  <button type="button" onClick={() => setTags(prev => prev.filter(t => t !== tag))}>
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl border border-slate-200" style={{ borderColor: form.color, background: `${form.color}15` }}>
              {form.icon}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800">{form.name || 'Industry Name'}</p>
              <p className="text-xs text-slate-400">{form.sector || 'Sector'}</p>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Send size={14} />
              {submitting ? 'Inviting…' : 'Send Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
