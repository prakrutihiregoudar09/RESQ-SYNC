import {
  AlertTriangle,
  Bell,
  BookOpen,
  ClipboardList,
  HandHelping,
  LayoutDashboard,
  Map,
  Settings,
  Siren,
  User,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';

const CITIZEN_NAV_ITEMS = [
  { label: 'Dashboard', to: '/citizen/dashboard', icon: LayoutDashboard },
  { label: 'Disaster Alerts', to: '/citizen/alerts', icon: AlertTriangle },
  { label: 'Disaster Map', to: '/citizen/map', icon: Map },
  { label: 'Emergency Reporting', to: '/citizen/report', icon: Siren },
  { label: 'Request Assistance', to: '/citizen/assistance', icon: HandHelping },
  { label: 'Track Request', to: '/citizen/track', icon: ClipboardList },
  { label: 'Safety Guidelines', to: '/citizen/safety', icon: BookOpen },
  { label: 'Profile', to: '/citizen/profile', icon: User },
  { label: 'Notifications', to: '/citizen/notifications', icon: Bell },
  { label: 'Settings', to: '/citizen/settings', icon: Settings },
];

/**
 * Separate layout shell for the Citizen Portal with its own dedicated sidebar.
 */
function CitizenLayout() {
  return (
    <DashboardLayout
      portalTitle="Citizen Portal"
      navItems={CITIZEN_NAV_ITEMS}
      notificationsPath="/citizen/notifications"
      darkSidebar={false}
    />
  );
}

export default CitizenLayout;
