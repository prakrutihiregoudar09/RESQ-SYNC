import { useEffect, useState } from 'react';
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
import { Activity, AlertOctagon, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import ChartCard from '../../components/ChartCard';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { apiRequest } from '../../services/api';

const SEVERITY_COLORS = {
  Critical: '#C83D43',
  High: '#E6A23C',
  Medium: '#123B5D',
  Low: '#168B80',
};

/**
 * Organisation Analytics dashboard connected to GET /api/analytics.
 */
function OrgAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/analytics');
        setAnalytics(data);
      } catch (err) {
        setError(err.message || 'Unable to load analytics.');
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="panel-card">
        <LoadingSpinner label="Loading backend analytics..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel-card" style={{ color: 'var(--emergency-red)' }} role="alert">
        {error}
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const charts = analytics?.charts || {};
  const byType = charts.incidentsByDisasterType || [];
  const bySeverity = charts.incidentsBySeverity || [];
  const byDistrict = charts.districtDistribution || [];
  const resourceAvailability = charts.resourceAvailability || [];

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      <section className="stats-grid">
        <StatCard label="Total Incidents" value={summary.totalIncidents || 0} icon={Activity} tone="navy" />
        <StatCard label="Critical Incidents" value={summary.criticalIncidents || 0} icon={AlertOctagon} tone="red" />
        <StatCard label="Pending Reports" value={summary.pendingReports || 0} icon={Clock} tone="amber" />
        <StatCard label="Active Rescue Ops" value={summary.activeRescueOperations || 0} icon={ShieldAlert} tone="teal" />
        <StatCard label="Completed Ops" value={summary.completedOperations || 0} icon={CheckCircle2} tone="navy" />
      </section>

      <div className="grid-2">
        <ChartCard
          title="Incidents by Disaster Type"
          subtitle="Aggregated from MySQL incidents"
        >
          {byType.length === 0 ? (
            <EmptyState title="No incident data yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byType}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce4ec" />
                <XAxis dataKey="name" stroke="#4c6278" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#4c6278" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#123B5D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Incidents by Severity"
          subtitle="Proportional severity breakdown"
        >
          {bySeverity.length === 0 ? (
            <EmptyState title="No severity data yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bySeverity}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={88}
                  label
                >
                  {bySeverity.map((entry) => (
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
          title="District-Wise Distribution"
          subtitle="Reported incidents across districts"
        >
          {byDistrict.length === 0 ? (
            <EmptyState title="No district data yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byDistrict}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce4ec" />
                <XAxis dataKey="district" stroke="#4c6278" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#4c6278" fontSize={12} />
                <Tooltip />
                <Bar dataKey="incidents" fill="#168B80" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Resource Availability"
          subtitle="Total vs. available quantity by category"
        >
          {resourceAvailability.length === 0 ? (
            <EmptyState title="No resource inventory data yet" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resourceAvailability}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce4ec" />
                <XAxis dataKey="category" stroke="#4c6278" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#4c6278" fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="totalQuantity" name="Total" fill="#123B5D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="availableQuantity" name="Available" fill="#168B80" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

export default OrgAnalyticsPage;
