import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import SeverityBadge from '../../components/SeverityBadge';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { apiRequest } from '../../services/api';

/**
 * Multi-Agency Coordination page connected to /api/coordination/*.
 */
function OrgCoordinationPage() {
  const [organisations, setOrganisations] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sharedRequests, setSharedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTask, setNewTask] = useState({
    taskTitle: '',
    assignedOrganisation: '',
    priority: 'High',
  });

  const loadCoordinationData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [orgsRes, tasksRes, sharedRes] = await Promise.all([
        apiRequest('/coordination/organisations'),
        apiRequest('/coordination/tasks'),
        apiRequest('/coordination/shared-requests'),
      ]);
      const orgList = orgsRes.organisations || [];
      setOrganisations(orgList);
      setTasks(tasksRes.tasks || []);
      setSharedRequests(sharedRes.sharedRequests || []);

      if (orgList.length > 0) {
        setNewTask((prev) => ({
          ...prev,
          assignedOrganisation: prev.assignedOrganisation || orgList[0]._id,
        }));
      }
    } catch (err) {
      setError(err.message || 'Unable to load multi-agency coordination data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoordinationData();
  }, [loadCoordinationData]);

  async function handleCreateTask(event) {
    event.preventDefault();
    if (!newTask.taskTitle.trim() || !newTask.assignedOrganisation) {
      setError('Please enter a task title and select an organisation.');
      return;
    }

    setError('');
    try {
      await apiRequest('/coordination/tasks', {
        method: 'POST',
        body: {
          taskTitle: newTask.taskTitle.trim(),
          assignedOrganisation: newTask.assignedOrganisation,
          priority: newTask.priority,
        },
      });
      setNewTask((prev) => ({ ...prev, taskTitle: '' }));
      loadCoordinationData();
    } catch (err) {
      setError(err.message || 'Failed to create coordination task.');
    }
  }

  async function handleTaskStatusChange(taskId, status) {
    setError('');
    try {
      await apiRequest(`/coordination/tasks/${taskId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      loadCoordinationData();
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  }

  const orgColumns = [
    { key: 'organisationName', label: 'Organisation Name' },
    { key: 'organisationType', label: 'Organisation Type' },
    { key: 'district', label: 'Operational District' },
    { key: 'state', label: 'State' },
    {
      key: 'operationalStatus',
      label: 'Current Status',
      render: (row) => <StatusBadge status={row.operationalStatus} />,
    },
  ];

  const sharedColumns = [
    { key: 'requestId', label: 'Request ID' },
    { key: 'requestCategory', label: 'Category' },
    { key: 'location', label: 'Location' },
    {
      key: 'assignedOrganisation',
      label: 'Lead Agency',
      render: (row) =>
        row.assignedOrganisation?.organisationName || 'Unassigned',
    },
    {
      key: 'urgency',
      label: 'Urgency',
      render: (row) => <SeverityBadge severity={row.urgency} />,
    },
    {
      key: 'currentStatus',
      label: 'Status',
      render: (row) => <StatusBadge status={row.currentStatus} />,
    },
  ];

  if (loading) {
    return (
      <div className="panel-card">
        <LoadingSpinner label="Loading coordination board..." />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '20px' }}>
      {error && (
        <div
          className="panel-card"
          style={{ borderLeft: '4px solid var(--emergency-red)', color: 'var(--emergency-red)' }}
          role="alert"
        >
          {error}
        </div>
      )}

      <section className="panel-card">
        <div className="panel-header">
          <h2 className="panel-title">Registered Emergency Organisations</h2>
        </div>
        <DataTable columns={orgColumns} rows={organisations} />
      </section>

      <div className="grid-2">
        <section className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Assign Coordination Task</h3>
          </div>
          <form onSubmit={handleCreateTask} style={{ display: 'grid', gap: '14px' }}>
            <FormInput
              name="taskTitle"
              label="Task Description"
              value={newTask.taskTitle}
              onChange={(e) =>
                setNewTask((p) => ({ ...p, taskTitle: e.target.value }))
              }
              placeholder="e.g. Dispatch medical boat to Aluva Sector 4"
              required
            />
            <FormInput
              name="assignedOrganisation"
              type="select"
              label="Assign To Organisation"
              value={newTask.assignedOrganisation}
              onChange={(e) =>
                setNewTask((p) => ({
                  ...p,
                  assignedOrganisation: e.target.value,
                }))
              }
              options={organisations.map((o) => ({
                value: o._id,
                label: o.organisationName,
              }))}
            />
            <FormInput
              name="priority"
              type="select"
              label="Priority"
              value={newTask.priority}
              onChange={(e) =>
                setNewTask((p) => ({ ...p, priority: e.target.value }))
              }
              options={['Critical', 'High', 'Medium', 'Low']}
            />
            <div>
              <button type="submit" className="btn btn-navy btn-sm">
                <Plus size={15} />
                <span>Create Coordination Task</span>
              </button>
            </div>
          </form>
        </section>

        <section className="panel-card">
          <div className="panel-header">
            <h3 className="panel-title">Coordination Task Board</h3>
          </div>
          {tasks.length === 0 ? (
            <EmptyState title="No coordination tasks yet" />
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {tasks.map((task) => (
                <div
                  key={task._id}
                  style={{
                    padding: '12px 14px',
                    border: '1px solid var(--grey-200)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'grid',
                    gap: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <strong style={{ fontSize: '0.9rem' }}>
                      {task.taskTitle}
                    </strong>
                    <SeverityBadge severity={task.priority} />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', color: 'var(--slate-600)' }}>
                      Assigned:{' '}
                      {task.assignedOrganisation?.organisationName || 'Agency'}
                    </span>
                    <select
                      aria-label={`Status for ${task.taskTitle}`}
                      className="form-select"
                      style={{
                        width: 'auto',
                        padding: '5px 8px',
                        fontSize: '0.8rem',
                      }}
                      value={task.status}
                      onChange={(e) =>
                        handleTaskStatusChange(task._id, e.target.value)
                      }
                    >
                      <option value="Assigned">Assigned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="panel-card">
        <div className="panel-header">
          <h3 className="panel-title">Shared Inter-Agency Requests</h3>
        </div>
        <DataTable columns={sharedColumns} rows={sharedRequests} />
      </section>
    </div>
  );
}

export default OrgCoordinationPage;
