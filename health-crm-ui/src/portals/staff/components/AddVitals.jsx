import { useState } from 'react'
import { apiPost } from '../../../utils/api'
import './StaffComponents.css'

function AddVitals({ patientId, onVitalAdded }) {
  const [formData, setFormData] = useState({
    bloodPressure: '',
    heartRate: '',
    temperature: '',
    weight: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const vitalsData = {
        patient_id: patientId,
        blood_pressure: formData.bloodPressure,
        heart_rate: formData.heartRate,
        temperature: formData.temperature,
        weight: formData.weight
      }

      const response = await apiPost('/api/add-vitals', vitalsData)
      const data = await response.json()

      if (response.ok) {
        alert('Vitals added successfully!')
        // Reset form
        setFormData({
          bloodPressure: '',
          heartRate: '',
          temperature: '',
          weight: ''
        })
        // Trigger refresh of patient data
        if (onVitalAdded) {
          onVitalAdded()
        }
      } else {
        alert(data.message || 'Failed to add vitals. Please try again.')
      }
    } catch (error) {
      console.error('Error adding vitals:', error)
      alert('An error occurred while adding vitals. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="staff-component-card">
      <h3>Add Vitals</h3>
      <form onSubmit={handleSubmit} className="staff-form">
        <div className="form-field">
          <label htmlFor="bloodPressure">Blood Pressure</label>
          <input
            type="text"
            id="bloodPressure"
            name="bloodPressure"
            value={formData.bloodPressure}
            onChange={handleChange}
            placeholder="120/80"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="heartRate">Heart Rate (bpm)</label>
          <input
            type="text"
            id="heartRate"
            name="heartRate"
            value={formData.heartRate}
            onChange={handleChange}
            placeholder="72"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="temperature">Temperature (°F)</label>
          <input
            type="text"
            id="temperature"
            name="temperature"
            value={formData.temperature}
            onChange={handleChange}
            placeholder="98.6"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="weight">Weight (lbs)</label>
          <input
            type="text"
            id="weight"
            name="weight"
            value={formData.weight}
            onChange={handleChange}
            placeholder="165"
            required
          />
        </div>

        <button type="submit" className="submit-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add Vitals'}
        </button>
      </form>
    </div>
  )
}

export default AddVitals
