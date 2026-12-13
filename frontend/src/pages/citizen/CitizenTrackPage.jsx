import { useCallback, useEffect, useState } from 'react';
import Timeline from '../../components/Timeline';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { apiRequest } from '../../services/api';
import { getSocket } from '../../services/socket';

/**
 * Citizen Track Request page connected to GET /api/requests/my and GET /api/requests/:id/track.
 */
function CitizenTrackPage() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMyRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/requests/my');
      const list = data.requests || [];
      setRequests(list);
      if (list.length > 0) {
        setSelectedId((prev) =>
          prev && list.some((r) => r._id === prev) ? prev : list[0]._id,
        );
      }
    } catch (err) {
      setError(err.message || 'Unable to load your assistance requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTracking = useCallback(async (requestMongoId) => {
    if (!requestMongoId) return;
    try {
      const data = await apiRequest(`/requests/${requestMongoId}/track`);
      setTracking(data.tracking);
    } catch (err) {
      setError(err.message || 'Unable to load tracking timeline.');
    }
  }, []);

  useEffect(() => {
    loadMyRequests();
  }, [loadMyRequests]);

  useEffect(() => {
    if (selectedId) {
      loadTracking(selectedId);
    }
  }, [selectedId, loadTracking]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onUpdated = () => {
      loadMyRequests();
      if (selectedId) loadTracking(selectedId);
    };
    socket.on('request:updated', onUpdated);
    return () => socket.off('request:updated', onUpdated);
  }, [selectedId, loadMyRequests, loadTracking]);

  const selectedRequest = requests.find((r) => r._id === selectedId);

  if (loading) {
    return (
      <div className="panel-card">
        <LoadingSpinner label="Loading your assistance requests..." />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Track Assistance Request</h2>
            <p className="panel-subtitle">
              View live 8-stage progress stored in MySQL for your submitted
              assistance requests.
            </p>
          </div>
        </div>

        {error && (
          <div style={{ color: 'var(--emergency-red)', marginBottom: '12px' }} role="alert">
            {error}
          </div>
        )}

        {requests.length === 0 ? (
          <EmptyState
            title="No assistance requests to track"
            description="Submit a request on the Request Assistance page to monitor its 8-stage progress here."
          />
        ) : (
          <div className="filter-bar">
            {requests.map((req) => (
              <button
                key={req._id}
                type="button"
                onClick={() => setSelectedId(req._id)}
                className={`filter-pill ${
                  selectedId === req._id ? 'filter-pill--active' : ''
                }`}
              >
                {req.requestId} ({req.requestCategory})
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedRequest && tracking && (
        <div className="grid-2">
          <div
            className="panel-card"
            style={{ display: 'grid', gap: '14px', alignContent: 'start' }}
          >
            <div className="panel-header" style={{ marginBottom: '4px' }}>
              <h3 className="panel-title">Request Summary</h3>
              <StatusBadge status={tracking.currentStatus} />
            </div>

            <div style={{ display: 'grid', gap: '10px', fontSize: '0.92rem' }}>
              <div>
                <strong>Request ID:</strong> {tracking.requestId}
              </div>
              <div>
                <strong>Category:</strong> {tracking.requestCategory}
              </div>
              <div>
                <strong>Urgency:</strong>{' '}
                <SeverityBadge severity={selectedRequest.urgency} />
              </div>
              <div>
                <strong>Assigned Organisation:</strong>{' '}
                {tracking.assignedOrganisation?.organisationName ||
                  'Not yet assigned'}
              </div>
              <div>
                <strong>Location:</strong> {selectedRequest.location}
              </div>
              <div>
                <strong>Current Status:</strong> {tracking.currentStatus}
              </div>
              <div>
                <strong>Details:</strong> {selectedRequest.description}
              </div>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-header">
              <h3 className="panel-title">Eight-Stage Tracking Timeline</h3>
            </div>
            <Timeline
              stages={tracking.stages}
              currentStageIndex={tracking.currentStageIndex}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default CitizenTrackPage;
