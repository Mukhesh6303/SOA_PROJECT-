import React, { useState, useEffect } from 'react';
import { UserCheck, Check, X, ShieldAlert, Users, Clock, AlertCircle } from 'lucide-react';
import { authApi } from '../api/authApi';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';

export const TechnicianApprovals = () => {
  const { showSuccess, showError } = useToast();

  const [pendingTechs, setPendingTechs] = useState([]);
  const [allTechs, setAllTechs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'all'

  const fetchTechnicians = async () => {
    setLoading(true);
    try {
      const [pending, all] = await Promise.all([
        authApi.getPendingTechnicians().catch(() => []),
        authApi.getAllTechnicians().catch(() => []),
      ]);
      setPendingTechs(Array.isArray(pending) ? pending : []);
      setAllTechs(Array.isArray(all) ? all : []);
    } catch (err) {
      showError(err.message || 'Failed to fetch technician queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTechnicians();
  }, []);

  const handleApprove = async (id) => {
    setActionLoading(true);
    try {
      await authApi.approveTechnician(id);
      showSuccess(`Technician ID #${id} approved successfully!`);
      fetchTechnicians();
    } catch (err) {
      showError(err.message || 'Failed to approve technician.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(true);
    try {
      await authApi.rejectTechnician(id);
      showSuccess(`Technician ID #${id} rejected.`);
      fetchTechnicians();
    } catch (err) {
      showError(err.message || 'Failed to reject technician.');
    } finally {
      setActionLoading(false);
    }
  };

  const displayList = activeTab === 'pending' ? pendingTechs : allTechs;

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-white m-0">Technician Approval Administration</h1>
        <p className="text-xs text-slate-400 mt-1">
          Review credentials and grant operational access to service technicians
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'pending'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Pending Approvals ({pendingTechs.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'all'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>All Registered Technicians ({allTechs.length})</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner message="Checking technician roster..." size="large" />
      ) : displayList.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title={activeTab === 'pending' ? 'No pending technician requests' : 'No technicians registered yet'}
          description={
            activeTab === 'pending'
              ? 'All technician registrations have been processed.'
              : 'When users register with the TECHNICIAN role, they will appear here.'
          }
        />
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Approval Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {displayList.map((tech) => {
                const isPending = tech.status === 'PENDING_APPROVAL';
                return (
                  <tr key={tech.id} className="hover:bg-slate-850/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-300">#{tech.id}</td>
                    <td className="py-3.5 px-4 font-semibold text-white">{tech.name}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono">{tech.email}</td>
                    <td className="py-3.5 px-4 font-bold text-amber-400 text-[11px]">{tech.role}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={tech.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isPending ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            disabled={actionLoading}
                            onClick={() => handleApprove(tech.id)}
                            className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            disabled={actionLoading}
                            onClick={() => handleReject(tech.id)}
                            className="flex items-center gap-1 px-3 py-1 bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 font-semibold text-xs rounded-lg border border-rose-500/20 transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px] italic">Processed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TechnicianApprovals;
