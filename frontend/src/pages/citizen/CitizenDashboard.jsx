import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  HandHelping,
  MapPin,
  PhoneCall,
  Siren,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import AlertCard from '../../components/AlertCard';
import IncidentCard from '../../components/IncidentCard';
import MapView from '../../components/MapView';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/useAuth';
import { apiRequest } from '../../services/api';
import { getSocket } from '../../services/socket';
import { EMERGENCY_HELPLINES } from '../../data/demoData';

/**
 * Citizen Portal Overview Dashboard connected to backend incidents & citizen requests.
 */
function CitizenDashboard() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [incidentsRes, requestsRes, notificationsRes] = await Promise.all([
        apiRequest('/incidents'),
        apiRequest('/requests/my'),
        apiRequest('/notifications'),
      ]);
      setIncidents(incidentsRes.incidents || []);
      setMyRequests(requestsRes.requests || []);
      setNotifications(notificationsRes.notifications || []);
      setUnreadNotifications(notificationsRes.unreadCount || 0);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const refresh = () => loadDashboardData();
    socket.on('request:updated', refresh);
    socket.on('notification:new', refresh);
    return () => {
      socket.off('request:updated', refresh);
      socket.off('notification:new', refresh);
    };
  }, [loadDashboardData]);

  const activeAlerts = incidents.filter(
    (inc) =>
      inc.currentStatus !== 'Rejected' &&
      (inc.verificationStatus === 'Verified' ||
        inc.severity === 'Critical' ||
        inc.severity === 'High'),
  );

  return (
    <div style={{ display: 'grid', gap: '22px' }}>
      <section
        className="panel-card"
        style={{
          backgroundColor: 'var(--navy-dark)',
          color: 'var(--white)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.78rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#5eead4',
              fontWeight: 700,
            }}
          >
            Citizen Safety Overview
          </span>
          <h2 style={{ fontSize: '1.45rem', marginTop: '4px' }}>
            Welcome, {user?.fullName || 'Citizen'}
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '0.92rem', marginTop: '4px' }}>
            District: {user?.district || 'Unspecified'} &middot; Unread
            notifications: {unreadNotifications}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link to="/citizen/report" className="btn btn-danger">
            <Siren size={18} />
            <span>Quick SOS Report</span>
          </Link>
          <Link to="/citizen/assistance" className="btn btn-primary">
            <HandHelping size={18} />
            <span>Request Assistance</span>
          </Link>
        </div>
      </section>

      {error && (
        <div
          className="panel-card"
          style={{ borderLeft: '4px solid var(--emergency-red)', color: 'var(--emergency-red)' }}
          role="alert"
        >
          <p style={{ marginBottom: incidents.length === 0 ? '10px' : 0, fontWeight: 600 }}>
            {error}
          </p>
          {incidents.length === 0 && myRequests.length === 0 && (
            <button type="button" className="btn btn-outline btn-sm" onClick={loadDashboardData}>
              Retry Connection
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="panel-card">
          <LoadingSpinner label="Loading incidents and your requests..." />
        </div>
      ) : error && incidents.length === 0 && myRequests.length === 0 ? null : (
        <>
          <section className="stats-grid">
            <StatCard
              label="Active Incident Alerts"
              value={activeAlerts.length}
              subtext="Verified or high-severity"
              icon={AlertTriangle}
              tone="red"
            />
            <StatCard
              label="Reported Incidents"
              value={incidents.length}
              subtext="Stored in MySQL"
              icon={MapPin}
              tone="amber"
            />
            <StatCard
              label="My Active Requests"
              value={
                myRequests.filter((r) => r.currentStatus !== 'Request Completed')
                  .length
              }
              subtext={`${myRequests.length} total submitted`}
              icon={HandHelping}
              tone="teal"
            />
            <StatCard
              label="National Emergency"
              value="112"
              subtext="24/7 Toll-Free Helpline"
              icon={PhoneCall}
              tone="navy"
            />
          </section>

          <div className="grid-2">
            <section className="panel-card">
              <div className="panel-header">
                <h3 className="panel-title">Disaster Advisories</h3>
                <Link to="/citizen/alerts" className="btn btn-outline btn-sm">
                  View All
                </Link>
              </div>
              {activeAlerts.length === 0 ? (
                <EmptyState title="No active incident advisories" />
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {activeAlerts.slice(0, 2).map((alert) => (
                    <AlertCard key={alert._id} alert={alert} />
                  ))}
                </div>
              )}
            </section>

            <section className="panel-card">
              <div className="panel-header">
                <h3 className="panel-title">Emergency Helpline Information</h3>
              </div>
              <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
                {EMERGENCY_HELPLINES.map((line) => (
                  <div
                    key={line.number}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '11px 14px',
                      backgroundColor: 'var(--bg-light)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--grey-200)',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {line.label}
                    </span>
                    <strong
                      style={{
                        color: 'var(--emergency-red)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '1rem',
                      }}
                    >
                      {line.number}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="panel-header" style={{ marginBottom: '10px' }}>
                <h3 className="panel-title">My Active Assistance Requests</h3>
                <Link to="/citizen/track" className="btn btn-outline btn-sm">
                  Track Timeline
                </Link>
              </div>
              {myRequests.length === 0 ? (
                <EmptyState
                  title="No assistance requests submitted"
                  description="Use Request Assistance if you need rescue, food, water, or medical support."
                />
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {myRequests.slice(0, 3).map((req) => (
                    <div
                      key={req._id}
                      style={{
                        padding: '12px',
                        border: '1px solid var(--grey-200)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.9rem' }}>
                          {req.requestId} &middot; {req.requestCategory}
                        </strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)' }}>
                          {req.assignedOrganisation?.organisationName ||
                            'Awaiting organisation assignment'}{' '}
                          &middot; Stage {req.stageHistory?.length || 1}/8
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <SeverityBadge severity={req.urgency} />
                        <StatusBadge status={req.currentStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="grid-2">
            <section className="panel-card">
              <div className="panel-header">
                <h3 className="panel-title">Nearby & Recent Incidents</h3>
                <Link to="/citizen/map" className="btn btn-outline btn-sm">
                  Full Map
                </Link>
              </div>
              {incidents.length === 0 ? (
                <EmptyState title="No incidents reported yet" />
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {incidents.slice(0, 3).map((incident) => (
                    <IncidentCard key={incident._id} incident={incident} />
                  ))}
                </div>
              )}
            </section>

            <section className="panel-card">
              <div className="panel-header">
                <h3 className="panel-title">Interactive Disaster Map</h3>
                <span className="badge badge--neutral">Backend Coordinates</span>
              </div>
              <MapView incidents={incidents} height={300} />
            </section>
          </div>

          <section className="panel-card">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">
                  Recent Notifications ({unreadNotifications} unread)
                </h3>
                <p className="panel-subtitle">
                  Latest alerts and request progress updates from MySQL.
                </p>
              </div>
              <Link to="/citizen/notifications" className="btn btn-outline btn-sm">
                View All Notifications
              </Link>
            </div>
            {notifications.length === 0 ? (
              <EmptyState title="No notifications yet" />
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {notifications.slice(0, 4).map((item) => (
                  <div
                    key={item._id || item.id}
                    style={{
                      padding: '12px 14px',
                      border: '1px solid var(--grey-200)',
                      borderLeft: !item.isRead
                        ? '4px solid var(--teal)'
                        : '1px solid var(--grey-200)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' }}>
                        <span className="badge badge--neutral">{item.notificationType}</span>
                        {item.isDemo && <span className="badge badge--high">Demo</span>}
                        {!item.isRead && <span className="badge badge--low">Unread</span>}
                      </div>
                      <strong style={{ fontSize: '0.9rem' }}>{item.title}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--slate-600)' }}>
                        {item.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default CitizenDashboard;
