import { useContext } from 'react';
import { AuthContext } from '../context/authContext';
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth requires AuthProvider');
  return value;
}
