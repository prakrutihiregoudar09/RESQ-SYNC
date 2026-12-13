import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Plus, Save, Trash2 } from 'lucide-react';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiRequest } from '../../services/api';
import { validateRequired } from '../../utils/validation';

const RESOURCE_CATEGORIES = [
  'Rescue boats',
  'Food packets',
  'Drinking water',
  'Medical kits',
  'Temporary shelters',
  'Rescue vehicles',
  'Other resources',
];

/**
 * Organisation Resource Management page connected to /api/resources/*.
 */
function OrgResourcesPage() {
  const [resources, setResources] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [quantityDrafts, setQuantityDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newItem, setNewItem] = useState({
    resourceName: '',
    resourceCategory: RESOURCE_CATEGORIES[0],
    quantity: '',
    minThreshold: '10',
    unit: 'units',
    location: '',
  });

  const loadResources = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [allRes, lowRes] = await Promise.all([
        apiRequest('/resources'),
        apiRequest('/resources/low-stock'),
      ]);
      const list = allRes.resources || [];
      setResources(list);
      setLowStockItems(lowRes.resources || []);
      const drafts = {};
      list.forEach((item) => {
        drafts[item._id] = item.quantity;
      });
      setQuantityDrafts(drafts);
    } catch (err) {
      setError(err.message || 'Unable to load resources.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  async function handleAddResource(event) {
    event.preventDefault();
    if (
      validateRequired(newItem.resourceName, 'Resource name') ||
      validateRequired(newItem.quantity, 'Quantity') ||
      validateRequired(newItem.location, 'Location')
    ) {
      setError('Please fill in resource name, quantity, and depot location.');
      return;
    }

    setError('');
    try {
      const qty = Math.max(0, Number(newItem.quantity));
      await apiRequest('/resources', {
        method: 'POST',
        body: {
          resourceName: newItem.resourceName.trim(),
          resourceCategory: newItem.resourceCategory,
          quantity: qty,
          availableQuantity: qty,
          minThreshold: Math.max(0, Number(newItem.minThreshold) || 0),
          unit: newItem.unit || 'units',
          location: newItem.location.trim(),
        },
      });
      setNewItem({
        resourceName: '',
        resourceCategory: RESOURCE_CATEGORIES[0],
        quantity: '',
        minThreshold: '10',
        unit: 'units',
        location: '',
      });
      loadResources();
    } catch (err) {
      setError(err.message || 'Failed to add resource.');
    }
  }

  async function handleSaveQuantity(id) {
    const qty = Math.max(0, Number(quantityDrafts[id]) || 0);
    setError('');
    try {
      await apiRequest(`/resources/${id}/quantity`, {
        method: 'PATCH',
        body: { quantity: qty, availableQuantity: qty },
      });
      loadResources();
    } catch (err) {
      setError(err.message || 'Failed to update quantity.');
    }
  }

  async function handleAvailabilityChange(id, availabilityStatus) {
    setError('');
    try {
      await apiRequest(`/resources/${id}/availability`, {
        method: 'PATCH',
        body: { availabilityStatus },
      });
      loadResources();
    } catch (err) {
      setError(err.message || 'Failed to update availability.');
    }
  }

  async function handleRemove(id) {
    setError('');
    try {
      await apiRequest(`/resources/${id}`, { method: 'DELETE' });
      loadResources();
    } catch (err) {
      setError(err.message || 'Failed to delete resource.');
    }
  }

  const columns = [
    { key: 'resourceName', label: 'Resource Name' },
    { key: 'resourceCategory', label: 'Category' },
    { key: 'location', label: 'Supply Hub' },
    {
      key: 'quantity',
      label: 'Quantity',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="number"
            min={0}
            aria-label={`Edit quantity for ${row.resourceName}`}
            className="form-input"
            style={{ width: '82px', padding: '6px 8px' }}
            value={quantityDrafts[row._id] ?? row.quantity}
            onChange={(e) =>
              setQuantityDrafts((prev) => ({ ...prev, [row._id]: e.target.value }))
            }
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleSaveQuantity(row._id)}
            title="Save quantity"
          >
            <Save size={14} />
          </button>
          <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
            {row.unit}
          </span>
        </div>
      ),
    },
    {
      key: 'availabilityStatus',
      label: 'Availability',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StatusBadge status={row.availabilityStatus} />
          <select
            aria-label={`Availability for ${row.resourceName}`}
            className="form-select"
            style={{ width: 'auto', padding: '5px 8px', fontSize: '0.8rem' }}
            value={row.availabilityStatus}
            onChange={(e) => handleAvailabilityChange(row._id, e.target.value)}
          >
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Deployed">Deployed</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </div>
      ),
    },
    {
      key: 'remove',
      label: 'Remove',
      render: (row) => (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => handleRemove(row._id)}
          aria-label={`Remove ${row.resourceName}`}
        >
          <Trash2 size={14} color="#C83D43" />
        </button>
      ),
    },
  ];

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

      {lowStockItems.length > 0 && (
        <div
          className="panel-card"
          style={{
            borderLeft: '4px solid var(--emergency-red)',
            backgroundColor: '#fff9f9',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <AlertTriangle size={18} color="#C83D43" />
            <strong style={{ color: 'var(--emergency-red)' }}>
              Low-Stock Warning ({lowStockItems.length} items)
            </strong>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--slate-700)' }}>
            Replenishment recommended for:{' '}
            {lowStockItems
              .map((i) => `${i.resourceName} (${i.availableQuantity} ${i.unit})`)
              .join(', ')}
            .
          </p>
        </div>
      )}

      <div className="panel-card">
        <div className="panel-header">
          <h2 className="panel-title">Add Emergency Resource</h2>
        </div>

        <form onSubmit={handleAddResource} style={{ display: 'grid', gap: '14px' }}>
          <div className="form-grid-2">
            <FormInput
              name="resourceName"
              label="Resource Name"
              value={newItem.resourceName}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, resourceName: e.target.value }))
              }
              placeholder="e.g. Water Purification Tablets"
              required
            />
            <FormInput
              name="resourceCategory"
              type="select"
              label="Category"
              value={newItem.resourceCategory}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, resourceCategory: e.target.value }))
              }
              options={RESOURCE_CATEGORIES}
              required
            />
            <FormInput
              name="quantity"
              type="number"
              min={0}
              label="Quantity"
              value={newItem.quantity}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, quantity: e.target.value }))
              }
              placeholder="e.g. 50"
              required
            />
            <FormInput
              name="location"
              label="Depot / Hub Location"
              value={newItem.location}
              onChange={(e) =>
                setNewItem((p) => ({ ...p, location: e.target.value }))
              }
              placeholder="Ernakulam Central Depot"
              required
            />
          </div>

          <div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={15} />
              <span>Add Resource</span>
            </button>
          </div>
        </form>
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <h2 className="panel-title">Resource Inventory</h2>
        </div>
        {loading ? (
          <LoadingSpinner label="Loading resources..." />
        ) : (
          <DataTable columns={columns} rows={resources} />
        )}
      </div>
    </div>
  );
}

export default OrgResourcesPage;
