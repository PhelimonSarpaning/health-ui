import { useState } from 'react'
import { apiPost } from '../../../utils/api'
import './StaffComponents.css'

function CreatePrescription({ patientId, onPrescriptionCreated }) {
  const [formData, setFormData] = useState({
    medication: '',
    dose: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const commonMedications = [
    'Lisinopril',
    'Metformin',
    'Amlodipine',
    'Simvastatin',
    'Omeprazole',
    'Albuterol',
    'Levothyroxine',
    'Metoprolol'
  ]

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
      const prescriptionData = {
        patient_id: patientId,
        medication: formData.medication,
        dose: formData.dose
      }

      const response = await apiPost('/api/add-prescription', prescriptionData)
      const data = await response.json()

      if (response.ok) {
        alert('Prescription created successfully!')
        // Reset form
        setFormData({
          medication: '',
          dose: ''
        })
        // Trigger refresh of patient data
        if (onPrescriptionCreated) {
          onPrescriptionCreated()
        }
      } else {
        alert(data.message || 'Failed to create prescription. Please try again.')
      }
    } catch (error) {
      console.error('Error creating prescription:', error)
      alert('An error occurred while creating prescription. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="staff-component-card">
      <h3>Create Prescription</h3>
      <form onSubmit={handleSubmit} className="staff-form">
        <div className="form-field">
          <label htmlFor="medication">Medication Name</label>
          <input
            type="text"
            id="medication"
            name="medication"
            value={formData.medication}
            onChange={handleChange}
            placeholder="Enter medication name"
            list="common-medications"
            required
          />
          <datalist id="common-medications">
            {commonMedications.map((med, index) => (
              <option key={index} value={med} />
            ))}
          </datalist>
        </div>

        <div className="form-field">
          <label htmlFor="dose">Dose</label>
          <input
            type="text"
            id="dose"
            name="dose"
            value={formData.dose}
            onChange={handleChange}
            placeholder="e.g., 10mg"
            required
          />
        </div>

        <button type="submit" className="submit-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Prescription'}
        </button>
      </form>
    </div>
  )
}

export default CreatePrescription
