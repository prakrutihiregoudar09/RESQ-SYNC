import { useState } from 'react';
import { AlertCircle, CheckCircle2, Crosshair, Upload } from 'lucide-react';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/useAuth';
import { apiRequest } from '../../services/api';
import { validatePhone, validateRequired } from '../../utils/validation';

/**
 * Citizen Emergency Reporting form sending multipart/form-data (with up to 5 photos)
 * to POST /api/incidents.
 */
function CitizenReportPage() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    disasterType: 'Floods',
    description: '',
    severity: 'High',
    location: '',
    district: user?.district || '',
    latitude: '',
    longitude: '',
    peopleAffected: '',
    requiredAssistance: 'Rescue Boat',
    contactNumber: user?.phone || '',
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [gpsStatus, setGpsStatus] = useState('');
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  }

  function handlePhotoChange(event) {
    const files = Array.from(event.target.files || []);
    if (files.length > 5) {
      setApiError('You can attach at most 5 photos per incident report.');
      setSelectedFiles(files.slice(0, 5));
      return;
    }
    setApiError('');
    setSelectedFiles(files);
  }

  function handleDetectGps() {
    if (!navigator.geolocation) {
      setGpsStatus('Browser geolocation is unavailable. Please enter latitude and longitude manually.');
      return;
    }

    setGpsStatus('Detecting GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(5),
          longitude: position.coords.longitude.toFixed(5),
        }));
        setErrors((prev) => ({ ...prev, latitude: '', longitude: '' }));
        setGpsStatus('GPS coordinates detected successfully.');
      },
      () => {
        setGpsStatus(
          'Location permission denied or unavailable. Please enter coordinates manually.',
        );
      },
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const latNum = Number(formData.latitude);
    const lngNum = Number(formData.longitude);

    const nextErrors = {
      disasterType: validateRequired(formData.disasterType, 'Disaster type'),
      description: validateRequired(formData.description, 'Description'),
      severity: validateRequired(formData.severity, 'Severity'),
      location: validateRequired(formData.location, 'Location'),
      district: validateRequired(formData.district, 'District'),
      latitude:
        formData.latitude === '' ||
        !Number.isFinite(latNum) ||
        latNum < -90 ||
        latNum > 90
          ? 'Enter a valid latitude (-90 to 90).'
          : '',
      longitude:
        formData.longitude === '' ||
        !Number.isFinite(lngNum) ||
        lngNum < -180 ||
        lngNum > 180
          ? 'Enter a valid longitude (-180 to 180).'
          : '',
      peopleAffected: validateRequired(
        formData.peopleAffected,
        'Number of people affected',
      ),
      requiredAssistance: validateRequired(
        formData.requiredAssistance,
        'Required assistance',
      ),
      contactNumber: validatePhone(formData.contactNumber),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      setConfirmation(null);
      return;
    }

    const payload = new FormData();
    payload.append('disasterType', formData.disasterType);
    payload.append('description', formData.description.trim());
    payload.append('severity', formData.severity);
    payload.append('location', formData.location.trim());
    payload.append('district', formData.district.trim());
    payload.append('latitude', String(latNum));
    payload.append('longitude', String(lngNum));
    payload.append('peopleAffected', String(formData.peopleAffected));
    payload.append('requiredAssistance', formData.requiredAssistance);
    payload.append('contactNumber', formData.contactNumber.trim());

    selectedFiles.forEach((file) => {
      payload.append('photos', file);
    });

    setIsSubmitting(true);
    setApiError('');
    setConfirmation(null);
    try {
      const result = await apiRequest('/incidents', {
        method: 'POST',
        body: payload,
      });

      setConfirmation(result.incident);
      setFormData((prev) => ({
        ...prev,
        description: '',
        location: '',
        peopleAffected: '',
      }));
      setSelectedFiles([]);
    } catch (error) {
      setApiError(
        error.message || 'Unable to submit incident report. Please check your inputs.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Emergency Reporting (SOS)</h2>
          <p className="panel-subtitle">
            Submit an incident report directly to the backend database with
            optional photo evidence.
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

      {confirmation && (
        <div
          className="portal-success-box"
          style={{ marginBottom: '20px' }}
          role="status"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} color="#168B80" />
            <strong>
              Incident Saved (ID: {confirmation.incidentId})
            </strong>
          </div>
          <span>
            {confirmation.disasterType} ({confirmation.severity}) at{' '}
            {confirmation.location}, {confirmation.district}. Status:{' '}
            {confirmation.currentStatus}.
            {confirmation.photoPaths?.length > 0 &&
              ` Uploaded ${confirmation.photoPaths.length} photo(s).`}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '16px' }}>
        <div className="form-grid-2">
          <FormInput
            name="disasterType"
            type="select"
            label="Disaster Type"
            value={formData.disasterType}
            onChange={handleChange}
            options={['Floods', 'Cyclones', 'Earthquakes', 'Landslides', 'Fire']}
            error={errors.disasterType}
            required
          />
          <FormInput
            name="severity"
            type="select"
            label="Severity"
            value={formData.severity}
            onChange={handleChange}
            options={['Critical', 'High', 'Medium', 'Low']}
            error={errors.severity}
            required
          />
          <FormInput
            name="location"
            label="Location / Landmark"
            value={formData.location}
            onChange={handleChange}
            placeholder="Ward 7, Aluva Riverside"
            error={errors.location}
            required
          />
          <FormInput
            name="district"
            label="District"
            value={formData.district}
            onChange={handleChange}
            placeholder="Ernakulam"
            error={errors.district}
            required
          />
          <FormInput
            name="latitude"
            label="Latitude"
            value={formData.latitude}
            onChange={handleChange}
            placeholder="9.9816"
            error={errors.latitude}
            required
          />
          <FormInput
            name="longitude"
            label="Longitude"
            value={formData.longitude}
            onChange={handleChange}
            placeholder="76.2999"
            error={errors.longitude}
            required
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleDetectGps}
          >
            <Crosshair size={16} />
            <span>Detect GPS Location</span>
          </button>
          {gpsStatus && (
            <span style={{ fontSize: '0.84rem', color: 'var(--teal)' }}>
              {gpsStatus}
            </span>
          )}
        </div>

        <div className="form-grid-2">
          <FormInput
            name="peopleAffected"
            type="number"
            min={1}
            label="Number of People Affected"
            value={formData.peopleAffected}
            onChange={handleChange}
            placeholder="e.g. 5"
            error={errors.peopleAffected}
            required
          />
          <FormInput
            name="requiredAssistance"
            type="select"
            label="Required Assistance"
            value={formData.requiredAssistance}
            onChange={handleChange}
            options={[
              'Rescue Boat',
              'Medical Evacuation',
              'Fire Suppression',
              'Road Clearance',
              'Food & Water',
              'Shelter Support',
            ]}
            error={errors.requiredAssistance}
            required
          />
          <FormInput
            name="contactNumber"
            type="tel"
            label="Contact Number"
            value={formData.contactNumber}
            onChange={handleChange}
            placeholder="+91 98470 11223"
            error={errors.contactNumber}
            fullWidth
            required
          />
        </div>

        <FormInput
          name="description"
          type="textarea"
          label="Incident Description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe current hazard conditions, injuries, or access obstructions..."
          error={errors.description}
          rows={4}
          fullWidth
          required
        />

        <div className="form-field">
          <label className="form-label" htmlFor="report-photo">
            Photo Upload (JPEG, PNG, WEBP &middot; Max 5 files, 5 MB each)
          </label>
          <label
            htmlFor="report-photo"
            className="btn btn-outline btn-sm"
            style={{ width: 'fit-content' }}
          >
            <Upload size={15} />
            <span>
              {selectedFiles.length > 0
                ? `${selectedFiles.length} file(s): ${selectedFiles.map((f) => f.name).join(', ')}`
                : 'Choose Image File(s)'}
            </span>
          </label>
          <input
            id="report-photo"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            style={{ display: 'none' }}
          />
        </div>

        <div>
          <button
            type="submit"
            className="btn btn-danger"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <LoadingSpinner label="Uploading report..." />
            ) : (
              'Submit Emergency Report'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CitizenReportPage;
