import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import WelcomePage from './pages/WelcomePage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import GreenhousePage from './pages/GreenhousePage';
import NurseryPage from './pages/NurseryPage';
import ColdChainPage from './pages/ColdChainPage';
import ReportsPage from './pages/ReportsPage';
import AlertsPage from './pages/AlertsPage';
import CropGuidePage from './pages/CropGuidePage';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
}

function PublicOrProtectedReport() {
  const { user } = useAuth();
  const params = new URLSearchParams(window.location.search);
  const isPublic = params.get('public') === 'true';

  if (isPublic && !user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <ReportsPage />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Layout>
      <ReportsPage />
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/greenhouse"
            element={
              <ProtectedRoute>
                <GreenhousePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/nursery"
            element={
              <ProtectedRoute>
                <NurseryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crop-guide"
            element={
              <ProtectedRoute>
                <CropGuidePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cold-chain"
            element={
              <ProtectedRoute>
                <ColdChainPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shipments"
            element={
              <ProtectedRoute>
                <ColdChainPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/reports/:shipmentId" element={<PublicOrProtectedReport />} />
          <Route
            path="/alerts"
            element={
              <ProtectedRoute>
                <AlertsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
