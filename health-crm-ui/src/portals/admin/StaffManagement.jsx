import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '../../utils/api'
import './AdminPortal.css'

function StaffManagement() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [staff, setStaff] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const [showAddStaffModal, setShowAddStaffModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newStaff, setNewStaff] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: 'nurse',
    date_of_birth: '',
    temp_password: ''
  })

  useEffect(() => {
    fetchStaff()
  }, [])

  const fetchStaff = async () => {
    try {
      const response = await apiGet('/api/staff')

      if (response.ok) {
        const data = await response.json()
        // Map the API data to match our component structure
        const mappedStaff = (Array.isArray(data) ? data : data.staff || []).map(member => ({
          id: member.id || member.staff_id,
          name: `${member.first_name} ${member.last_name}`,
          first_name: member.first_name,
          last_name: member.last_name,
          role: member.role,
          email: member.email,
          hireDate: member.created ? new Date(member.created).toISOString().split('T')[0] : 'N/A',
          status: member.is_active ? 'active' : 'terminated',
          is_active: member.is_active
        }))
        setStaff(mappedStaff)
      } else {
        console.error('Failed to fetch staff')
        setStaff([])
      }
    } catch (error) {
      console.error('Error fetching staff:', error)
      setStaff([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleAddStaff = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const staffData = {
        first_name: newStaff.first_name,
        last_name: newStaff.last_name,
        email: newStaff.email,
        role: newStaff.role,
        date_of_birth: newStaff.date_of_birth,
        password: newStaff.temp_password,
        user_type: newStaff.role // Using role as user_type
      }

      const response = await apiPost('/api/create-account', staffData)
      const data = await response.json()

      if (response.ok) {
        // Clear form and close modal
        setNewStaff({ first_name: '', last_name: '', email: '', role: 'nurse', date_of_birth: '', temp_password: '' })
        setShowAddStaffModal(false)
        alert('Staff member added successfully!')

        // Refresh the staff list
        fetchStaff()
      } else {
        alert(data.message || 'Failed to add staff member. Please try again.')
      }
    } catch (error) {
      console.error('Error adding staff member:', error)
      alert('An error occurred while adding staff member. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFireStaff = async (staffId) => {
    if (window.confirm('Are you sure you want to terminate this staff member?')) {
      try {
        const response = await apiPost('/api/terminate', { staff_id: staffId })
        const data = await response.json()

        if (response.ok) {
          alert('Staff member terminated successfully')
          // Refresh the staff list
          fetchStaff()
        } else {
          alert(data.message || 'Failed to terminate staff member. Please try again.')
        }
      } catch (error) {
        console.error('Error terminating staff member:', error)
        alert('An error occurred while terminating staff member. Please try again.')
      }
    }
  }

  const handleReactivate = (staffId) => {
    setStaff(staff.map(s =>
      s.id === staffId ? { ...s, status: 'active' } : s
    ))
    alert('Staff member reactivated')
  }

  return (
    <div className="portal-container">
      <nav className="portal-nav">
        <h2>Admin Portal</h2>
        <div className="nav-links">
          <button className="nav-btn active">Staff Management</button>
          <button className="nav-btn" onClick={() => navigate('/admin/assignments')}>
            Assignments
          </button>
          <button className="nav-btn" onClick={() => navigate('/admin/patients')}>
            Patients
          </button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="portal-content">
        <div className="page-header">
          <div>
            <h1>Staff Management</h1>
            <p>Hire, manage, and view all staff members</p>
          </div>
          <button className="add-btn" onClick={() => setShowAddStaffModal(true)}>
            + Add New Staff
          </button>
        </div>

        {isLoading ? (
          <div className="loading-container">
            <p>Loading staff members...</p>
          </div>
        ) : (
          <>
            <div className="stats-cards">
              <div className="stat-card">
                <div className="stat-number">{staff.filter(s => s.status === 'active').length}</div>
                <div className="stat-label">Active Staff</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{staff.filter(s => s.role === 'doctor' && s.status === 'active').length}</div>
                <div className="stat-label">Active Doctors</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{staff.filter(s => s.role === 'nurse' && s.status === 'active').length}</div>
                <div className="stat-label">Active Nurses</div>
              </div>
            </div>

            <div className="staff-table-container">
          <table className="staff-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Email</th>
                <th>Hire Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map(member => (
                <tr key={member.id}>
                  <td className="staff-name">{member.name}</td>
                  <td>
                    <span className={`role-badge ${member.role}`}>
                      {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                    </span>
                  </td>
                  <td>{member.email}</td>
                  <td>{member.hireDate}</td>
                  <td>
                    <span className={`status-badge ${member.status}`}>
                      {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                    </span>
                  </td>
                  <td>
                    {member.status === 'active' ? (
                      <button
                        className="action-btn fire-btn"
                        onClick={() => handleFireStaff(member.id)}
                      >
                        Terminate
                      </button>
                    ) : (
                      <button
                        className="action-btn reactivate-btn"
                        onClick={() => handleReactivate(member.id)}
                      >
                        Reactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          </>
        )}
      </div>

      {showAddStaffModal && (
        <div className="modal-overlay" onClick={() => setShowAddStaffModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Add New Staff Member</h2>
            <form onSubmit={handleAddStaff} className="modal-form">
              <div className="form-field">
                <label htmlFor="first_name">First Name *</label>
                <input
                  type="text"
                  id="first_name"
                  value={newStaff.first_name}
                  onChange={(e) => setNewStaff({ ...newStaff, first_name: e.target.value })}
                  placeholder="Enter first name"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="last_name">Last Name *</label>
                <input
                  type="text"
                  id="last_name"
                  value={newStaff.last_name}
                  onChange={(e) => setNewStaff({ ...newStaff, last_name: e.target.value })}
                  placeholder="Enter last name"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="role">Role *</label>
                <select
                  id="role"
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                  required
                >
                  <option value="nurse">Nurse</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="date_of_birth">Date of Birth *</label>
                <input
                  type="date"
                  id="date_of_birth"
                  value={newStaff.date_of_birth}
                  onChange={(e) => setNewStaff({ ...newStaff, date_of_birth: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="temp_password">Temporary Password *</label>
                <input
                  type="password"
                  id="temp_password"
                  value={newStaff.temp_password}
                  onChange={(e) => setNewStaff({ ...newStaff, temp_password: e.target.value })}
                  placeholder="Enter temporary password"
                  minLength={6}
                  required
                />
                <small style={{ color: '#666', fontSize: '12px' }}>Minimum 6 characters. Staff will use this to login.</small>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddStaffModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Adding...' : 'Add Staff Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default StaffManagement
