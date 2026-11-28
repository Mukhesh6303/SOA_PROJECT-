import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Car,
  Wrench,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronRight,
  Shield,
  Loader2,
  Layers,
} from 'lucide-react';
import { vehicleApi } from '../api/vehicleApi';
import { bookingApi } from '../api/bookingApi';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';

const SERVICE_TYPES = [
  { id: 'General Maintenance', title: 'General Maintenance', desc: 'Comprehensive inspection, fluid top-up & filters', estTime: '1 hr 30 min' },
  { id: 'Oil & Fluid Service', title: 'Oil & Fluid Service', desc: 'Synthetic oil replacement & filter change', estTime: '45 min' },
  { id: 'Brake Services', title: 'Brake Services', desc: 'Pads, rotors, caliper check & hydraulic bleeding', estTime: '1 hr 30 min' },
  { id: 'Electrical Diagnostics', title: 'Electrical Diagnostics', desc: 'OBD-II scans, alternator, starter & sensors', estTime: '1 hr' },
  { id: 'A/C & Heating', title: 'A/C & Heating', desc: 'Compressor check, refrigerant recharge & cabin airflow', estTime: '1 hr' },
  { id: 'Engine Repair', title: 'Engine Repair', desc: 'Diagnostic teardown, belts, gaskets & performance tuning', estTime: '2 hrs' },
];

