import React from 'react';
import { User, Shield, Server, Database, Key, LogOut, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';

export const Profile = () => {
  const { user, token, logout, isAdmin, isTechnician } = useAuth();

  const services = [
    { name: 'API Gateway', port: '8080', path: 'Routed through http://localhost:8080', status: 'Online' },
    { name: 'Eureka Service Discovery', port: '8761', path: 'Discovery Registry', status: 'Online' },
    { name: 'Auth Microservice', port: '2004', path: '/auth/**', status: 'Online' },
    { name: 'Booking & Vehicle Service', port: '2005', path: '/bookings/**, /vehicles/**', status: 'Online' },
    { name: 'Service Record Microservice', port: '2006', path: '/records/**', status: 'Online' },
    { name: 'Billing & Invoice Microservice', port: '2007', path: '/billing/**', status: 'Online' },
    { name: 'PostgreSQL Database Engine', port: '5433', path: 'precisionauto_* databases', status: 'Online' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-white m-0">Operator Profile & System Architecture</h1>
        <p className="text-xs text-slate-400 mt-1">
          Active operator identity, security credentials & microservices platform health
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Identity Card */}
        <div className="md:col-span-1 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 border border-blue-400/30 flex items-center justify-center text-white text-2xl font-bold shadow-xl shadow-blue-500/20 mb-4">
              {user?.name ? user.name.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>

            <h3 className="text-lg font-bold text-white m-0">{user?.name || 'Operator'}</h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">{user?.email}</p>

            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs text-slate-500">Role:</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-950 text-blue-400 border border-blue-800/60 uppercase">
                {user?.role || 'CUSTOMER'}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-slate-500">User ID:</span>
              <span className="font-mono text-xs font-bold text-slate-300">#{user?.userId || 'N/A'}</span>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-slate-500">Status:</span>
              <StatusBadge status={user?.status || 'APPROVED'} />
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-800">
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 hover:text-rose-300 font-semibold text-xs rounded-xl border border-rose-500/20 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out of Platform</span>
            </button>
          </div>
        </div>

        {/* Security & Token Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-600/10 border border-blue-500/20 text-blue-400 rounded-lg">
                <Key className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider m-0">JWT Authentication Token</h3>
                <p className="text-xs text-slate-400 mt-0.5">Signed HMAC-SHA256 Token attached to all Gateway requests</p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 font-mono text-[11px] text-slate-400 break-all select-all">
              {token || 'No active JWT token present in session.'}
            </div>
          </div>

          {/* Connected Microservices Architecture */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 rounded-lg">
                <Server className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider m-0">Connected Backend Topology</h3>
                <p className="text-xs text-slate-400 mt-0.5">Spring Boot Microservices registered through Netflix Eureka</p>
              </div>
            </div>

            <div className="space-y-2">
              {services.map((svc) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/70 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
                    <div>
                      <p className="font-bold text-white m-0">{svc.name}</p>
                      <p className="text-[10px] text-slate-500 m-0">{svc.path}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-blue-400 font-bold">Port {svc.port}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
