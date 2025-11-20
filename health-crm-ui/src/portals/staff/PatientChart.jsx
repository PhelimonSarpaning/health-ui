import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate, useParams } from 'react-router-dom'
import { apiGet } from '../../utils/api'
import AddVitals from './components/AddVitals'
import AddNote from './components/AddNote'
import CreatePrescription from './components/CreatePrescription'
import './StaffPortal.css'

function PatientChart() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { patientId } = useParams()

  const [patient, setPatient] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchPatientData()
  }, [patientId])

  const fetchPatientData = async () => {
    try {
      setIsLoading(true)
      const response = await apiGet(`/api/patients/${patientId}`)

      if (response.ok) {
        const data = await response.json()
        setPatient(data)
      } else {
        console.error('Failed to fetch patient data')
        alert('Failed to load patient data')
      }
    } catch (error) {
      console.error('Error fetching patient data:', error)
      alert('An error occurred while loading patient data')
    } finally {
      setIsLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString()
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (isLoading) {
    return (
      <div className="portal-container">
        <nav className="portal-nav">
          <h2>Staff Portal - {user?.role === 'doctor' ? 'Doctor' : 'Nurse'}</h2>
          <div className="nav-links">
            <button className="nav-btn" onClick={() => navigate('/staff/patients')}>
              My Patients
            </button>
            <button className="nav-btn active">Patient Chart</button>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </nav>
        <div className="portal-content">
          <div className="loading-container">
            <p>Loading patient data...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="portal-container">
        <nav className="portal-nav">
          <h2>Staff Portal - {user?.role === 'doctor' ? 'Doctor' : 'Nurse'}</h2>
          <div className="nav-links">
            <button className="nav-btn" onClick={() => navigate('/staff/patients')}>
              My Patients
            </button>
            <button className="nav-btn active">Patient Chart</button>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </nav>
        <div className="portal-content">
          <div className="empty-state" style={{ padding: '40px', textAlign: 'center' }}>
            <p>Patient not found</p>
            <button className="back-btn" onClick={() => navigate('/staff/patients')}>
              Back to Patients
            </button>
          </div>
        </div>
      </div>
    )
  }

  const patientName = `${patient.first_name} ${patient.last_name}`
  const vitals = patient.vitals || []
  const prescriptions = patient.prescriptions || []
  const notes = patient.notes || []

  return (
    <div className="portal-container">
      <nav className="portal-nav">
        <h2>Staff Portal - {user?.role === 'doctor' ? 'Doctor' : 'Nurse'}</h2>
        <div className="nav-links">
          <button className="nav-btn" onClick={() => navigate('/staff/patients')}>
            My Patients
          </button>
          <button className="nav-btn active">Patient Chart</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="portal-content">
        <div className="page-header">
          <div>
            <h1>{patientName}</h1>
            <p>Patient ID: {patient.patient_id}</p>
          </div>
          <button className="back-btn" onClick={() => navigate('/staff/patients')}>
            Back to Patients
          </button>
        </div>

        <div className="chart-layout">
          <div className="chart-main">
            <div className="chart-section">
              <h2>Recent Vitals</h2>
              <div className="vitals-table">
                {vitals.length > 0 ? (
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Blood Pressure</th>
                        <th>Heart Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vitals.map((vital) => (
                        <tr key={vital.vitals_id}>
                          <td>{formatDateTime(vital.created_at)}</td>
                          <td>{vital.blood_pressure || 'N/A'}</td>
                          <td>{vital.heart_rate ? `${vital.heart_rate} bpm` : 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No vitals recorded yet</p>
                )}
              </div>
            </div>

            <div className="chart-section">
              <h2>Current Medications</h2>
              <div className="medications-list">
                {prescriptions.length > 0 ? (
                  prescriptions.map((prescription) => (
                    <div key={prescription.prescription_id} className="medication-item">
                      <div className="med-name">{prescription.medication} - {prescription.dose}</div>
                      <div className="med-details">
                        Prescribed: {formatDate(prescription.created_at)}
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No prescriptions yet</p>
                )}
              </div>
            </div>

            <div className="chart-section">
              <h2>Clinical Notes</h2>
              <div className="notes-list">
                {notes.length > 0 ? (
                  notes.map((note) => (
                    <div key={note.note_id || note.id} className="note-item" style={{
                      padding: '16px',
                      marginBottom: '12px',
                      backgroundColor: '#f8f9fa',
                      borderRadius: '8px',
                      borderLeft: '4px solid #667eea'
                    }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '8px',
                        color: '#666',
                        fontSize: '14px'
                      }}>
                        <strong style={{ color: '#333' }}>
                          {note.staff_name || note.author || 'Staff'}
                        </strong>
                        <span>{formatDateTime(note.created_at || note.created)}</span>
                      </div>
                      <div style={{ color: '#333', lineHeight: '1.6' }}>
                        {note.notes || note.content}
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ padding: '20px', textAlign: 'center', color: '#999' }}>No clinical notes yet</p>
                )}
              </div>
            </div>
          </div>

          <div className="chart-sidebar">
            {user?.role === 'nurse' && (
              <>
                <AddVitals patientId={patientId} onVitalAdded={fetchPatientData} />
                <div style={{ marginTop: '20px' }}>
                  <AddNote patientId={patientId} onNoteAdded={fetchPatientData} />
                </div>
              </>
            )}
            {user?.role === 'doctor' && <CreatePrescription patientId={patientId} onPrescriptionCreated={fetchPatientData} />}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PatientChart
