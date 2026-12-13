import { useCallback, useEffect, useState } from 'react';
import { Check, Eye, MapPin, Trash2, X } from 'lucide-react';
import DataTable from '../../components/DataTable';
import SeverityBadge from '../../components/SeverityBadge';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import MapView from '../../components/MapView';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest, resolveUploadUrl } from '../../services/api';

/**
 * Organisation Reports Management page connected to /api/incidents/* actions.
 */
function OrgReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalContent, setModalContent] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/incidents');
      setReports(data.incidents || []);
    } catch (err) {
      setError(err.message || 'Unable to load citizen reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  async function handleVerify(id) {
    setError('');
    try {
      const data = await apiRequest(`/incidents/${id}/verify`, {
        method: 'PATCH',
      });
      setReports((prev) =>
        prev.map((item) => (item._id === id ? { ...item, ...data.incident } : item)),
      );
    } catch (err) {
      setError(err.message || 'Failed to verify report.');
    }
  }

  async function handleReject(id) {
    setError('');
    try {
      const data = await apiRequest(`/incidents/${id}/reject`, {
        method: 'PATCH',
        body: { reason: 'Rejected during command review' },
      });
      setReports((prev) =>
        prev.map((item) => (item._id === id ? { ...item, ...data.incident } : item)),
      );
    } catch (err) {
      setError(err.message || 'Failed to reject report.');
    }
  }

  async function handleStatusOrPriority(id, updates) {
    setError('');
    try {
      const data = await apiRequest(`/incidents/${id}/status`, {
        method: 'PATCH',
        body: updates,
      });
      setReports((prev) =>
        prev.map((item) => (item._id === id ? { ...item, ...data.incident } : item)),
      );
    } catch (err) {
      setError(err.message || 'Failed to update incident.');
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await apiRequest(`/incidents/${id}`, { method: 'DELETE' });
      setReports((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete incident.');
    }
  }

  const columns = [
    { key: 'incidentId', label: 'Report ID' },
    {
      key: 'summary',
      label: 'Citizen & Type',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>
            {row.citizenId?.fullName || 'Citizen'} &middot; {row.disasterType}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
            {row.location} ({row.district})
          </div>
        </div>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SeverityBadge severity={row.severity} />
          <select
            aria-label={`Assign priority for ${row.incidentId}`}
            className="form-select"
            style={{ width: 'auto', padding: '5px 8px', fontSize: '0.8rem' }}
            value={row.severity}
            onChange={(e) =>
              handleStatusOrPriority(row._id, {
                currentStatus: row.currentStatus,
                severity: e.target.value,
              })
            }
          >
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StatusBadge status={row.currentStatus} />
          <select
            aria-label={`Update status for ${row.incidentId}`}
            className="form-select"
            style={{ width: 'auto', padding: '5px 8px', fontSize: '0.8rem' }}
            value={row.currentStatus}
            onChange={(e) =>
              handleStatusOrPriority(row._id, { currentStatus: e.target.value })
            }
          >
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleVerify(row._id)}
          >
            <Check size={14} />
            <span>Verify</span>
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => handleReject(row._id)}
          >
            <X size={14} />
            <span>Reject</span>
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setModalContent({ type: 'evidence', report: row })}
          >
            <Eye size={14} />
            <span>Evidence</span>
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setModalContent({ type: 'map', report: row })}
          >
            <MapPin size={14} />
            <span>Map</span>
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleDelete(row._id)}
            aria-label={`Delete ${row.incidentId}`}
          >
            <Trash2 size={14} color="#C83D43" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Reports Management</h2>
          <p className="panel-subtitle">
            Review citizen reports, verify or reject submissions, update
            priority/status, and inspect uploaded photos.
          </p>
        </div>
      </div>

      {error && (
        <div style={{ color: 'var(--emergency-red)', marginBottom: '12px' }} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading reports..." />
      ) : (
        <DataTable columns={columns} rows={reports} />
      )}

      <Modal
        isOpen={Boolean(modalContent)}
        title={
          modalContent?.type === 'map'
            ? `Location Preview · ${modalContent?.report.incidentId}`
            : `Report Details & Evidence · ${modalContent?.report.incidentId}`
        }
        onClose={() => setModalContent(null)}
      >
        {modalContent?.type === 'evidence' && (
          <div style={{ display: 'grid', gap: '12px', fontSize: '0.92rem' }}>
            <div>
              <strong>Citizen:</strong>{' '}
              {modalContent.report.citizenId?.fullName || 'Citizen'} (
              {modalContent.report.contactNumber})
            </div>
            <div>
              <strong>Location:</strong> {modalContent.report.location},{' '}
              {modalContent.report.district}
            </div>
            <div>
              <strong>People Affected:</strong>{' '}
              {modalContent.report.peopleAffected}
            </div>
            <div>
              <strong>Required Assistance:</strong>{' '}
              {modalContent.report.requiredAssistance}
            </div>
            <div>
              <strong>Description:</strong> {modalContent.report.description}
            </div>
            <div style={{ display: 'grid', gap: '8px' }}>
              <strong>Uploaded Photos:</strong>
              {modalContent.report.photoPaths?.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
                  {modalContent.report.photoPaths.map((photoPath) => (
                    <img
                      key={photoPath}
                      src={resolveUploadUrl(photoPath)}
                      alt="Uploaded incident evidence"
                      style={{
                        width: '100%',
                        height: '130px',
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--grey-200)',
                      }}
                    />
                  ))}
                </div>
              ) : (
                <span style={{ color: 'var(--slate-500)' }}>
                  No photos uploaded for this report.
                </span>
              )}
            </div>
          </div>
        )}

        {modalContent?.type === 'map' && (
          <MapView
            incidents={[modalContent.report]}
            center={[
              Number(modalContent.report.latitude),
              Number(modalContent.report.longitude),
            ]}
            zoom={12}
            height={320}
          />
        )}
      </Modal>
    </div>
  );
}

export default OrgReportsPage;
