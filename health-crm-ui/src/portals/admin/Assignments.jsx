import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '../../utils/api'
import './AdminPortal.css'

function Assignments() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [assignments, setAssignments] = useState([])

  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newAssignment, setNewAssignment] = useState({
    patient_id: '',
    staff_id: '',
    staffRole: 'doctor'
  })

  // State for fetched data
  const [patients, setPatients] = useState([])
  const [staff, setStaff] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastFetchTime, setLastFetchTime] = useState(null)

  useEffect(() => {
    fetchAssignments()
  }, [])

  const fetchPatientsAndStaff = async () => {
    try {
      // Fetch patients
      const patientsResponse = await apiGet('/api/patients')
      if (patientsResponse.ok) {
        const patientsData = await patientsResponse.json()
        const patientsList = Array.isArray(patientsData) ? patientsData : patientsData.patients || []
        setPatients(patientsList)
      }

      // Fetch staff
      const staffResponse = await apiGet('/api/staff')
      if (staffResponse.ok) {
        const staffData = await staffResponse.json()
        const staffList = Array.isArray(staffData) ? staffData : staffData.staff || []
        // Only include active staff
        setStaff(staffList.filter(s => s.is_active))
      }

      // Update last fetch time
      setLastFetchTime(Date.now())
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  const fetchPatientsAndStaffIfNeeded = async () => {
    const FIVE_MINUTES = 5 * 60 * 1000 // 5 minutes in milliseconds
    const now = Date.now()

    // Check if we need to fetch (never fetched or more than 5 minutes ago)
    if (!lastFetchTime || (now - lastFetchTime) > FIVE_MINUTES) {
      await fetchPatientsAndStaff()
    }
  }

  const fetchAssignments = async () => {
    try {
      setIsLoading(true)
      const response = await apiGet('/api/get-assignments')

      if (response.ok) {
        const data = await response.json()
        // Map the API data to match component structure
        const mappedAssignments = (Array.isArray(data) ? data : data.assignments || []).map(assignment => ({
          id: assignment.id || assignment.assignment_id,
          patientId: assignment.patient_id,
          patientName: `${assignment.patient_first_name} ${assignment.patient_last_name}`,
          staffId: assignment.staff_id,
          staffName: `${assignment.staff_first_name} ${assignment.staff_last_name}`,
          staffRole: assignment.staff_role,
          assignedDate: assignment.assignment_date ? new Date(assignment.assignment_date).toISOString().split('T')[0] : 'N/A'
        }))
        setAssignments(mappedAssignments)
      } else {
        console.error('Failed to fetch assignments')
        setAssignments([])
      }
    } catch (error) {
      console.error('Error fetching assignments:', error)
      setAssignments([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleAddAssignment = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const assignmentData = {
        staff_id: newAssignment.staff_id,
        patient_id: newAssignment.patient_id
      }

      const response = await apiPost('/api/create-staff-assignment', assignmentData)
      const data = await response.json()

      if (response.ok) {
        // Get patient and staff names for display
        const patient = patients.find(p => (p.id || p.patient_id) === newAssignment.patient_id)
        const staffMember = staff.find(s => s.id === newAssignment.staff_id)

        const patientName = patient?.name || `${patient?.first_name} ${patient?.last_name}`
        const staffName = `${staffMember?.first_name} ${staffMember?.last_name}`

        // Add to local state for display
        const assignment = {
          id: data.id || assignments.length + 1,
          patientName,
          staffName,
          staffRole: staffMember?.role || newAssignment.staffRole,
          assignedDate: new Date().toISOString().split('T')[0],
          ...data
        }
        setAssignments([...assignments, assignment])

        setNewAssignment({ patient_id: '', staff_id: '', staffRole: 'doctor' })
        setShowAddAssignmentModal(false)
        alert('Assignment created successfully!')

        // Refresh the assignments list
        fetchAssignments()
      } else {
        alert(data.message || 'Failed to create assignment. Please try again.')
      }
    } catch (error) {
      console.error('Error creating assignment:', error)
      alert('An error occurred while creating assignment. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRemoveAssignment = (assignmentId) => {
    if (window.confirm('Are you sure you want to remove this assignment?')) {
      setAssignments(assignments.filter(a => a.id !== assignmentId))
      alert('Assignment removed')
    }
  }

  const getStaffOptions = () => {
    // Filter staff by selected role
    return staff.filter(s => s.role === newAssignment.staffRole)
  }

  return (
    <div className="portal-container">
      <nav className="portal-nav">
        <h2>Admin Portal</h2>
        <div className="nav-links">
          <button className="nav-btn" onClick={() => navigate('/admin/staff')}>
            Staff Management
          </button>
          <button className="nav-btn active">Assignments</button>
          <button className="nav-btn" onClick={() => navigate('/admin/patients')}>
            Patients
          </button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="portal-content">
        <div className="page-header">
          <div>
            <h1>Patient-Staff Assignments</h1>
            <p>Manage relationships between patients and staff members</p>
          </div>
          <button className="add-btn" onClick={async () => {
            await fetchPatientsAndStaffIfNeeded()
            setShowAddAssignmentModal(true)
          }}>
            + New Assignment
          </button>
        </div>

        {isLoading ? (
          <div className="loading-container">
            <p>Loading assignments...</p>
          </div>
        ) : (
          <>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-number">{assignments.length}</div>
                <div className="stat-label">Total Assignments</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{[...new Set(assignments.map(a => a.patientName))].length}</div>
                <div className="stat-label">Patients with Care</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{[...new Set(assignments.map(a => a.staffName))].length}</div>
                <div className="stat-label">Active Staff Members</div>
              </div>
            </div>

            <div className="assignments-table-container">
              {assignments.length > 0 ? (
                <table className="assignments-table">
                  <thead>
                    <tr>
                      <th>Patient Name</th>
                      <th>Staff Member</th>
                      <th>Role</th>
                      <th>Assigned Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map(assignment => (
                      <tr key={assignment.id}>
                        <td className="patient-name">{assignment.patientName}</td>
                        <td className="staff-name">{assignment.staffName}</td>
                        <td>
                          <span className={`role-badge ${assignment.staffRole}`}>
                            {assignment.staffRole.charAt(0).toUpperCase() + assignment.staffRole.slice(1)}
                          </span>
                        </td>
                        <td>{assignment.assignedDate}</td>
                        <td>
                          <button
                            className="action-btn remove-btn"
                            onClick={() => handleRemoveAssignment(assignment.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                  <p>No assignments created yet</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showAddAssignmentModal && (
        <div className="modal-overlay" onClick={() => setShowAddAssignmentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Assignment</h2>
            <form onSubmit={handleAddAssignment} className="modal-form">
              <div className="form-field">
                <label htmlFor="patient_id">Patient</label>
                <select
                  id="patient_id"
                  value={newAssignment.patient_id}
                  onChange={(e) => setNewAssignment({ ...newAssignment, patient_id: e.target.value })}
                  required
                >
                  <option value="">Select a patient</option>
                  {patients.map((patient) => {
                    const patientName = patient.name || `${patient.first_name} ${patient.last_name}`;
                    const patientId = patient.id || patient.patient_id;
                    return (
                      <option key={patientId} value={patientId}>
                        {patientName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="staffRole">Staff Role</label>
                <select
                  id="staffRole"
                  value={newAssignment.staffRole}
                  onChange={(e) => setNewAssignment({ ...newAssignment, staffRole: e.target.value, staff_id: '' })}
                  required
                >
                  <option value="doctor">Doctor</option>
                  <option value="nurse">Nurse</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="staff_id">Staff Member</label>
                <select
                  id="staff_id"
                  value={newAssignment.staff_id}
                  onChange={(e) => setNewAssignment({ ...newAssignment, staff_id: e.target.value })}
                  required
                >
                  <option value="">Select staff member</option>
                  {getStaffOptions().map((staffMember) => {
                    const staffName = `${staffMember.first_name} ${staffMember.last_name}`;
                    return (
                      <option key={staffMember.id} value={staffMember.id}>
                        {staffName} ({staffMember.role})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddAssignmentModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Assignments
