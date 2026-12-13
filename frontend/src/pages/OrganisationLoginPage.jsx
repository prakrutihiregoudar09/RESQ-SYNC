import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Building2, Shield } from 'lucide-react';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/useAuth';
import { validateEmail, validateRequired } from '../utils/validation';
import '../styles/portal.css';

/**
 * Organisation Login page connected to POST /api/auth/organisation/login.
 */
function OrganisationLoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { isAuthenticated, role, sessionNotice, loginOrganisation } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated && role === 'organisation') {
    return <Navigate to="/organisation/dashboard" replace />;
  }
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
      email: validateEmail(formData.email),
      password: validateRequired(formData.password, 'Password'),
    };

    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    setApiError('');
    try {
      await loginOrganisation({
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate('/organisation/dashboard');
    } catch (error) {
      setApiError(error.message || 'Unable to sign in. Please try again.');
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

          <Link to="/portals" className="portal-back-link">
            <ArrowLeft size={16} />
            <span>All Portals</span>
          </Link>
        </div>
      </header>

      <main className="portal-main">
        <div className="portal-card">
          <div className="portal-badge portal-badge--org">
            <Building2 size={15} />
            <span>Organisation Portal</span>
          </div>

          <h1 className="portal-title">Organisation Sign In</h1>
          <p className="portal-subtitle">
            Access emergency incident monitoring, report verification,
            resources, reachability analysis, and analytics.
          </p>

          {(apiError || sessionNotice) && (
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
              <span>{apiError || sessionNotice}</span>
            </div>
          )}

          <form className="portal-form" onSubmit={handleSubmit} noValidate>
            <FormInput
              name="email"
              type="email"
              label="Official Email"
              value={formData.email}
              onChange={handleChange}
              placeholder="command@agency.example"
              error={errors.email}
              autoComplete="email"
              required
            />

            <FormInput
              name="password"
              type="password"
              label="Password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              error={errors.password}
              autoComplete="current-password"
              required
            />

            <button
              type="submit"
              className="btn btn-navy portal-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? <LoadingSpinner label="Signing in..." /> : 'Sign In'}
            </button>
          </form>

          <div className="portal-switch">
            <span>New emergency organisation?</span>
            <Link to="/organisation-register" className="portal-switch-link">
              Register Organisation
            </Link>
          </div>
          <div
            className="portal-switch"
            style={{ marginTop: '12px', paddingTop: '12px' }}
          >
            <span>Public citizen access?</span>
            <Link to="/citizen-login" className="portal-switch-link">
              Citizen Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default OrganisationLoginPage;
