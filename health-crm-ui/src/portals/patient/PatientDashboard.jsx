import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiGet } from '../../utils/api'
import './PatientPortal.css'

function PatientDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [patientData, setPatientData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchPatientDetails()
  }, [])

  const fetchPatientDetails = async () => {
    try {
      const response = await apiGet('/api/patients/get-my-details')

      if (response.ok) {
        const data = await response.json()
        setPatientData(data)
      } else {
        console.log('No patient data found, showing empty dashboard')
        setPatientData(null)
      }
    } catch (error) {
      console.error('Error fetching patient details:', error)
      setPatientData(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString()
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  const patientName = patientData ? `${patientData.first_name} ${patientData.last_name}` : user?.email
  const vitals = patientData?.vitals || []
  const prescriptions = patientData?.prescriptions || []
  const latestVital = vitals.length > 0 ? vitals[0] : null

  return (
    <div className="portal-container">
      <nav className="portal-nav">
        <h2>Patient Portal</h2>
        <div className="nav-links">
          <button className="nav-btn active">Dashboard</button>
          <button className="nav-btn" onClick={() => navigate('/patient/ai-assistant')}>
            AI Assistant
          </button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="portal-content">
        <div className="welcome-section">
          <h1>Welcome back, {patientName}!</h1>
          <p>Here's your health information at a glance</p>
        </div>

        {isLoading ? (
          <div className="loading-container">
            <p>Loading your health information...</p>
          </div>
        ) : (
          <div className="dashboard-grid">
            <div className="info-card">
              <h3>Latest Vitals</h3>
              {latestVital ? (
                <>
                  <div className="info-item">
                    <span className="label">Blood Pressure:</span>
                    <span className="value">{latestVital.blood_pressure || 'Not recorded'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Heart Rate:</span>
                    <span className="value">{latestVital.heart_rate ? `${latestVital.heart_rate} bpm` : 'Not recorded'}</span>
                  </div>
                  <p className="last-updated">
                    Last updated: {formatDateTime(latestVital.created_at)}
                  </p>
                </>
              ) : (
                <p className="empty-state">No vitals recorded yet</p>
              )}
            </div>

            <div className="info-card">
              <h3>Current Medications</h3>
              {prescriptions.length > 0 ? (
                <ul className="medication-list" style={{ color: '#333', listStyle: 'none', padding: 0 }}>
                  {prescriptions.map((prescription) => (
                    <li key={prescription.prescription_id} style={{ marginBottom: '12px', color: '#333' }}>
                      <strong style={{ color: '#000' }}>{prescription.medication}</strong> - {prescription.dose}
                      <br />
                      <small style={{ color: '#666' }}>Prescribed: {formatDate(prescription.created_at)}</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-state">No medications recorded</p>
              )}
            </div>

            <div className="info-card wide">
              <h3>Vitals History</h3>
              {vitals.length > 0 ? (
                <div className="vitals-history">
                  <table style={{ width: '100%', borderCollapse: 'collapse', color: '#333' }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e0e0e0', color: '#000', fontWeight: '600' }}>Date</th>
                        <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e0e0e0', color: '#000', fontWeight: '600' }}>Blood Pressure</th>
                        <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e0e0e0', color: '#000', fontWeight: '600' }}>Heart Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vitals.map((vital) => (
                        <tr key={vital.vitals_id}>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0', color: '#333' }}>{formatDateTime(vital.created_at)}</td>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0', color: '#333' }}>{vital.blood_pressure || 'N/A'}</td>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0', color: '#333' }}>{vital.heart_rate ? `${vital.heart_rate} bpm` : 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="empty-state">No vitals history available</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PatientDashboard