export const CreateBooking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showSuccess, showError } = useToast();

  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form selection state
  const [selectedVehicleId, setSelectedVehicleId] = useState(location.state?.selectedVehicleId || '');
  const [selectedServiceType, setSelectedServiceType] = useState(SERVICE_TYPES[0].id);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [slots, setSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [notes, setNotes] = useState('');

  // 1. Fetch user vehicles
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const vData = await vehicleApi.getMyVehicles();
        const list = Array.isArray(vData) ? vData : [];
        setVehicles(list);
        if (list.length > 0 && !selectedVehicleId) {
          setSelectedVehicleId(list[0].vehicleId);
        }
      } catch (err) {
        showError('Failed to load registered vehicles.');
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  // 2. Fetch slots whenever date changes
  useEffect(() => {
    if (!selectedDate) return;
    const fetchSlots = async () => {
      setSlotsLoading(true);
      setSelectedSlotId(null);
      try {
        const data = await bookingApi.getSlots(selectedDate);
        setSlots(Array.isArray(data) ? data : []);
      } catch (err) {
        showError(err.message || 'Failed to fetch slots for this date.');
      } finally {
        setSlotsLoading(false);
      }
    };
    fetchSlots();
  }, [selectedDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedVehicleId) {
      showError('Please select a vehicle.');
      return;
    }
    if (!selectedSlotId) {
      showError('Please select an available service time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        vehicleId: Number(selectedVehicleId),
        slotId: Number(selectedSlotId),
        serviceType: selectedServiceType,
        notes: notes.trim(),
      };

      const res = await bookingApi.createBooking(payload);
      showSuccess(`Service appointment booked successfully (Ref #${res.bookingId})!`);
      navigate('/bookings');
    } catch (err) {
      showError(err.message || 'Booking failed. The slot may have just been taken.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Preparing scheduling engine..." size="large" />;
  }

  if (vehicles.length === 0) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-2xl">
        <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full flex items-center justify-center mx-auto mb-4">
          <Car className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-white mb-2">No Registered Vehicles Found</h2>
        <p className="text-xs text-slate-400 mb-6 max-w-sm mx-auto leading-relaxed">
          You must register at least one vehicle in your fleet before scheduling maintenance or repair appointments.
        </p>
        <button
          onClick={() => navigate('/vehicles')}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-colors cursor-pointer"
        >
          Go to Vehicle Registry
        </button>
      </div>
    );
  }

  // Group slots by Bay
  const slotsByBay = slots.reduce((acc, slot) => {
    const bayName = slot.bayNumber ? `${slot.bayNumber} - ${slot.bayType || 'General'}` : 'Service Bay';
    if (!acc[bayName]) acc[bayName] = [];
    acc[bayName].push(slot);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-white m-0">Schedule Service Appointment</h1>
        <p className="text-xs text-slate-400 mt-1">
          Select vehicle asset, service package, and reserve an open technician service bay
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Select Vehicle */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold">
              1
            </div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider m-0">Select Fleet Vehicle</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {vehicles.map((v) => {
              const isSelected = String(v.vehicleId) === String(selectedVehicleId);
              return (
                <div
                  key={v.vehicleId}
                  onClick={() => setSelectedVehicleId(v.vehicleId)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/10 border-blue-500 shadow-md shadow-blue-500/10'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-blue-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {v.registrationNumber}
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                  </div>
                  <h4 className="text-sm font-bold text-white m-0">{v.make} {v.model}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{v.year} • {v.fuelType || 'Petrol'}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select Service Package */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold">
              2
            </div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider m-0">Choose Service Package</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SERVICE_TYPES.map((service) => {
              const isSelected = selectedServiceType === service.id;
              return (
                <div
                  key={service.id}
                  onClick={() => setSelectedServiceType(service.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    isSelected
                      ? 'bg-blue-600/10 border-blue-500 shadow-md shadow-blue-500/10'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400'}`}>
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white m-0">{service.title}</h4>
                      <span className="text-[10px] text-slate-400 font-medium px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                        {service.estTime}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-snug">{service.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Date & Service Bay Slot Selection */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold">
                3
              </div>
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider m-0">Select Date & Time Slot</h2>
                <p className="text-xs text-slate-400 mt-0.5">Slots automatically generated for active service bays</p>
              </div>
            </div>

            {/* Date Input */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-400" />
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-xs text-white rounded-xl py-1.5 px-3 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {slotsLoading ? (
            <LoadingSpinner message="Checking available bay capacity..." size="default" />
          ) : Object.keys(slotsByBay).length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-800 rounded-xl">
              No service slots generated for this date. Try selecting another date.
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(slotsByBay).map(([bayName, baySlots]) => (
                <div key={bayName} className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-blue-400" />
                      {bayName}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {baySlots.filter((s) => s.status === 'AVAILABLE').length} open slots
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                    {baySlots.map((slot) => {
                      const isAvailable = slot.status === 'AVAILABLE';
                      const isSelected = selectedSlotId === slot.slotId;
                      const timeLabel = `${slot.startTime?.substring(0, 5)} - ${slot.endTime?.substring(0, 5)}`;

                      return (
                        <button
                          key={slot.slotId}
                          type="button"
                          disabled={!isAvailable}
                          onClick={() => setSelectedSlotId(slot.slotId)}
                          className={`p-2.5 rounded-xl border text-xs font-medium transition-all text-center flex flex-col items-center justify-center cursor-pointer ${
                            isSelected
                              ? 'bg-blue-600 border-blue-500 text-white font-bold shadow-lg shadow-blue-600/30 ring-2 ring-blue-400/30'
                              : isAvailable
                              ? 'bg-slate-900 border-slate-800 text-slate-200 hover:border-blue-500/50 hover:bg-slate-850'
                              : 'bg-slate-950/40 border-slate-900 text-slate-600 cursor-not-allowed opacity-60'
                          }`}
                        >
                          <span className="font-mono text-xs">{timeLabel}</span>
                          <span className={`text-[10px] mt-1 ${isSelected ? 'text-blue-100 font-semibold' : isAvailable ? 'text-emerald-400' : 'text-slate-600'}`}>
                            {isSelected ? 'Selected' : slot.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step 4: Special Instructions & Notes */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-7 h-7 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold">
              4
            </div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider m-0">
              Diagnostic Notes & Symptoms (Optional)
            </h2>
          </div>

          <textarea
            rows="3"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe any symptoms, unusual noises, warning lights, or specific requests for the technician..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl p-3 text-xs text-white placeholder-slate-600 outline-none"
          ></textarea>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/bookings')}
            className="px-5 py-2.5 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !selectedSlotId}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Reserving Slot & Dispatching...</span>
              </>
            ) : (
              <>
                <span>Confirm Service Appointment</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBooking;
