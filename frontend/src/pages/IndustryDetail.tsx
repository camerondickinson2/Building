import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Trash2, MessageSquarePlus, CheckCircle, Clock, Send } from 'lucide-react';
import { getIndustry, getMetrics, getNotes, addNote, deleteNote, updateIndustryStatus, deleteIndustry } from '../api';
import type { Industry, Metric, Note } from '../types';
import StatusBadge from '../components/StatusBadge';

function MetricCard({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="bg-slate-50 rounded-lg p-4">
      <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-xl font-bold text-slate-800 mt-1">{value}<span className="text-sm font-normal text-slate-400 ml-1">{unit}</span></p>
    </div>
  );
}

export default function IndustryDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [industry, setIndustry] = useState<Industry | null>(null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([getIndustry(id), getMetrics(id), getNotes(id)])
      .then(([ind, m, n]) => { setIndustry(ind); setMetrics(m); setNotes(n); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (status: Industry['status']) => {
    if (!industry) return;
    const updated = await updateIndustryStatus(industry.id, status);
    setIndustry(updated);
  };

  const handleAddNote = async () => {
    if (!industry || !noteText.trim()) return;
    const note = await addNote(industry.id, noteText.trim());
    setNotes(prev => [note, ...prev]);
    setNoteText('');
  };

  const handleDeleteNote = async (noteId: string) => {
    await deleteNote(noteId);
    setNotes(prev => prev.filter(n => n.id !== noteId));
  };

  const handleDelete = async () => {
    if (!industry || !confirm(`Delete ${industry.name}? This cannot be undone.`)) return;
    await deleteIndustry(industry.id);
    navigate('/industries');
  };

  if (loading) return <div className="flex-1 flex items-center justify-center text-slate-400">Loading…</div>;
  if (!industry) return <div className="flex-1 flex items-center justify-center text-slate-400">Industry not found.</div>;

  const chartData = metrics.map(m => ({
    label: `Q${m.quarter} ${m.year}`,
    Revenue: m.revenue,
    Growth: m.growth_rate,
    'Market Share': m.market_share,
  }));

  const latest = metrics[metrics.length - 1];

  return (
    <div className="flex-1 p-8 overflow-auto bg-slate-50">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <span className="text-5xl">{industry.icon}</span>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-800">{industry.name}</h1>
              <StatusBadge status={industry.status} />
            </div>
            <p className="text-slate-500 text-sm mt-0.5">{industry.sector}</p>
            {industry.description && <p className="text-slate-400 text-sm mt-1">{industry.description}</p>}
            <div className="flex gap-1 mt-2">
              {industry.tags.map(tag => (
                <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {industry.status !== 'active' && (
            <button
              onClick={() => handleStatusChange('active')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
            >
              <CheckCircle size={14} />
              Activate
            </button>
          )}
          {industry.status === 'invited' && (
            <button
              onClick={() => handleStatusChange('pending')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors"
            >
              <Clock size={14} />
              Mark Pending
            </button>
          )}
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
          >
            <Trash2 size={14} />
            Remove
          </button>
        </div>
      </div>

      {latest && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <MetricCard label="Revenue" value={`$${latest.revenue?.toFixed(0) ?? '—'}M`} />
          <MetricCard label="Growth Rate" value={`${latest.growth_rate?.toFixed(1) ?? '—'}%`} />
          <MetricCard label="Market Share" value={`${latest.market_share?.toFixed(1) ?? '—'}%`} />
          <MetricCard label="Employment" value={latest.employment ? `${(latest.employment / 1000).toFixed(0)}K` : '—'} />
        </div>
      )}

      {chartData.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
          <h2 className="font-semibold text-slate-700 mb-4">Revenue Trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="Revenue" stroke={industry.color} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquarePlus size={16} className="text-slate-400" />
          <h2 className="font-semibold text-slate-700">Analyst Notes</h2>
        </div>
        <div className="flex gap-2 mb-4">
          <input
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddNote()}
            placeholder="Add an analyst note…"
            className="flex-1 text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleAddNote}
            disabled={!noteText.trim()}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
          >
            <Send size={14} />
          </button>
        </div>
        <div className="space-y-3">
          {notes.map(note => (
            <div key={note.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
              <div className="flex-1">
                <p className="text-sm text-slate-700">{note.content}</p>
                <p className="text-xs text-slate-400 mt-1">{note.author} · {new Date(note.created_at).toLocaleDateString()}</p>
              </div>
              <button onClick={() => handleDeleteNote(note.id)} className="text-slate-300 hover:text-red-400 transition-colors mt-0.5">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {notes.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No notes yet.</p>}
        </div>
      </div>
    </div>
  );
}
