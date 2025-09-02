import { useState, useEffect } from 'react';
import axios from 'axios';

export const useUserRole = () => {
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUserRole = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await axios.get('http://13.59.45.194:5000/api/user/role');
      setUserRole(response.data.role);
    } catch (err) {
      console.error('Failed to fetch user role:', err);
      setError(err.message);
      setUserRole(null);
    } finally {
      setIsLoading(false);
    }
  };

  const isAdmin = () => {
    return userRole === 'admin';
  };

  const isUser = () => {
    return userRole === 'user';
  };

  useEffect(() => {
    fetchUserRole();
  }, []);

  return {
    userRole,
    isLoading,
    error,
    isAdmin: isAdmin(),
    isUser: isUser(),
    refreshRole: fetchUserRole
  };
}; 