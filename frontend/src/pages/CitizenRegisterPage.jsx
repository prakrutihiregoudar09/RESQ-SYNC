import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Shield, UserPlus } from 'lucide-react';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/useAuth';
import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validatePhone,
  validateRequired,
} from '../utils/validation';
import '../styles/portal.css';

const INITIAL_CITIZEN_FORM = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  address: '',
  district: '',
  state: '',
};

/**
 * Citizen Registration page connected to POST /api/auth/citizen/register.
 */
function CitizenRegisterPage() {
  const [formData, setFormData] = useState(INITIAL_CITIZEN_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { isAuthenticated, role, registerCitizen } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated && role === 'citizen') {
    return <Navigate to="/citizen/dashboard" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {
      fullName: validateRequired(formData.fullName, 'Full name'),
      email: validateEmail(formData.email),
      phone: validatePhone(formData.phone),
      password: validatePassword(formData.password),
      confirmPassword: validatePasswordConfirmation(
        formData.password,
        formData.confirmPassword,
      ),
      address: validateRequired(formData.address, 'Address'),
      district: validateRequired(formData.district, 'District'),
      state: validateRequired(formData.state, 'State'),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    setApiError('');
    try {
      await registerCitizen({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        address: formData.address.trim(),
        district: formData.district.trim(),
        state: formData.state.trim(),
      });
      navigate('/citizen/dashboard');
    } catch (error) {
      setApiError(error.message || 'Registration failed. Please check your details.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="portal-page">
      <header className="portal-topbar">
        <div className="container portal-topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <Shield size={18} strokeWidth={2.2} />
            </span>
            <span>RESQ-SYNC</span>
          </Link>

          <Link to="/citizen-login" className="portal-back-link">
            <ArrowLeft size={16} />
            <span>Back to Citizen Login</span>
          </Link>
        </div>
      </header>

      <main className="portal-main">
        <div className="portal-card portal-card--wide">
          <div className="portal-badge">
            <UserPlus size={15} />
            <span>Citizen Registration</span>
          </div>

          <h1 className="portal-title">Create Citizen Account</h1>
          <p className="portal-subtitle">
            Register your contact and location details to report incidents and
            submit assistance requests.
          </p>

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

          <form className="portal-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <FormInput
                name="fullName"
                label="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Ananya Sharma"
                error={errors.fullName}
                required
              />
              <FormInput
                name="email"
                type="email"
                label="Email Address"
                value={formData.email}
                onChange={handleChange}
                placeholder="ananya@example.com"
                error={errors.email}
                required
              />
              <FormInput
                name="phone"
                type="tel"
                label="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98470 11223"
                error={errors.phone}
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
                name="address"
                label="Residential Address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Street, Ward, Landmark"
                error={errors.address}
                required
              />
              <FormInput
                name="state"
                label="State"
                value={formData.state}
                onChange={handleChange}
                placeholder="Kerala"
                error={errors.state}
                required
              />
              <FormInput
                name="password"
                type="password"
                label="Password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                error={errors.password}
                autoComplete="new-password"
                required
              />
              <FormInput
                name="confirmPassword"
                type="password"
                label="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                error={errors.confirmPassword}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary portal-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <LoadingSpinner label="Creating account..." />
              ) : (
                'Create Citizen Account'
              )}
            </button>
          </form>

          <div className="portal-switch">
            <span>Already have a citizen account?</span>
            <Link to="/citizen-login" className="portal-switch-link">
              Sign in here
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default CitizenRegisterPage;
