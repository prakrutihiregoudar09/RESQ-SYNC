import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Public & Authentication Pages
import LandingPage from './pages/LandingPage';
import PortalSelectionPage from './pages/PortalSelectionPage';
import CitizenLoginPage from './pages/CitizenLoginPage';
import CitizenRegisterPage from './pages/CitizenRegisterPage';
import OrganisationLoginPage from './pages/OrganisationLoginPage';
import OrganisationRegisterPage from './pages/OrganisationRegisterPage';

// Citizen Portal Pages
import CitizenLayout from './pages/citizen/CitizenLayout';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import CitizenAlertsPage from './pages/citizen/CitizenAlertsPage';
import CitizenMapPage from './pages/citizen/CitizenMapPage';
import CitizenReportPage from './pages/citizen/CitizenReportPage';
import CitizenAssistancePage from './pages/citizen/CitizenAssistancePage';
import CitizenTrackPage from './pages/citizen/CitizenTrackPage';
import CitizenSafetyPage from './pages/citizen/CitizenSafetyPage';
import CitizenProfilePage from './pages/citizen/CitizenProfilePage';
import CitizenNotificationsPage from './pages/citizen/CitizenNotificationsPage';
import CitizenSettingsPage from './pages/citizen/CitizenSettingsPage';

// Organisation Command Centre Pages
import OrganisationLayout from './pages/organisation/OrganisationLayout';
import OrgDashboard from './pages/organisation/OrgDashboard';
import OrgMonitoringPage from './pages/organisation/OrgMonitoringPage';
import OrgReportsPage from './pages/organisation/OrgReportsPage';
import OrgAssistancePage from './pages/organisation/OrgAssistancePage';
import OrgResourcesPage from './pages/organisation/OrgResourcesPage';
import OrgCoordinationPage from './pages/organisation/OrgCoordinationPage';
import OrgReachabilityPage from './pages/organisation/OrgReachabilityPage';
import OrgAnalyticsPage from './pages/organisation/OrgAnalyticsPage';
import OrgProfilePage from './pages/organisation/OrgProfilePage';
import OrgNotificationsPage from './pages/organisation/OrgNotificationsPage';
import OrgSettingsPage from './pages/organisation/OrgSettingsPage';

/**
 * Root application router organizing Public, Citizen, and Organisation routes.
 */
function App() {
  return (
    <Routes>
      {/* Public & Auth Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/portals" element={<PortalSelectionPage />} />
      <Route path="/citizen-login" element={<CitizenLoginPage />} />
      <Route path="/citizen-register" element={<CitizenRegisterPage />} />
      <Route path="/organisation-login" element={<OrganisationLoginPage />} />
      <Route path="/organisation-register" element={<OrganisationRegisterPage />} />

      {/* Protected Citizen Portal Routes */}
      <Route
        path="/citizen"
        element={
          <ProtectedRoute allowedRole="citizen" redirectTo="/citizen-login">
            <CitizenLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/citizen/dashboard" replace />} />
        <Route path="dashboard" element={<CitizenDashboard />} />
        <Route path="alerts" element={<CitizenAlertsPage />} />
        <Route path="map" element={<CitizenMapPage />} />
        <Route path="report" element={<CitizenReportPage />} />
        <Route path="assistance" element={<CitizenAssistancePage />} />
        <Route path="track" element={<CitizenTrackPage />} />
        <Route path="safety" element={<CitizenSafetyPage />} />
        <Route path="profile" element={<CitizenProfilePage />} />
        <Route path="notifications" element={<CitizenNotificationsPage />} />
        <Route path="settings" element={<CitizenSettingsPage />} />
      </Route>

      {/* Protected Organisation Command Centre Routes */}
      <Route
        path="/organisation"
        element={
          <ProtectedRoute
            allowedRole="organisation"
            redirectTo="/organisation-login"
          >
            <OrganisationLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/organisation/dashboard" replace />} />
        <Route path="dashboard" element={<OrgDashboard />} />
        <Route path="monitoring" element={<OrgMonitoringPage />} />
        <Route path="reports" element={<OrgReportsPage />} />
        <Route path="assistance" element={<OrgAssistancePage />} />
        <Route path="resources" element={<OrgResourcesPage />} />
        <Route path="coordination" element={<OrgCoordinationPage />} />
        <Route path="reachability" element={<OrgReachabilityPage />} />
        <Route path="analytics" element={<OrgAnalyticsPage />} />
        <Route path="profile" element={<OrgProfilePage />} />
        <Route path="notifications" element={<OrgNotificationsPage />} />
        <Route path="settings" element={<OrgSettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
