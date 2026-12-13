import ConnectedNotifications from '../../components/ConnectedNotifications';

/**
 * Citizen Notifications page connected to /api/notifications and Socket.IO.
 */
function CitizenNotificationsPage() {
  return <ConnectedNotifications />;
}

export default CitizenNotificationsPage;
