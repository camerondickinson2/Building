import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, BarChart3, GitCompare, Plus } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/industries', icon: Building2, label: 'Industries' },
  { to: '/compare', icon: GitCompare, label: 'Compare' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function Sidebar() {
  return (
    <aside className="w-60 bg-slate-900 text-slate-100 flex flex-col min-h-screen">
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">IP</div>
          <div>
            <p className="font-semibold text-sm leading-tight">IndustrIQ</p>
            <p className="text-xs text-slate-400">Analysis Platform</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <NavLink
          to="/invite"
          className="flex items-center gap-2 w-full px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-medium text-white transition-colors"
        >
          <Plus size={16} />
          Invite Industry
        </NavLink>
      </div>
    </aside>
  );
}
