import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  Clock,
  PackageCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../../components/StatCard';
import ChartCard from '../../components/ChartCard';
import MapView from '../../components/MapView';
import DataTable from '../../components/DataTable';
import SeverityBadge from '../../components/SeverityBadge';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { apiRequest } from '../../services/api';
import { getSocket } from '../../services/socket';

const SEVERITY_COLORS = {
  Critical: '#C83D43',
  High: '#E6A23C',
  Medium: '#123B5D',
  Low: '#168B80',
};

/**
 * Organisation Command Centre Dashboard connected to /api/analytics, /api/incidents, and /api/resources.
 */
function OrgDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [analyticsRes, incidentsRes, resourcesRes] = await Promise.all([
        apiRequest('/analytics'),
        apiRequest('/incidents'),
        apiRequest('/resources'),
      ]);
      setAnalytics(analyticsRes);
      setIncidents(incidentsRes.incidents || []);
      setResources(resourcesRes.resources || []);
    } catch (err) {
      setError(err.message || 'Unable to load command centre statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('incident:created', loadDashboard);
    return () => socket.off('incident:created', loadDashboard);
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="panel-card">
        <LoadingSpinner label="Loading Command Centre dashboard..." />
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div
        className="panel-card"
        style={{ borderLeft: '4px solid var(--emergency-red)', color: 'var(--emergency-red)' }}
        role="alert"
      >
        <p style={{ marginBottom: '12px', fontWeight: 600 }}>{error}</p>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadDashboard}>
          Retry Connection
        </button>
      </div>
    );
  }

  const summary = analytics?.summary || {
    totalIncidents: 0,
    criticalIncidents: 0,
    pendingReports: 0,
    activeRescueOperations: 0,
    completedOperations: 0,
  };
  const availableResourcesCount = resources.filter(
    (res) => res.availabilityStatus === 'Available',
  ).length;
  const chartByType = analytics?.charts?.incidentsByDisasterType || [];
  const chartBySeverity = analytics?.charts?.incidentsBySeverity || [];
  const chartByDistrict = analytics?.charts?.districtDistribution || [];

  const recentColumns = [
    { key: 'incidentId', label: 'ID' },
    { key: 'disasterType', label: 'Type' },
    {
      key: 'severity',
      label: 'Severity',
      render: (row) => <SeverityBadge severity={row.severity} />,
    },
    { key: 'location', label: 'Location' },
    {
      key: 'currentStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.currentStatus} />,
    },
  ];

  return (
    <div style={{ display: 'grid', gap: '22px' }}>
      {error && (
        <div
          className="panel-card"
          style={{ borderLeft: '4px solid var(--emergency-red)', color: 'var(--emergency-red)' }}
          role="alert"
        >
          {error}
        </div>
      )}

      <section className="stats-grid">
        <StatCard
          label="Total Incidents"
          value={summary.totalIncidents}
          icon={Activity}
          tone="navy"
        />
        <StatCard
          label="Critical Incidents"
          value={summary.criticalIncidents}
          icon={AlertOctagon}
          tone="red"
        />
        <StatCard
          label="Pending Reports"
          value={summary.pendingReports}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Active Rescue Operations"
          value={summary.activeRescueOperations}
          icon={ShieldAlert}
          tone="teal"
        />
        <StatCard
          label="Available Resources"
          value={availableResourcesCount}
          subtext={`${resources.length} total records`}
          icon={PackageCheck}
          tone="teal"
        />
        <StatCard
          label="Completed Operations"
          value={summary.completedOperations}
          icon={CheckCircle2}
          tone="navy"
        />
      </section>

      <div className="grid-2">
        <ChartCard
          title="Incident Distribution by Disaster Type"
          subtitle="Live aggregation from MySQL"
        >
          {chartByType.length === 0 ? (
            <EmptyState title="No incident statistics yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartByType}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce4ec" />
                <XAxis dataKey="name" stroke="#4c6278" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#4c6278" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#123B5D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <section className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Interactive Disaster Map</h3>
            <Link to="/organisation/monitoring" className="btn btn-outline btn-sm">
              Open Monitoring
            </Link>
          </div>
          <MapView incidents={incidents} height={270} />
        </section>
      </div>

      <div className="grid-2">
        <ChartCard
          title="Incidents by Severity"
          subtitle="Severity distribution across reported incidents"
        >
          {chartBySeverity.length === 0 ? (
            <EmptyState title="No severity statistics yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartBySeverity}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={84}
                  label
                >
                  {chartBySeverity.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={SEVERITY_COLORS[entry.name] || '#123B5D'}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="District-Wise Statistics"
          subtitle="Reported incidents grouped by district"
        >
          {chartByDistrict.length === 0 ? (
            <EmptyState title="No district statistics yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartByDistrict}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce4ec" />
                <XAxis dataKey="district" stroke="#4c6278" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#4c6278" fontSize={12} />
                <Tooltip />
                <Bar dataKey="incidents" fill="#168B80" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <section className="panel-card">
        <div className="panel-header">
          <div>
            <h3 className="panel-title">Recent Emergency Reports</h3>
            <p className="panel-subtitle">
              Latest incoming citizen reports stored in MySQL.
            </p>
          </div>
          <Link to="/organisation/reports" className="btn btn-navy btn-sm">
            Manage Reports
          </Link>
        </div>

        <DataTable columns={recentColumns} rows={incidents.slice(0, 8)} />
      </section>
    </div>
  );
}

export default OrgDashboard;
