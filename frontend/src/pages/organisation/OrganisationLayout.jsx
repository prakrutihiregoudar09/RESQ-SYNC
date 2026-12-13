import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  ClipboardCheck,
  Compass,
  HandHelping,
  LayoutDashboard,
  Network,
  PackageCheck,
  Settings,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';

const ORG_NAV_ITEMS = [
  { label: 'Dashboard', to: '/organisation/dashboard', icon: LayoutDashboard },
  { label: 'Incident Monitoring', to: '/organisation/monitoring', icon: Activity },
  { label: 'Reports Management', to: '/organisation/reports', icon: ClipboardCheck },
  { label: 'Assistance Requests', to: '/organisation/assistance', icon: HandHelping },
  { label: 'Resource Management', to: '/organisation/resources', icon: PackageCheck },
  { label: 'Multi-Agency Coordination', to: '/organisation/coordination', icon: Network },
  { label: 'Reachability Analysis', to: '/organisation/reachability', icon: Compass },
  { label: 'Analytics', to: '/organisation/analytics', icon: BarChart3 },
  { label: 'Organisation Profile', to: '/organisation/profile', icon: Building2 },
  { label: 'Notifications', to: '/organisation/notifications', icon: Bell },
  { label: 'Settings', to: '/organisation/settings', icon: Settings },
];

/**
 * Separate layout shell for the Organisation Command Centre with a dark navy sidebar.
 */
function OrganisationLayout() {
  return (
    <DashboardLayout
      portalTitle="Command Centre"
      navItems={ORG_NAV_ITEMS}
      notificationsPath="/organisation/notifications"
      darkSidebar
    />
  );
}

export default OrganisationLayout;
