import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import LoadingSpinner from './LoadingSpinner';

/**
 * ProtectedRoute verifies JWT authentication state and enforces role separation.
 */
function ProtectedRoute({ allowedRole, redirectTo, children }) {
  const { isAuthenticated, isLoading, role } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--bg-light)',
        }}
      >
        <LoadingSpinner label="Verifying session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  if (role !== allowedRole) {
    const homeForRole =
      role === 'organisation' ? '/organisation/dashboard' : '/citizen/dashboard';
    return <Navigate to={homeForRole} replace />;
  }

  return children;
}

export default ProtectedRoute;
