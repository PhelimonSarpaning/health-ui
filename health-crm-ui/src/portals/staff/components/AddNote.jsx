import { useState } from 'react'
import { apiPost } from '../../../utils/api'
import './StaffComponents.css'

function AddNote({ patientId, onNoteAdded }) {
  const [formData, setFormData] = useState({
    note: ''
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
      const noteData = {
        patient_id: patientId,
        note: formData.note
      }

      const response = await apiPost('/api/add-note', noteData)
      const data = await response.json()

      if (response.ok) {
        alert('Note added successfully!')
        // Reset form
        setFormData({
          note: ''
        })
        // Trigger refresh of patient data
        if (onNoteAdded) {
          onNoteAdded()
        }
      } else {
        alert(data.message || 'Failed to add note. Please try again.')
      }
    } catch (error) {
      console.error('Error adding note:', error)
      alert('An error occurred while adding note. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="staff-component-card">
      <h3>Add Clinical Note</h3>
      <form onSubmit={handleSubmit} className="staff-form">
        <div className="form-field">
          <label htmlFor="note">Clinical Note</label>
          <textarea
            id="note"
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder="Enter clinical observations, patient updates, or important notes..."
            rows="8"
            required
            style={{ resize: 'vertical', minHeight: '120px' }}
          />
        </div>

        <button type="submit" className="submit-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add Note'}
        </button>
      </form>
    </div>
  )
}

export default AddNote
