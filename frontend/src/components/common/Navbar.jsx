import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Sparkles, Server } from 'lucide-react';

export const Navbar = ({ title = 'Operations Overview' }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      <div>
        <h2 className="text-base font-bold text-white tracking-tight m-0">{title}</h2>
        <p className="text-xs text-slate-400 m-0">Automotive Fleet Maintenance & Service Operations</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Backend Gateway Live Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <Server className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-300 font-medium hidden sm:inline">Gateway :8080</span>
        </div>

        {/* User Identity Pill */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-200 m-0 leading-tight">{user?.name || user?.email}</p>
            <p className="text-[10px] text-slate-400 m-0 font-medium">{user?.email}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold text-xs">
            {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
