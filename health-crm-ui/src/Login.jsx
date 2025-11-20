import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import './Login.css'

function Login() {
  const [userType, setUserType] = useState('patient')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Call the backend API for authentication
      const response = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          role: userType
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Login failed. Please check your credentials.')
        setIsLoading(false)
        return
      }

      // Successful login - extract token and user data
      const { access_token, role, ...rest } = data

      // Use role from backend, fallback to selected userType
      const userRole = (role || userType).toLowerCase()

      const userData = {
        email,
        role: userRole,
        ...rest
      }

      // Save user data and token
      login(userData, access_token)

      console.log('Login successful. User role:', userRole)

      // Route to the appropriate portal based on user type
      switch(userRole) {
        case 'patient':
          navigate('/patient/dashboard')
          break
        case 'doctor':
        case 'nurse':
          navigate('/staff/patients')
          break
        case 'admin':
        case 'administrator':
          navigate('/admin/staff')
          break
        default:
          console.warn('Unknown role:', userRole, '- defaulting to patient dashboard')
          navigate('/patient/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
      alert('An error occurred during login. Please check your connection and try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">Health CRM Login</h1>

        <div className="user-type-selector">
          <button
            type="button"
            className={`user-type-btn ${userType === 'patient' ? 'active' : ''}`}
            onClick={() => setUserType('patient')}
          >
            Patient
          </button>
          <button
            type="button"
            className={`user-type-btn ${userType === 'doctor' ? 'active' : ''}`}
            onClick={() => setUserType('doctor')}
          >
            Doctor
          </button>
          <button
            type="button"
            className={`user-type-btn ${userType === 'nurse' ? 'active' : ''}`}
            onClick={() => setUserType('nurse')}
          >
            Nurse
          </button>
          <button
            type="button"
            className={`user-type-btn ${userType === 'admin' ? 'active' : ''}`}
            onClick={() => setUserType('admin')}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={isLoading}>
            {isLoading ? 'Logging in...' : `Login as ${userType.charAt(0).toUpperCase() + userType.slice(1)}`}
          </button>
        </form>

        <div className="login-footer">
          <a href="#" className="forgot-password">Forgot password?</a>
          <div className="signup-prompt">
            <p>Don't have an account? <Link to="/signup" className="signup-link">Create Patient Account</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login