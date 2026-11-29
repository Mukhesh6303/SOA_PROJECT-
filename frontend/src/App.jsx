import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Bookings from './pages/Bookings';
import CreateBooking from './pages/CreateBooking';
import BookingDetails from './pages/BookingDetails';
import ServiceRecords from './pages/ServiceRecords';
import Billing from './pages/Billing';
import TechnicianApprovals from './pages/TechnicianApprovals';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

export const App = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Core Platform Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout title="Operational Dashboard" />}>
                <Route path="/dashboard" element={<Dashboard />} />
              </Route>

              <Route element={<AppLayout title="Vehicle Fleet Registry" />}>
                <Route path="/vehicles" element={<Vehicles />} />
              </Route>

              <Route element={<AppLayout title="Service Appointments" />}>
                <Route path="/bookings" element={<Bookings />} />
                <Route path="/bookings/:id" element={<BookingDetails />} />
              </Route>

              <Route element={<AppLayout title="Schedule Service" />}>
                <Route path="/bookings/create" element={<CreateBooking />} />
              </Route>

              <Route element={<AppLayout title="Service & Maintenance Records" />}>
                <Route path="/records" element={<ServiceRecords />} />
              </Route>

              <Route element={<AppLayout title="Invoices & Billing" />}>
                <Route path="/billing" element={<Billing />} />
              </Route>

              <Route element={<AppLayout title="Operator Profile" />}>
                <Route path="/profile" element={<Profile />} />
              </Route>

              {/* Admin Only Route */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route element={<AppLayout title="Technician Administration" />}>
                  <Route path="/admin/technicians" element={<TechnicianApprovals />} />
                </Route>
              </Route>
            </Route>

            {/* Default Route Redirect */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* 404 Catch All */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
