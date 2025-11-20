import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiGet } from '../../utils/api'
import './StaffPortal.css'

function MyPatients() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [patients, setPatients] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchPatients()
  }, [])

  const fetchPatients = async () => {
    try {
      setIsLoading(true)
      const response = await apiGet('/api/patients')

      if (response.ok) {
        const data = await response.json()
        const patientsList = Array.isArray(data) ? data : data.patients || []
        setPatients(patientsList)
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

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A'
    const birthDate = new Date(dateOfBirth)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const viewPatientChart = (patientId) => {
    navigate(`/staff/patient/${patientId}`)
  }

  return (
    <div className="portal-container">
      <nav className="portal-nav">
        <h2>Staff Portal - {user?.role === 'doctor' ? 'Doctor' : 'Nurse'}</h2>
        <div className="nav-links">
          <button className="nav-btn active">My Patients</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="portal-content">
        <div className="page-header">
          <h1>My Patients</h1>
          <p>View and manage your assigned patients</p>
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
                <div className="stat-label">With Allergies</div>
              </div>
            </div>

            <div className="patients-table-container">
              {patients.length > 0 ? (
                <table className="patients-table">
                  <thead>
                    <tr>
                      <th>Patient Name</th>
                      <th>Age</th>
                      <th>Blood Type</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Registered Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patients.map(patient => {
                      const patientId = patient.id || patient.patient_id
                      const patientName = patient.name || `${patient.first_name || ''} ${patient.last_name || ''}`.trim()

                      return (
                        <tr key={patientId}>
                          <td className="patient-name">{patientName || 'N/A'}</td>
                          <td>{calculateAge(patient.date_of_birth || patient.dateOfBirth)}</td>
                          <td>
                            {patient.blood_type || patient.bloodType ||
                              <span style={{ color: '#999', fontStyle: 'italic' }}>Not specified</span>
                            }
                          </td>
                          <td>{patient.email || 'N/A'}</td>
                          <td>{patient.phone || 'N/A'}</td>
                          <td>{formatDate(patient.created_at || patient.created || patient.registration_date)}</td>
                          <td>
                            <button
                              className="view-chart-btn"
                              onClick={() => viewPatientChart(patientId)}
                            >
                              View Chart
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                  <p>No patients found</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default MyPatients
