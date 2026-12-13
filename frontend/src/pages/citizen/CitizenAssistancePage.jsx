import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/useAuth';
import { apiRequest } from '../../services/api';
import { validatePhone, validateRequired } from '../../utils/validation';

const ASSISTANCE_CATEGORIES = [
  'Rescue',
  'Medical assistance',
  'Food',
  'Drinking water',
  'Shelter',
  'Transportation',
  'Other assistance',
];

/**
 * Citizen Request Assistance form connected to POST /api/requests.
 */
function CitizenAssistancePage() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    category: ASSISTANCE_CATEGORIES[0],
    urgency: 'High',
    location: '',
    contact: user?.phone || '',
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {
      category: validateRequired(formData.category, 'Assistance category'),
      urgency: validateRequired(formData.urgency, 'Urgency level'),
      location: validateRequired(formData.location, 'Location'),
      contact: validatePhone(formData.contact),
      description: validateRequired(formData.description, 'Description'),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      setSubmittedRequest(null);
      return;
    }

    setIsSubmitting(true);
    setApiError('');
    setSubmittedRequest(null);
    try {
      const result = await apiRequest('/requests', {
        method: 'POST',
        body: {
          requestCategory: formData.category,
          urgency: formData.urgency,
          location: formData.location.trim(),
          contactNumber: formData.contact.trim(),
          description: formData.description.trim(),
        },
      });
      setSubmittedRequest(result.request);
      setFormData((prev) => ({ ...prev, location: '', description: '' }));
    } catch (error) {
      setApiError(error.message || 'Failed to submit assistance request.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Request Assistance</h2>
          <p className="panel-subtitle">
            Submit a relief request to MySQL and track it across all 8
            response stages.
          </p>
        </div>
      </div>

      {apiError && (
        <div
          className="portal-notice"
          style={{
            backgroundColor: 'var(--alert-red-soft)',
            borderColor: 'var(--alert-red-border)',
            color: 'var(--emergency-red)',
          }}
          role="alert"
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{apiError}</span>
        </div>
      )}

      {submittedRequest && (
        <div
          className="portal-success-box"
          style={{ marginBottom: '20px' }}
          role="status"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} color="#168B80" />
            <strong>
              Request Submitted ({submittedRequest.requestId} &middot;{' '}
              {submittedRequest.requestCategory})
            </strong>
          </div>
          <span>
            Urgency: {submittedRequest.urgency} &middot; Current stage:{' '}
            {submittedRequest.currentStatus}.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '16px' }}>
        <div className="form-grid-2">
          <FormInput
            name="category"
            type="select"
            label="Assistance Category"
            value={formData.category}
            onChange={handleChange}
            options={ASSISTANCE_CATEGORIES}
            error={errors.category}
            required
          />
          <FormInput
            name="urgency"
            type="select"
            label="Urgency Level"
            value={formData.urgency}
            onChange={handleChange}
            options={['Critical', 'High', 'Medium', 'Low']}
            error={errors.urgency}
            required
          />
          <FormInput
            name="location"
            label="Delivery / Pickup Location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Fort Kochi Community Relief Shelter"
            error={errors.location}
            required
          />
          <FormInput
            name="contact"
            type="tel"
            label="Contact Number"
            value={formData.contact}
            onChange={handleChange}
            placeholder="+91 98470 11223"
            error={errors.contact}
            required
          />
        </div>

        <FormInput
          name="description"
          type="textarea"
          label="Request Details"
          value={formData.description}
          onChange={handleChange}
          placeholder="Specify number of people, special medical needs, or vehicle accessibility..."
          error={errors.description}
          rows={4}
          fullWidth
          required
        />

        <div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <LoadingSpinner label="Submitting Request..." />
            ) : (
              'Submit Assistance Request'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CitizenAssistancePage;
