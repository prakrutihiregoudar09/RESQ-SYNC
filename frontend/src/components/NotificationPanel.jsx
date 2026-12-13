import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import EmptyState from './EmptyState';

/**
 * Displays notifications from the backend with mark-as-read, mark-all-read, and delete actions.
 */
function NotificationPanel({
  notifications = [],
  onMarkRead,
  onMarkAllRead,
  onDelete,
}) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Notifications ({unreadCount} unread)</h3>
          <p className="panel-subtitle">
            Real notifications stored in MySQL and updated via Socket.IO.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onMarkAllRead}
          >
            <CheckCheck size={15} />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Updates from emergency agencies and request changes will appear here."
          icon={Bell}
        />
      ) : (
        <div className="notification-list">
          {notifications.map((item) => {
            const id = item._id || item.id;
            const dateLabel = item.createdDate
              ? new Date(item.createdDate).toLocaleString()
              : item.time || '';

            return (
              <div
                key={id}
                className={`notification-item ${
                  !item.isRead ? 'notification-item--unread' : ''
                }`}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '4px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="badge badge--neutral">
                      {item.notificationType || item.type}
                    </span>
                    {item.isDemo && <span className="badge badge--high">Demo</span>}
                    {!item.isRead && (
                      <span className="badge badge--low">Unread</span>
                    )}
                    <span style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                      {dateLabel}
                    </span>
                  </div>
                  <strong style={{ fontSize: '0.94rem', color: 'var(--navy-dark)' }}>
                    {item.title}
                  </strong>
                  <p
                    style={{
                      fontSize: '0.86rem',
                      color: 'var(--slate-600)',
                      marginTop: '3px',
                    }}
                  >
                    {item.message}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  {!item.isRead && onMarkRead && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onMarkRead(id)}
                    >
                      Mark read
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onDelete(id)}
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={14} color="#C83D43" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default NotificationPanel;
