import React, { useState, useEffect } from 'react';
import { Car, Plus, Search, Trash2, Edit3, Fuel, Calendar, Shield, AlertCircle, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { vehicleApi } from '../api/vehicleApi';
import { useToast } from '../context/ToastContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';

const VEHICLE_TYPES = ['Sedan', 'SUV', 'Truck', 'Van', 'Coupe', 'Hatchback', 'Electric Commercial'];
const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG'];

export const Vehicles = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    registrationNumber: '',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    vehicleType: 'Sedan',
    fuelType: 'Petrol',
  });

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const data = await vehicleApi.getMyVehicles();
      setVehicles(Array.isArray(data) ? data : []);
    } catch (err) {
      showError(err.message || 'Failed to fetch vehicles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const resetForm = () => {
    setFormData({
      registrationNumber: '',
      make: '',
      model: '',
      year: new Date().getFullYear(),
      vehicleType: 'Sedan',
      fuelType: 'Petrol',
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleOpenEdit = (v) => {
    setSelectedVehicle(v);
    setFormData({
      registrationNumber: v.registrationNumber,
      make: v.make,
      model: v.model,
      year: v.year,
      vehicleType: v.vehicleType || 'Sedan',
      fuelType: v.fuelType || 'Petrol',
    });
    setIsEditOpen(true);
  };

  const handleOpenDelete = (v) => {
    setSelectedVehicle(v);
    setIsDeleteOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await vehicleApi.addVehicle({
        ...formData,
        year: parseInt(formData.year, 10),
      });
      showSuccess(`Vehicle ${formData.registrationNumber.toUpperCase()} added successfully.`);
      setIsAddOpen(false);
      resetForm();
      fetchVehicles();
    } catch (err) {
      showError(err.message || 'Failed to register vehicle.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    setActionLoading(true);
    try {
      await vehicleApi.updateVehicle(selectedVehicle.vehicleId, {
        ...formData,
        year: parseInt(formData.year, 10),
      });
      showSuccess('Vehicle updated successfully.');
      setIsEditOpen(false);
      fetchVehicles();
    } catch (err) {
      showError(err.message || 'Failed to update vehicle.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedVehicle) return;
    setActionLoading(true);
    try {
      await vehicleApi.deleteVehicle(selectedVehicle.vehicleId);
      showSuccess('Vehicle removed from fleet registry.');
      setIsDeleteOpen(false);
      fetchVehicles();
    } catch (err) {
      showError(err.message || 'Failed to delete vehicle.');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    const q = searchTerm.toLowerCase();
    return (
      v.registrationNumber?.toLowerCase().includes(q) ||
      v.make?.toLowerCase().includes(q) ||
      v.model?.toLowerCase().includes(q) ||
      v.vehicleType?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white m-0">Vehicle Fleet Registry</h1>
          <p className="text-xs text-slate-400 mt-1">Manage automotive assets, registrations & specs</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Register Vehicle</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <Search className="w-4 h-4 text-slate-500 ml-1" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by registration number, make, model or type..."
          className="w-full bg-transparent text-sm text-white placeholder-slate-500 outline-none"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
          >
            Clear
          </button>
        )}
      </div>

      {/* Vehicle Grid */}
      {loading ? (
        <LoadingSpinner message="Querying fleet registry..." size="large" />
      ) : filteredVehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title={searchTerm ? 'No matching vehicles found' : 'No registered vehicles'}
          description={
            searchTerm
              ? 'Try adjusting your search criteria.'
              : 'Add your vehicle to begin booking service appointments and tracking maintenance.'
          }
          actionText={!searchTerm ? 'Register First Vehicle' : undefined}
          onAction={!searchTerm ? handleOpenAdd : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredVehicles.map((v) => (
            <div
              key={v.vehicleId}
              className="bg-slate-900/80 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 shadow-xl transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                      <Car className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight m-0">
                        {v.make} {v.model}
                      </h3>
                      <p className="text-xs text-slate-400">{v.year} • {v.vehicleType || 'Sedan'}</p>
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono font-bold text-blue-400">
                    {v.registrationNumber}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-5 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Fuel className="w-3.5 h-3.5 text-slate-500" />
                    <span>Fuel: <strong className="text-slate-200">{v.fuelType || 'Petrol'}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Mfg: <strong className="text-slate-200">{v.year}</strong></span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => navigate('/bookings/create', { state: { selectedVehicleId: v.vehicleId } })}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Book Service</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(v)}
                    title="Edit vehicle"
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenDelete(v)}
                    title="Delete vehicle"
                    className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
      <Modal
        isOpen={isAddOpen || isEditOpen}
        onClose={() => {
          setIsAddOpen(false);
          setIsEditOpen(false);
        }}
        title={isAddOpen ? 'Register New Vehicle' : 'Update Vehicle Details'}
        subtitle="Ensure the registration number matches your official vehicle plate"
      >
        <form onSubmit={isAddOpen ? handleAddSubmit : handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Registration Plate Number
            </label>
            <input
              type="text"
              value={formData.registrationNumber}
              onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value.toUpperCase() })}
              placeholder="e.g. AP39EQ1234"
              required
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-sm text-white uppercase font-mono outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Make / Manufacturer
              </label>
              <input
                type="text"
                value={formData.make}
                onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                placeholder="e.g. Toyota"
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Model
              </label>
              <input
                type="text"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                placeholder="e.g. Camry"
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Year
              </label>
              <input
                type="number"
                min="1900"
                max={new Date().getFullYear() + 1}
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Vehicle Type
              </label>
              <select
                value={formData.vehicleType}
                onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-2 text-xs text-white outline-none cursor-pointer"
              >
                {VEHICLE_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-slate-900">{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Fuel Type
              </label>
              <select
                value={formData.fuelType}
                onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-2 text-xs text-white outline-none cursor-pointer"
              >
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f} className="bg-slate-900">{f}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setIsAddOpen(false);
                setIsEditOpen(false);
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer shadow-md shadow-blue-600/20"
            >
              {actionLoading ? 'Saving...' : isAddOpen ? 'Add Vehicle' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Remove Vehicle"
        message={`Are you sure you want to remove ${selectedVehicle?.make} ${selectedVehicle?.model} (${selectedVehicle?.registrationNumber}) from your fleet? Vehicles with active appointments cannot be deleted.`}
        confirmText="Remove Vehicle"
        danger={true}
        loading={actionLoading}
      />
    </div>
  );
};

export default Vehicles;
