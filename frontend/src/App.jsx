import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Layout from './components/Layout.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import EmployeeDashboard from './pages/EmployeeDashboard.jsx'
import UploadDocument from './pages/UploadDocument.jsx'
import Documents from './pages/Documents.jsx'
import DocumentDetails from './pages/DocumentDetails.jsx'
import PolicyAssistant from './pages/PolicyAssistant.jsx'
import ConversationHistory from './pages/ConversationHistory.jsx'
import PolicyLibrary from './pages/PolicyLibrary.jsx'
import Profile from './pages/Profile.jsx'
import LeaveManagement from './pages/LeaveManagement.jsx'
import Attendance from './pages/Attendance.jsx'
import Expenses from './pages/Expenses.jsx'
import UsersManagement from './pages/UsersManagement.jsx'

function Home() {
  const { user } = useAuth()
  if (!user) return <Landing />
  return <Navigate to={user?.role === 'hr_admin' ? '/admin' : '/dashboard'} replace />
}

export default function App() {
  const location = useLocation()
  const { user } = useAuth()

  // Public routes (no layout)
  if (location.pathname === '/login' || (location.pathname === '/' && !user)) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    )
  }

  return (
    <ProtectedRoute>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<ProtectedRoute roles={['hr_admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/upload" element={<ProtectedRoute roles={['hr_admin']}><UploadDocument /></ProtectedRoute>} />
          <Route path="/admin/documents" element={<ProtectedRoute roles={['hr_admin']}><Documents /></ProtectedRoute>} />
          <Route path="/admin/documents/:id" element={<ProtectedRoute roles={['hr_admin']}><DocumentDetails /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['hr_admin']}><UsersManagement /></ProtectedRoute>} />
          <Route path="/dashboard" element={<EmployeeDashboard />} />
          <Route path="/assistant" element={<PolicyAssistant />} />
          <Route path="/history" element={<ConversationHistory />} />
          <Route path="/library" element={<PolicyLibrary />} />
          <Route path="/leave" element={<LeaveManagement />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </ProtectedRoute>
  )
}
