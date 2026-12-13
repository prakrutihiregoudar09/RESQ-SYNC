import { useCallback, useEffect, useState } from 'react';
import NotificationPanel from './NotificationPanel';
import LoadingSpinner from './LoadingSpinner';
import { apiRequest } from '../services/api';
import { getSocket } from '../services/socket';

/**
 * Shared live notifications container connected to /api/notifications and Socket.IO.
 */
function ConnectedNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/notifications');
      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNew = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    };
    socket.on('notification:new', handleNew);
    return () => socket.off('notification:new', handleNew);
  }, []);

  async function handleMarkRead(id) {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isRead: true } : item)),
      );
    } catch (err) {
      setError(err.message || 'Could not mark notification as read.');
    }
  }

  async function handleMarkAllRead() {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    } catch (err) {
      setError(err.message || 'Could not mark all notifications as read.');
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/notifications/${id}`, { method: 'DELETE' });
      setNotifications((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete notification.');
    }
  }

  if (loading) {
    return (
      <div className="panel-card">
        <LoadingSpinner label="Loading notifications..." />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {error && (
        <div
          className="panel-card"
          style={{ color: 'var(--emergency-red)' }}
          role="alert"
        >
          {error}
        </div>
      )}
      <NotificationPanel
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default ConnectedNotifications;
