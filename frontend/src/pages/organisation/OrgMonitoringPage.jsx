import { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import SeverityBadge from '../../components/SeverityBadge';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../services/api';

const SEVERITY_FILTERS = ['All', 'Critical', 'High', 'Medium', 'Low'];

/**
 * Organisation Incident Monitoring page connected to GET /api/incidents and severity filters.
 */
function OrgMonitoringPage() {
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadIncidents() {
      setLoading(true);
      setError('');
      try {
        const endpoint =
          selectedSeverity === 'All'
            ? '/incidents'
            : `/incidents/severity/${selectedSeverity}`;
        const data = await apiRequest(endpoint);
        setIncidents(data.incidents || []);
      } catch (err) {
        setError(err.message || 'Failed to load incidents.');
      } finally {
        setLoading(false);
      }
    }
    loadIncidents();
  }, [selectedSeverity]);

  const columns = [
    { key: 'incidentId', label: 'Incident ID' },
    {
      key: 'citizen',
      label: 'Citizen Info',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>
            {row.citizenId?.fullName || 'Citizen'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
            {row.contactNumber || row.citizenId?.phone}
          </div>
        </div>
      ),
    },
    { key: 'disasterType', label: 'Disaster Type' },
    {
      key: 'severity',
      label: 'Severity',
      render: (row) => <SeverityBadge severity={row.severity} />,
    },
    {
      key: 'location',
      label: 'Location',
      render: (row) => `${row.location} (${row.district})`,
    },
    {
      key: 'reportedDate',
      label: 'Reported Date',
      render: (row) => new Date(row.reportedDate).toLocaleString(),
    },
    {
      key: 'currentStatus',
      label: 'Current Status',
      render: (row) => <StatusBadge status={row.currentStatus} />,
    },
  ];

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Incident Monitoring</h2>
          <p className="panel-subtitle">
            Filter active and historical disaster incidents stored in MySQL.
          </p>
        </div>

        <div className="filter-bar" role="group" aria-label="Filter by severity">
          {SEVERITY_FILTERS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSelectedSeverity(level)}
              className={`filter-pill ${
                selectedSeverity === level ? 'filter-pill--active' : ''
              }`}
            >
              {level}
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
        <LoadingSpinner label="Loading incidents..." />
      ) : (
        <DataTable columns={columns} rows={incidents} />
      )}
    </div>
  );
}

export default OrgMonitoringPage;
