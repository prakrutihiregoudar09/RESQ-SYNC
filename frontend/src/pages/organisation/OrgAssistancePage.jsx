import { useCallback, useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import SeverityBadge from '../../components/SeverityBadge';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../services/api';

const CATEGORIES = [
  'All',
  'Rescue',
  'Medical assistance',
  'Drinking water',
  'Food',
  'Shelter',
  'Transportation',
  'Other assistance',
];

const STAGES = [
  'Request Submitted',
  'Report Received',
  'Verification',
  'Organisation Assigned',
  'Team Dispatched',
  'Team Arrived',
  'Assistance Provided',
  'Request Completed',
];

/**
 * Organisation Assistance Requests page connected to /api/requests and /api/organisations.
 */
function OrgAssistancePage() {
  const [requests, setRequests] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint =
        categoryFilter === 'All'
          ? '/requests'
          : `/requests?category=${encodeURIComponent(categoryFilter)}`;

      const [reqData, orgData] = await Promise.all([
        apiRequest(endpoint),
        apiRequest('/organisations'),
      ]);
      setRequests(reqData.requests || []);
      setOrganisations(orgData.organisations || []);
    } catch (err) {
      setError(err.message || 'Unable to load assistance requests.');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAssignOrg(requestId, organisationId) {
    if (!organisationId) return;
    setError('');
    try {
      await apiRequest(`/requests/${requestId}/assign`, {
        method: 'PATCH',
        body: { organisationId },
      });
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to assign organisation.');
    }
  }

  async function handleStatusChange(requestId, currentStatus) {
    setError('');
    try {
      await apiRequest(`/requests/${requestId}/status`, {
        method: 'PATCH',
        body: { currentStatus },
      });
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to update request status.');
    }
  }

  const columns = [
    { key: 'requestId', label: 'Request ID' },
    {
      key: 'citizen',
      label: 'Citizen & Location',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>
            {row.citizenId?.fullName || 'Citizen'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
            {row.location}
          </div>
        </div>
      ),
    },
    { key: 'requestCategory', label: 'Category' },
    {
      key: 'urgency',
      label: 'Urgency',
      render: (row) => <SeverityBadge severity={row.urgency} />,
    },
    {
      key: 'team',
      label: 'Assign Organisation',
      render: (row) => (
        <select
          aria-label={`Assign organisation for ${row.requestId}`}
          className="form-select"
          style={{ fontSize: '0.82rem', padding: '6px 8px' }}
          value={row.assignedOrganisation?._id || ''}
          onChange={(e) => handleAssignOrg(row._id, e.target.value)}
        >
          <option value="">Select organisation...</option>
          {organisations.map((org) => (
            <option key={org._id} value={org._id}>
              {org.organisationName}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'status',
      label: 'Stage Progress',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StatusBadge status={row.currentStatus} />
          <select
            aria-label={`Update status for ${row.requestId}`}
            className="form-select"
            style={{ width: 'auto', fontSize: '0.82rem', padding: '6px 8px' }}
            value={row.currentStatus}
            onChange={(e) => handleStatusChange(row._id, e.target.value)}
          >
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {stage}
              </option>
            ))}
          </select>
        </div>
      ),
    },
  ];

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Assistance Requests</h2>
          <p className="panel-subtitle">
            Assign response organisations and update the 8-stage progress stored
            in MySQL.
          </p>
        </div>

        <div className="filter-bar">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setCategoryFilter(category)}
              className={`filter-pill ${
                categoryFilter === category ? 'filter-pill--active' : ''
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div style={{ color: 'var(--emergency-red)', marginBottom: '12px' }} role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading assistance requests..." />
      ) : (
        <DataTable columns={columns} rows={requests} />
      )}
    </div>
  );
}

export default OrgAssistancePage;
