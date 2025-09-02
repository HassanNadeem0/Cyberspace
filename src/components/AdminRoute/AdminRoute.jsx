import React from 'react';
import { useUserRole } from '../../hooks/useUserRole';

const AdminRoute = ({ children, fallback = null }) => {
  const { isAdmin, isLoading, error } = useUserRole();

  if (isLoading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner"></div>
        <p>Verifying admin access...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-error">
        <p>Error verifying admin access: {error}</p>
      </div>
    );
  }

  if (!isAdmin) {
    return fallback || (
      <div className="admin-denied">
        <h2>Access Denied</h2>
        <p>You don't have permission to access this section.</p>
      </div>
    );
  }

  return children;
};

export default AdminRoute; 