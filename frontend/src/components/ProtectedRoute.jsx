import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import LoadingState from './LoadingState.jsx'

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingState label="Checking your session…" />
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}
