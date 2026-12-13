import ConnectedNotifications from '../../components/ConnectedNotifications';

/**
 * Organisation Notifications page connected to /api/notifications and Socket.IO.
 */
function OrgNotificationsPage() {
  return <ConnectedNotifications />;
}

export default OrgNotificationsPage;
