import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Plus,
  Search,
  Filter,
  Eye,
  XCircle,
  Car,
  Clock,
  Layers,
  Wrench,
  Receipt,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { bookingApi } from '../api/bookingApi';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';

const STATUS_FILTERS = ['ALL', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export const Bookings = () => {
  const navigate = useNavigate();
  const { isAdmin, isCustomer } = useAuth();
  const { showSuccess, showError } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Cancel dialog
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = isAdmin ? await bookingApi.getAllBookings() : await bookingApi.getMyBookings();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      showError(err.message || 'Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [isAdmin]);

  const handleOpenCancel = (b) => {
    setSelectedBooking(b);
    setCancelModalOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      await bookingApi.cancelBooking(selectedBooking.bookingId);
      showSuccess(`Booking #${selectedBooking.bookingId} cancelled and slot released.`);
      setCancelModalOpen(false);
      fetchBookings();
    } catch (err) {
      showError(err.message || 'Failed to cancel booking.');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.vehicleRegistration?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.serviceType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(b.bookingId).includes(searchTerm);

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white m-0">
            {isAdmin ? 'All Service Bookings' : 'My Service Bookings'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time appointments, assigned service bays & workflow statuses
          </p>
        </div>

        {isCustomer && (
          <Link
            to="/bookings/create"
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Book Appointment</span>
          </Link>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 flex-1">
          <Search className="w-4 h-4 text-slate-500 ml-1" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, plate number, service or customer..."
            className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {STATUS_FILTERS.map((s) => (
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

      {/* Bookings List / Table */}
      {loading ? (
        <LoadingSpinner message="Loading appointment registry..." size="large" />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={searchTerm || statusFilter !== 'ALL' ? 'No matching bookings found' : 'No service bookings yet'}
          description={
            searchTerm || statusFilter !== 'ALL'
              ? 'Try adjusting your search query or filter selection.'
              : 'Book your first maintenance or inspection appointment to keep your fleet in peak condition.'
          }
          actionText={!searchTerm && isCustomer ? 'Schedule First Appointment' : undefined}
          onAction={!searchTerm && isCustomer ? () => navigate('/bookings/create') : undefined}
        />
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4">Ref #</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Service Type</th>
                  <th className="py-3 px-4">Bay & Schedule</th>
                  <th className="py-3 px-4">Status</th>
                  {isAdmin && <th className="py-3 px-4">Customer</th>}
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredBookings.map((b) => {
                  const canCancel = ['PENDING', 'CONFIRMED'].includes(b.status);
                  return (
                    <tr key={b.bookingId} className="hover:bg-slate-850/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-400">
                        #{b.bookingId}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Car className="w-4 h-4 text-slate-500 shrink-0" />
                          <div>
                            <p className="font-bold text-white m-0 font-mono">{b.vehicleRegistration}</p>
                            <p className="text-[11px] text-slate-400 m-0">{b.vehicleMakeModel}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-200">{b.serviceType}</span>
                        {b.notes && (
                          <p className="text-[11px] text-slate-500 truncate max-w-xs mt-0.5" title={b.notes}>
                            {b.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-300">
                          <span className="font-semibold">{b.slotDate}</span>
                          <span className="text-slate-500 text-[11px] ml-1.5">
                            ({b.startTime?.substring(0, 5)} - {b.endTime?.substring(0, 5)})
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {b.bayNumber ? `${b.bayNumber} (${b.bayType || 'General'})` : 'Bay 1'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={b.status} />
                      </td>
                      {isAdmin && (
                        <td className="py-3.5 px-4 text-slate-300">
                          <p className="font-medium text-white m-0">{b.customerName || 'N/A'}</p>
                          <p className="text-[10px] text-slate-500 m-0">{b.customerEmail}</p>
                        </td>
                      )}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/bookings/${b.bookingId}`}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                            title="View Booking Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          {canCancel && (
                            <button
                              onClick={() => handleOpenCancel(b)}
                              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                              title="Cancel Appointment"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancel Dialog */}
      <ConfirmDialog
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleCancelConfirm}
        title="Cancel Service Appointment"
        message={`Are you sure you want to cancel booking #${selectedBooking?.bookingId} for vehicle ${selectedBooking?.vehicleRegistration}? The service bay slot will immediately be made available for other bookings.`}
        confirmText="Cancel Appointment"
        danger={true}
        loading={actionLoading}
      />
    </div>
  );
};

export default Bookings;
