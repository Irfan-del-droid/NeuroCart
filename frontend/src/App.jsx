import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Public pages
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Shop from './pages/Shop';
import NotFound from './pages/NotFound';

// Dashboard pages
import DashboardHome from './pages/dashboard/DashboardHome';
import AddStore from './pages/dashboard/AddStore';
import StoreList from './pages/dashboard/StoreList';
import StoreDetails from './pages/dashboard/StoreDetails';
import AnalyticsPage from './pages/dashboard/AnalyticsPage';
import FatigueInsights from './pages/dashboard/FatigueInsights';
import InterventionSettings from './pages/dashboard/InterventionSettings';
import BillingPage from './pages/dashboard/BillingPage';
import TeamPage from './pages/dashboard/TeamPage';
import ApiKeysPage from './pages/dashboard/ApiKeysPage';
import WebhookSettings from './pages/dashboard/WebhookSettings';
import AccountSettings from './pages/dashboard/AccountSettings';

export default function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/shop" element={<Shop />} />

          {/* SaaS Dashboard Routes */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="stores" element={<StoreList />} />
            <Route path="stores/add" element={<AddStore />} />
            <Route path="stores/:id" element={<StoreDetails />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="fatigue" element={<FatigueInsights />} />
            <Route path="interventions" element={<InterventionSettings />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="api-keys" element={<ApiKeysPage />} />
            <Route path="webhooks" element={<WebhookSettings />} />
            <Route path="settings" element={<AccountSettings />} />
          </Route>

          {/* Legacy dashboard redirect */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardHome />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'rgba(14, 14, 24, 0.95)',
            color: '#e2e2ee',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '10px',
            backdropFilter: 'blur(12px)',
            fontSize: '0.875rem',
          },
          success: { iconTheme: { primary: '#00e5a0', secondary: '#0a0a14' } },
          error: { iconTheme: { primary: '#f43f5e', secondary: '#0a0a14' } },
        }}
      />
    </AuthProvider>
  );
}
