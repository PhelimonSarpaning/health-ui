import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiGet } from '../../utils/api'
import './AdminPortal.css'

function PatientsList() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchPatients()
  }, [])

  const fetchPatients = async () => {
    try {
      const response = await apiGet('/api/patients')

      if (response.ok) {
        const data = await response.json()
        // Handle both array response and object with patients array
        setPatients(Array.isArray(data) ? data : data.patients || [])
      } else {
        console.error('Failed to fetch patients')
        setPatients([])
      }
    } catch (error) {
      console.error('Error fetching patients:', error)
      setPatients([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="portal-container">
      <nav className="portal-nav">
        <h2>Admin Portal</h2>
        <div className="nav-links">
          <button className="nav-btn" onClick={() => navigate('/admin/staff')}>
            Staff Management
          </button>
          <button className="nav-btn" onClick={() => navigate('/admin/assignments')}>
            Assignments
          </button>
          <button className="nav-btn active">Patients</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="portal-content">
        <div className="page-header">
          <div>
            <h1>All Patients</h1>
            <p>View and manage all registered patients</p>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-container">
            <p>Loading patients...</p>
          </div>
        ) : (
          <>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-number">{patients.length}</div>
                <div className="stat-label">Total Patients</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  {patients.filter(p => p.blood_type || p.bloodType).length}
                </div>
                <div className="stat-label">With Blood Type Info</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  {patients.filter(p => (p.allergies && p.allergies.length > 0)).length}
                </div>
                <div className="stat-label">With Recorded Allergies</div>
              </div>
            </div>

            <div className="patients-table-container">
              {patients.length > 0 ? (
                <table className="patients-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Date of Birth</th>
                      <th>Blood Type</th>
                      <th>Allergies</th>
                      <th>Registered Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patients.map((patient) => (
                      <tr key={patient.id || patient.patient_id}>
                        <td className="patient-name">
                          {patient.name || `${patient.first_name || ''} ${patient.last_name || ''}`.trim() || 'N/A'}
                        </td>
                        <td>{patient.email || 'N/A'}</td>
                        <td>{patient.phone || 'N/A'}</td>
                        <td>{formatDate(patient.date_of_birth || patient.dateOfBirth)}</td>
                        <td>
                          {patient.blood_type || patient.bloodType ||
                            <span style={{ color: '#999', fontStyle: 'italic' }}>Not specified</span>
                          }
                        </td>
                        <td>
                          {patient.allergies && patient.allergies.length > 0 ? (
                            <span title={patient.allergies.join(', ')}>
                              {patient.allergies.slice(0, 2).join(', ')}
                              {patient.allergies.length > 2 && ` +${patient.allergies.length - 2} more`}
                            </span>
                          ) : (
                            <span style={{ color: '#999', fontStyle: 'italic' }}>None</span>
                          )}
                        </td>
                        <td>{formatDate(patient.created_at || patient.created || patient.registration_date)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                  <p>No patients registered yet</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default PatientsList
