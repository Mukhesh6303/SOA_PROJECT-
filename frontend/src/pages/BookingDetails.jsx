import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CalendarCheck,
  Car,
  Clock,
  Layers,
  Wrench,
  Receipt,
  User,
  ArrowLeft,
  XCircle,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { bookingApi } from '../api/bookingApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';

export const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { showSuccess, showError } = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBooking = async () => {
    setLoading(true);
    try {
      const data = await bookingApi.getBookingById(id);
      setBooking(data);
    } catch (err) {
      showError(err.message || 'Failed to load booking details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      await bookingApi.cancelBooking(id);
      showSuccess('Booking cancelled successfully.');
      setCancelOpen(false);
      fetchBooking();
    } catch (err) {
      showError(err.message || 'Failed to cancel booking.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Retrieving appointment dossier..." size="large" />;
  }

  if (!booking) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p>Appointment not found or you are not authorized to view it.</p>
        <button
          onClick={() => navigate('/bookings')}
          className="mt-4 px-4 py-2 bg-slate-800 text-white rounded-lg text-xs"
        >
          Return to Bookings
        </button>
      </div>
    );
  }

  const canCancel = ['PENDING', 'CONFIRMED'].includes(booking.status);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Back button */}
      <button
        onClick={() => navigate('/bookings')}
        className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Bookings</span>
      </button>

      {/* Main Dossier Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-extrabold text-white m-0">Appointment #{booking.bookingId}</h1>
              <StatusBadge status={booking.status} />
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Created on {booking.createdAt ? new Date(booking.createdAt).toLocaleString() : 'N/A'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {canCancel && (
              <button
                onClick={() => setCancelOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 font-semibold text-xs rounded-xl border border-rose-500/20 transition-colors cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Cancel Booking</span>
              </button>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-6 space-y-6">
          {/* Section: Vehicle & Service */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-blue-400" /> Vehicle Information
              </span>
              <p className="text-base font-bold text-white m-0 font-mono">{booking.vehicleRegistration}</p>
              <p className="text-xs text-slate-300 m-0">{booking.vehicleMakeModel || 'Fleet Vehicle'}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-blue-400" /> Service Requested
              </span>
              <p className="text-base font-bold text-white m-0">{booking.serviceType}</p>
              <p className="text-xs text-slate-400 m-0">Standard Inspection & Maintenance Package</p>
            </div>
          </div>

          {/* Section: Bay & Slot */}
          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 space-y-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-400" /> Schedule & Service Bay Assignment
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <span className="text-xs text-slate-500">Service Date:</span>
                <p className="text-xs font-semibold text-slate-200 mt-0.5">{booking.slotDate}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Time Interval:</span>
                <p className="text-xs font-semibold text-slate-200 mt-0.5 font-mono">
                  {booking.startTime?.substring(0, 5)} - {booking.endTime?.substring(0, 5)}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Assigned Bay:</span>
                <p className="text-xs font-semibold text-blue-400 mt-0.5">
                  {booking.bayNumber} ({booking.bayType || 'General'})
                </p>
              </div>
            </div>
          </div>

          {/* Customer notes */}
          {booking.notes && (
            <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 space-y-1.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Diagnostic Symptoms / Notes
              </span>
              <p className="text-xs text-slate-300 leading-relaxed italic m-0">"{booking.notes}"</p>
            </div>
          )}

          {/* Workflow Links */}
          <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/records"
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-colors"
            >
              <Wrench className="w-4 h-4 text-blue-400" />
              <span>View Service Record Logs</span>
            </Link>

            <Link
              to="/billing"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-md transition-colors"
            >
              <Receipt className="w-4 h-4" />
              <span>View Invoices & Billing</span>
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancel}
        title="Cancel Appointment"
        message={`Are you sure you want to cancel appointment #${booking.bookingId}?`}
        confirmText="Confirm Cancellation"
        danger={true}
        loading={actionLoading}
      />
    </div>
  );
};

export default BookingDetails;
