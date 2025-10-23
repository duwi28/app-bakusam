import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './i18n'; // Import i18n configuration
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DriverTracking from './pages/DriverTracking';
import { 
  Users, 
  Drivers, 
  Passengers, 
  Orders, 
  Payments, 
  PricingZones, 
  SupportTickets, 
  Settings, 
  Reports,
  AnalyticsDashboard,
  NotificationCenter,
  UserManagement,
  PaymentManagement,
  OrderManagement,
  SettingsPage,
  SellerManagement,
  MerchantManagement
} from './pages';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/driver-tracking" element={<DriverTracking />} />
                      <Route path="/analytics" element={<AnalyticsDashboard />} />
                      <Route path="/notifications" element={<NotificationCenter />} />
                      <Route path="/users" element={<UserManagement />} />
                      <Route path="/sellers" element={<SellerManagement />} />
                      <Route path="/merchants" element={<MerchantManagement />} />
                      <Route path="/drivers" element={<Drivers />} />
                      <Route path="/passengers" element={<Passengers />} />
                      <Route path="/orders" element={<OrderManagement />} />
                      <Route path="/payments" element={<PaymentManagement />} />
                      <Route path="/pricing-zones" element={<PricingZones />} />
                      <Route path="/support-tickets" element={<SupportTickets />} />
                      <Route path="/settings" element={<SettingsPage />} />
                      <Route path="/reports" element={<Reports />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;