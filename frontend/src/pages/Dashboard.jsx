import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  CalendarCheck,
  Wrench,
  Receipt,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { vehicleApi } from '../api/vehicleApi';
import { bookingApi } from '../api/bookingApi';
import { recordApi } from '../api/recordApi';
import { billingApi } from '../api/billingApi';
import MetricCard from '../components/common/MetricCard';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

export const Dashboard = () => {
  const { user, isAdmin, isTechnician, isCustomer } = useAuth();

  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [records, setRecords] = useState([]);
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Fetch vehicles (for customer and admin)
        if (isCustomer || isAdmin) {
          try {
            const vData = await vehicleApi.getMyVehicles();
            setVehicles(Array.isArray(vData) ? vData : []);
          } catch (e) {
            console.warn('Vehicles fetch error:', e.message);
          }
        }

        // Fetch bookings
        try {
          const bData = isAdmin
            ? await bookingApi.getAllBookings()
            : await bookingApi.getMyBookings();
          setBookings(Array.isArray(bData) ? bData : []);
        } catch (e) {
          console.warn('Bookings fetch error:', e.message);
        }

        // Fetch records
        try {
          let rData = [];
          if (isAdmin) {
            rData = await recordApi.getAllRecords();
          } else if (isTechnician) {
            rData = await recordApi.getTechnicianRecords();
          } else {
            rData = await recordApi.getCustomerRecords();
          }
          setRecords(Array.isArray(rData) ? rData : []);
        } catch (e) {
          console.warn('Records fetch error:', e.message);
        }

        // Fetch invoices
        try {
          const iData = isAdmin
            ? await billingApi.getAllInvoices()
            : await billingApi.getMyInvoices();
          setInvoices(Array.isArray(iData) ? iData : []);
        } catch (e) {
          console.warn('Invoices fetch error:', e.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isAdmin, isTechnician, isCustomer]);

  if (loading) {
    return <LoadingSpinner message="Aggregating platform metrics & telemetry..." size="large" />;
  }

  // Derived metrics
  const totalVehicles = vehicles.length;
  const totalBookings = bookings.length;
  const activeBookings = bookings.filter((b) => ['PENDING', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)).length;
  const completedJobs = records.filter((r) => r.status === 'COMPLETED').length;

  const totalRevenue = invoices.reduce((sum, inv) => {
    const amt = parseFloat(inv.totalAmount || 0);
    return sum + (isNaN(amt) ? 0 : amt);
  }, 0);

  const paidInvoices = invoices.filter((i) => i.paymentStatus === 'PAID').length;

  // Chart: Service Types breakdown
  const serviceTypeCounts = bookings.reduce((acc, b) => {
    const type = b.serviceType || 'Standard Service';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const serviceChartData = Object.entries(serviceTypeCounts).map(([name, count]) => ({
    name,
    count,
  }));

  // Chart: Booking Status Breakdown
  const statusCounts = bookings.reduce((acc, b) => {
    const s = b.status || 'PENDING';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const statusPieData = Object.entries(statusCounts).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    value,
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 border border-slate-800 shadow-xl">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-2">
            Operational Telemetry Active
          </span>
          <h1 className="text-2xl font-extrabold text-white m-0">
            Welcome back, {user?.name || user?.email}!
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isAdmin
              ? 'Administrator Overview – Fleet operations, service bays, technicians & financials.'
              : isTechnician
              ? 'Technician Workspace – Service queue, diagnostic logs & inspection reports.'
              : 'Customer Fleet Portal – Real-time booking schedules, vehicle logs & invoice history.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isCustomer && (
            <Link
              to="/bookings/create"
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Book Service</span>
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin/technicians"
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
            >
              <span>Review Technicians</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(isCustomer || isAdmin) && (
          <MetricCard
            title="Registered Vehicles"
            value={totalVehicles}
            icon={Car}
            subtitle="Fleet assets managed"
            color="blue"
          />
        )}
        <MetricCard
          title="Total Service Bookings"
          value={totalBookings}
          icon={CalendarCheck}
          subtitle={`${activeBookings} active/pending`}
          color="emerald"
        />
        <MetricCard
          title="Completed Services"
          value={completedJobs}
          icon={Wrench}
          subtitle={`${records.length} records logged`}
          color="amber"
        />
        <MetricCard
          title="Invoiced Revenue"
          value={totalRevenue.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
          icon={Receipt}
          subtitle={`${paidInvoices} of ${invoices.length} invoices paid`}
          color="purple"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Service Categories Bar Chart */}
        <div className="lg:col-span-2 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider m-0">Service Category Volume</h3>
              <p className="text-xs text-slate-400 mt-0.5">Distribution across maintenance categories</p>
            </div>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>

          <div className="h-64 w-full">
            {serviceChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#F1F5F9' }}
                    itemStyle={{ color: '#60A5FA' }}
                  />
                  <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No booking telemetry recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Booking Status Pie */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider m-0">Booking Status</h3>
            <p className="text-xs text-slate-400 mt-0.5">Proportion by workflow stage</p>
          </div>

          <div className="flex-1 h-56 w-full flex items-center justify-center">
            {statusPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {statusPieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#F1F5F9' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-500">No status data available</div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80">
            {statusPieData.map((entry, idx) => (
              <div key={entry.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="text-slate-400 truncate">{entry.name}:</span>
                <span className="text-slate-200 font-bold ml-auto">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operational Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Service Bookings */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider m-0">Recent Bookings</h3>
              <p className="text-xs text-slate-400 mt-0.5">Latest service appointments</p>
            </div>
            <Link to="/bookings" className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {bookings.slice(0, 4).map((b) => (
              <div
                key={b.bookingId}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white truncate m-0">{b.serviceType}</p>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {b.vehicleRegistration} • {b.vehicleMakeModel || 'Vehicle'} • Bay {b.bayNumber || '1'}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {b.slotDate} • {b.startTime?.substring(0, 5)} - {b.endTime?.substring(0, 5)}
                  </p>
                </div>
                <Link
                  to={`/bookings/${b.bookingId}`}
                  className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors shrink-0"
                >
                  Details
                </Link>
              </div>
            ))}
            {bookings.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">
                No active bookings recorded.
              </div>
            )}
          </div>
        </div>

        {/* Maintenance Telemetry / Work Orders */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider m-0">Maintenance Telemetry</h3>
              <p className="text-xs text-slate-400 mt-0.5">Work order progress & technician execution</p>
            </div>
            <Link to="/records" className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1">
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {records.slice(0, 4).map((r) => (
              <div
                key={r.recordId}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-colors"
              >
                <div className="min-w-0 flex-1 pr-3">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white truncate m-0">{r.serviceType}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{r.description}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Tech: {r.technicianName || r.mechanic || 'Pending Assignment'}
                  </p>
                </div>
                <Link
                  to="/records"
                  className="px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors shrink-0"
                >
                  Manage
                </Link>
              </div>
            ))}
            {records.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">
                No service work orders logged.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
