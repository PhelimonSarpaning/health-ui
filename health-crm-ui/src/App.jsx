import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './Login'
import Signup from './Signup'
import PatientDashboard from './portals/patient/PatientDashboard'
import AIAssistant from './portals/patient/AIAssistant'
import MyPatients from './portals/staff/MyPatients'
import PatientChart from './portals/staff/PatientChart'
import StaffManagement from './portals/admin/StaffManagement'
import Assignments from './portals/admin/Assignments'
import PatientsList from './portals/admin/PatientsList'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Patient Portal Routes */}
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/ai-assistant"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <AIAssistant />
              </ProtectedRoute>
            }
          />

          {/* Staff Portal Routes (Doctors & Nurses) */}
          <Route
            path="/staff/patients"
            element={
              <ProtectedRoute allowedRoles={['doctor', 'nurse']}>
                <MyPatients />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/patient/:patientId"
            element={
              <ProtectedRoute allowedRoles={['doctor', 'nurse']}>
                <PatientChart />
              </ProtectedRoute>
            }
          />

          {/* Admin Portal Routes */}
          <Route
            path="/admin/staff"
            element={
              <ProtectedRoute allowedRoles={['admin', 'administrator']}>
                <StaffManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/assignments"
            element={
              <ProtectedRoute allowedRoles={['admin', 'administrator']}>
                <Assignments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/patients"
            element={
              <ProtectedRoute allowedRoles={['admin', 'administrator']}>
                <PatientsList />
              </ProtectedRoute>
            }
          />

          {/* Unauthorized route */}
          <Route
            path="/unauthorized"
            element={
              <div style={{ textAlign: 'center', marginTop: '50px' }}>
                <h1>Unauthorized Access</h1>
                <p>You do not have permission to access this page.</p>
                <a href="/login">Return to Login</a>
              </div>
            }
          />

          {/* Catch all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
