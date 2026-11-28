import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserCheck,
  Calendar,
  Receipt,
  Car,
  PlayCircle,
  CheckCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { recordApi } from '../api/recordApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';

export const ServiceRecords = () => {
  const { user, isAdmin, isTechnician } = useAuth();
  const { showSuccess, showError } = useToast();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Status update modal
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [targetStatus, setTargetStatus] = useState('IN_PROGRESS');
  const [remarks, setRemarks] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      let data = [];
      if (isAdmin) {
        data = await recordApi.getAllRecords();
      } else if (isTechnician) {
        data = await recordApi.getTechnicianRecords();
      } else {
        data = await recordApi.getCustomerRecords();
      }
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      showError(err.message || 'Failed to load maintenance records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [isAdmin, isTechnician]);

  const handleOpenUpdate = (record, defaultTarget) => {
    setSelectedRecord(record);
    setTargetStatus(defaultTarget || (record.status === 'PENDING' ? 'IN_PROGRESS' : 'COMPLETED'));
    setRemarks(record.remarks || '');
    setIsUpdateOpen(true);
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRecord) return;

    if (targetStatus === 'COMPLETED' && (!remarks || remarks.trim().length === 0)) {
      showError('Completion remarks/findings are required when marking a service complete.');
      return;
    }

    setActionLoading(true);
    try {
      await recordApi.updateRecordStatus(selectedRecord.recordId, {
        status: targetStatus,
        remarks: remarks.trim(),
        technicianName: user?.name || user?.email,
        technicianId: user?.userId || null,
      });

      showSuccess(`Work order #${selectedRecord.recordId} moved to ${targetStatus}!`);
      setIsUpdateOpen(false);
      fetchRecords();
    } catch (err) {
      showError(err.message || 'Failed to update record status.');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.serviceType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.technicianName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(r.recordId).includes(searchTerm) ||
      String(r.bookingId).includes(searchTerm);

    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white m-0">
            {isTechnician ? 'Technician Work Orders' : 'Vehicle Service & Maintenance Records'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete lifecycle maintenance logs, technician assignments & inspection findings
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 flex-1">
          <Search className="w-4 h-4 text-slate-500 ml-1" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by record ID, booking ID, service or technician..."
            className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer shrink-0 ${
                statusFilter === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Records Listing */}
      {loading ? (
        <LoadingSpinner message="Querying maintenance database..." size="large" />
      ) : filteredRecords.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title={searchTerm || statusFilter !== 'ALL' ? 'No matching records' : 'No service records logged'}
          description={
            searchTerm || statusFilter !== 'ALL'
              ? 'Try modifying your filter or search keywords.'
              : 'Service records are automatically created as soon as customer appointments are booked.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRecords.map((r) => {
            const isPending = r.status === 'PENDING';
            const isInProgress = r.status === 'IN_PROGRESS';
            const isCompleted = r.status === 'COMPLETED';
            const canManage = isTechnician || isAdmin;

            return (
              <div
                key={r.recordId}
                className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-xl transition-all backdrop-blur-sm"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left Info */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono font-bold text-xs text-blue-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        Record #{r.recordId}
                      </span>
                      {r.bookingId && (
                        <span className="text-[11px] text-slate-400 font-mono">
                          (Booking #{r.bookingId})
                        </span>
                      )}
                      <StatusBadge status={r.status} />
                    </div>

                    <h3 className="text-base font-bold text-white m-0 tracking-tight">{r.serviceType}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed max-w-2xl m-0">{r.description}</p>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[11px] text-slate-400">
                      <div>
                        <span className="text-slate-500">Customer:</span>{' '}
                        <strong className="text-slate-200">{r.customerEmail}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Technician:</span>{' '}
                        <strong className="text-slate-200">
                          {r.technicianName || r.mechanic || 'Unassigned'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Date Logged:</span>{' '}
                        <span className="text-slate-300">
                          {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>

                    {/* Completion Remarks */}
                    {r.remarks && (
                      <div className="mt-3 p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs text-slate-300">
                        <strong className="text-emerald-400 uppercase tracking-wider text-[10px] block mb-1">
                          Technician Findings & Work Completed:
                        </strong>
                        <p className="m-0 italic">"{r.remarks}"</p>
                      </div>
                    )}
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap lg:flex-col items-end gap-2 shrink-0">
                    {canManage && isPending && (
                      <button
                        onClick={() => handleOpenUpdate(r, 'IN_PROGRESS')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-blue-600/20 transition-colors cursor-pointer"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Start Work</span>
                      </button>
                    )}

                    {canManage && isInProgress && (
                      <button
                        onClick={() => handleOpenUpdate(r, 'COMPLETED')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Complete Service</span>
                      </button>
                    )}

                    {isCompleted && (
                      <Link
                        to="/billing"
                        state={{ bookingId: r.bookingId, vehicleId: r.vehicleId }}
                        className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition-colors"
                      >
                        <Receipt className="w-4 h-4 text-purple-400" />
                        <span>Generate / View Invoice</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Update Status Modal */}
      <Modal
        isOpen={isUpdateOpen}
        onClose={() => setIsUpdateOpen(false)}
        title={`Update Service Record #${selectedRecord?.recordId}`}
        subtitle={`Current Status: ${selectedRecord?.status}`}
      >
        <form onSubmit={handleStatusSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Transition To Status
            </label>
            <select
              value={targetStatus}
              onChange={(e) => setTargetStatus(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs text-white outline-none cursor-pointer"
            >
              {selectedRecord?.status === 'PENDING' && (
                <>
                  <option value="IN_PROGRESS" className="bg-slate-900">IN PROGRESS (Begin Work)</option>
                  <option value="CANCELLED" className="bg-slate-900">CANCELLED</option>
                </>
              )}
              {selectedRecord?.status === 'IN_PROGRESS' && (
                <>
                  <option value="COMPLETED" className="bg-slate-900">COMPLETED (Finish Job)</option>
                  <option value="CANCELLED" className="bg-slate-900">CANCELLED</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Technician Notes / Work Performed {targetStatus === 'COMPLETED' && <span className="text-rose-400">*</span>}
            </label>
            <textarea
              rows="4"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              required={targetStatus === 'COMPLETED'}
              placeholder="e.g. Performed 40-point inspection, replaced engine oil (0W-20), oil filter replaced, tire pressures adjusted to 35 PSI. Vehicle tested and road ready."
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl p-3 text-xs text-white placeholder-slate-600 outline-none"
            ></textarea>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsUpdateOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer shadow-md shadow-blue-600/20"
            >
              {actionLoading ? 'Saving...' : 'Apply Status Transition'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ServiceRecords;
