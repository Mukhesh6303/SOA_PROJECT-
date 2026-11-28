import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Receipt,
  Search,
  Plus,
  CreditCard,
  Printer,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  Calendar,
  DollarSign,
  Car,
} from 'lucide-react';
import { billingApi } from '../api/billingApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';

export const Billing = () => {
  const location = useLocation();
  const { user, isAdmin, isTechnician } = useAuth();
  const { showSuccess, showError } = useToast();

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Generate Invoice Modal
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [genBookingId, setGenBookingId] = useState(location.state?.bookingId || '');
  const [genCustomerId, setGenCustomerId] = useState(user?.userId || '');
  const [genVehicleId, setGenVehicleId] = useState(location.state?.vehicleId || '');
  const [serviceCharge, setServiceCharge] = useState('120.00');
  const [partsCharge, setPartsCharge] = useState('85.00');
  const [tax, setTax] = useState('16.40');
  const [discount, setDiscount] = useState('0.00');
  const [genLoading, setGenLoading] = useState(false);

  // Invoice Receipt Modal
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const data = isAdmin ? await billingApi.getAllInvoices() : await billingApi.getMyInvoices();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      showError(err.message || 'Failed to fetch invoices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
    if (location.state?.bookingId) {
      setIsGenerateOpen(true);
    }
  }, [isAdmin]);

  const calculatedTotal = (
    parseFloat(serviceCharge || 0) +
    parseFloat(partsCharge || 0) +
    parseFloat(tax || 0) -
    parseFloat(discount || 0)
  ).toFixed(2);

  const handleGenerateSubmit = async (e) => {
    e.preventDefault();
    if (!genBookingId) {
      showError('Booking ID is required.');
      return;
    }

    setGenLoading(true);
    try {
      const payload = {
        bookingId: Number(genBookingId),
        customerId: Number(genCustomerId || user?.userId || 1),
        vehicleId: Number(genVehicleId || 1),
        serviceCharge: parseFloat(serviceCharge || 0),
        partsCharge: parseFloat(partsCharge || 0),
        tax: parseFloat(tax || 0),
        discount: parseFloat(discount || 0),
        totalAmount: parseFloat(calculatedTotal),
        paymentStatus: 'PENDING',
      };

      const res = await billingApi.createInvoice(payload);
      showSuccess(`Invoice #${res.invoiceId} generated successfully!`);
      setIsGenerateOpen(false);
      fetchInvoices();
    } catch (err) {
      showError(err.message || 'Failed to generate invoice.');
    } finally {
      setGenLoading(false);
    }
  };

  const handlePayInvoice = async (invoiceId) => {
    try {
      await billingApi.payInvoice(invoiceId);
      showSuccess(`Invoice #${invoiceId} settled and marked PAID.`);
      fetchInvoices();
      if (selectedReceipt && selectedReceipt.invoiceId === invoiceId) {
        setSelectedReceipt({ ...selectedReceipt, paymentStatus: 'PAID' });
      }
    } catch (err) {
      showError(err.message || 'Failed to process payment.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredInvoices = invoices.filter((i) => {
    const matchesSearch =
      String(i.invoiceId).includes(searchTerm) ||
      String(i.bookingId).includes(searchTerm) ||
      String(i.totalAmount).includes(searchTerm);

    const matchesStatus = statusFilter === 'ALL' || i.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white m-0">Invoices & Billing Operations</h1>
          <p className="text-xs text-slate-400 mt-1">
            Settlement records, parts & labor invoicing, and payment transaction tracking
          </p>
        </div>

        {(isAdmin || isTechnician) && (
          <button
            onClick={() => setIsGenerateOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Service Invoice</span>
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 flex-1">
          <Search className="w-4 h-4 text-slate-500 ml-1" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by invoice number, booking reference or amount..."
            className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-1">
          {['ALL', 'PENDING', 'PAID', 'CANCELLED'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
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

      {/* Invoice Table */}
      {loading ? (
        <LoadingSpinner message="Loading financial records..." size="large" />
      ) : filteredInvoices.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={searchTerm || statusFilter !== 'ALL' ? 'No matching invoices' : 'No invoices generated yet'}
          description={
            searchTerm || statusFilter !== 'ALL'
              ? 'Try adjusting your search criteria.'
              : 'Invoices are issued following the completion of service work orders.'
          }
          actionText={isAdmin || isTechnician ? 'Generate Invoice' : undefined}
          onAction={isAdmin || isTechnician ? () => setIsGenerateOpen(true) : undefined}
        />
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Labor Charge</th>
                  <th className="py-3 px-4">Parts & Tax</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredInvoices.map((inv) => {
                  const isPending = inv.paymentStatus === 'PENDING';
                  return (
                    <tr key={inv.invoiceId} className="hover:bg-slate-850/50 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-400">
                        INV-{String(inv.invoiceId).padStart(5, '0')}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        #{inv.bookingId}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-mono">
                        ₹{Number(inv.serviceCharge || 0).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 font-mono">
                        ₹{(Number(inv.partsCharge || 0) + Number(inv.tax || 0)).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white text-sm">
                        ₹{Number(inv.totalAmount || 0).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {inv.invoiceDate ? new Date(inv.invoiceDate).toLocaleDateString() : 'Today'}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={inv.paymentStatus} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedReceipt(inv)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg transition-colors cursor-pointer"
                            title="View Receipt"
                          >
                            <Receipt className="w-3.5 h-3.5 text-blue-400" />
                            <span>Receipt</span>
                          </button>

                          {isPending && (
                            <button
                              onClick={() => handlePayInvoice(inv.invoiceId)}
                              className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 hover:text-emerald-300 text-xs font-semibold rounded-lg border border-emerald-500/20 transition-colors cursor-pointer"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Settle</span>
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

      {/* Generate Invoice Modal */}
      <Modal
        isOpen={isGenerateOpen}
        onClose={() => setIsGenerateOpen(false)}
        title="Generate Service Invoice"
        subtitle="Itemize service labor, parts charges, taxes and applicable discounts"
      >
        <form onSubmit={handleGenerateSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Booking ID Reference *
              </label>
              <input
                type="number"
                value={genBookingId}
                onChange={(e) => setGenBookingId(e.target.value)}
                placeholder="e.g. 1"
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Vehicle ID
              </label>
              <input
                type="number"
                value={genVehicleId}
                onChange={(e) => setGenVehicleId(e.target.value)}
                placeholder="e.g. 1"
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Service / Labor Charge (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={serviceCharge}
                onChange={(e) => setServiceCharge(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Parts & Materials (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={partsCharge}
                onChange={(e) => setPartsCharge(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Taxes / GST (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Promotional Discount (₹)
              </label>
              <input
                type="number"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
            </div>
          </div>

          {/* Real-time Calculation Summary */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total Invoiced Amount:</span>
            <span className="text-lg font-bold font-mono text-emerald-400">₹{calculatedTotal}</span>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsGenerateOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={genLoading}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors cursor-pointer shadow-md shadow-blue-600/20"
            >
              {genLoading ? 'Issuing Invoice...' : 'Generate & Issue Invoice'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Receipt Modal */}
      {selectedReceipt && (
        <Modal
          isOpen={Boolean(selectedReceipt)}
          onClose={() => setSelectedReceipt(null)}
          title={`Invoice Receipt #INV-${String(selectedReceipt.invoiceId).padStart(5, '0')}`}
          subtitle="PrecisionAuto Automotive Fleet Service Invoice"
          maxWidth="max-w-xl"
        >
          <div className="space-y-6 printable-area bg-slate-950 p-6 rounded-xl border border-slate-800 text-xs">
            {/* Invoice Top Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-extrabold text-white uppercase tracking-wider m-0">
                  Precision<span className="text-blue-500">Auto</span> Operations
                </h2>
                <p className="text-slate-400 text-[11px] mt-0.5">High Performance Fleet Maintenance & Service</p>
                <p className="text-slate-500 text-[10px]">Tax ID: 8829-US-FLEET-2026</p>
              </div>
              <div className="text-right">
                <StatusBadge status={selectedReceipt.paymentStatus} />
                <p className="font-mono text-slate-400 mt-2">
                  Date: {selectedReceipt.invoiceDate ? new Date(selectedReceipt.invoiceDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>

            {/* Reference info */}
            <div className="grid grid-cols-2 gap-4 text-slate-300">
              <div>
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block">Service Reference</span>
                <p className="font-bold text-white mt-0.5 font-mono">Booking Ref #{selectedReceipt.bookingId}</p>
                <p className="text-slate-400">Vehicle Asset ID: #{selectedReceipt.vehicleId}</p>
              </div>
              <div className="text-right">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block">Customer ID</span>
                <p className="font-bold text-white mt-0.5 font-mono">#{selectedReceipt.customerId}</p>
              </div>
            </div>

            {/* Line items table */}
            <div className="border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Item Description</th>
                    <th className="p-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  <tr>
                    <td className="p-2.5 text-slate-200">Scheduled Service Labor & Inspection</td>
                    <td className="p-2.5 text-right text-slate-200">
                      ₹{Number(selectedReceipt.serviceCharge || 0).toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-slate-200">Replacement Parts, Filters & Fluids</td>
                    <td className="p-2.5 text-right text-slate-200">
                      ₹{Number(selectedReceipt.partsCharge || 0).toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-slate-400">Applicable Taxes (Sales & State)</td>
                    <td className="p-2.5 text-right text-slate-400">
                      ₹{Number(selectedReceipt.tax || 0).toFixed(2)}
                    </td>
                  </tr>
                  {Number(selectedReceipt.discount || 0) > 0 && (
                    <tr>
                      <td className="p-2.5 text-emerald-400">Promotional Fleet Discount</td>
                      <td className="p-2.5 text-right text-emerald-400">
                        -₹{Number(selectedReceipt.discount).toFixed(2)}
                      </td>
                    </tr>
                  )}
                  <tr className="bg-slate-900/90 font-bold text-white text-sm">
                    <td className="p-3">Total Amount Due</td>
                    <td className="p-3 text-right text-emerald-400">
                      ₹{Number(selectedReceipt.totalAmount || 0).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Receipt Footer Actions */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between no-print">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
              </div>

              {selectedReceipt.paymentStatus === 'PENDING' && (
                <button
                  type="button"
                  onClick={() => handlePayInvoice(selectedReceipt.invoiceId)}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Complete Payment</span>
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Billing;
