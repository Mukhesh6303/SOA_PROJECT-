import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  CalendarCheck,
  CalendarPlus,
  Wrench,
  Receipt,
  UserCheck,
  User,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user, isAdmin, isTechnician, isCustomer, logout } = useAuth();

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ...(isCustomer || isAdmin
      ? [
          { to: '/vehicles', label: 'My Vehicles', icon: Car },
          { to: '/bookings/create', label: 'Book Service', icon: CalendarPlus },
        ]
      : []),
    { to: '/bookings', label: isAdmin ? 'All Bookings' : 'Bookings', icon: CalendarCheck },
    { to: '/records', label: isTechnician ? 'Work Orders' : 'Service Records', icon: Wrench },
    { to: '/billing', label: 'Invoices & Billing', icon: Receipt },
    ...(isAdmin ? [{ to: '/admin/technicians', label: 'Technician Approvals', icon: UserCheck }] : []),
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 min-h-screen">
      {/* Brand Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
          <Wrench className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-extrabold tracking-wider text-white uppercase m-0 leading-tight">
            Precision<span className="text-blue-500">Auto</span>
          </h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold m-0">Fleet & Service Ops</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          Platform Menu
        </div>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20 font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-blue-400 font-bold text-sm shrink-0">
            {user?.name ? user.name.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate m-0">{user?.name || user?.email}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-bold tracking-wider uppercase ${
                  isAdmin
                    ? 'bg-purple-950 text-purple-400 border border-purple-800/60'
                    : isTechnician
                    ? 'bg-amber-950 text-amber-400 border border-amber-800/60'
                    : 'bg-blue-950 text-blue-400 border border-blue-800/60'
                }`}
              >
                {user?.role || 'USER'}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            title="Log Out"
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
