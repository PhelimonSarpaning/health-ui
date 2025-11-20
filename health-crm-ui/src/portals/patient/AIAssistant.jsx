import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiGet, apiPost } from '../../utils/api'
import './PatientPortal.css'

function AIAssistant() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your AI Health Assistant. I can help answer questions about your medications, side effects, and general health information. How can I help you today?'
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [patientData, setPatientData] = useState(null)

  useEffect(() => {
    fetchPatientData()
  }, [])

  const fetchPatientData = async () => {
    try {
      const response = await apiGet('/api/patients/get-my-details')
      if (response.ok) {
        const data = await response.json()
        setPatientData(data)
      }
    } catch (error) {
      console.error('Error fetching patient data:', error)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    const currentInput = input
    setInput('')
    setIsLoading(true)

    try {
      const requestBody = {
        message: currentInput,
        patient_data: patientData
      }

      const response = await apiPost('/api/patients/chat', requestBody)

      if (response.ok) {
        const data = await response.json()
        const aiResponse = {
          role: 'assistant',
          content: data.response || data.message || 'I received your message but couldn\'t generate a response.'
        }
        setMessages(prev => [...prev, aiResponse])
      } else {
        const aiResponse = {
          role: 'assistant',
          content: 'I\'m sorry, I encountered an error processing your request. Please try again.'
        }
        setMessages(prev => [...prev, aiResponse])
      }
    } catch (error) {
      console.error('Error sending message:', error)
      const aiResponse = {
        role: 'assistant',
        content: 'I\'m sorry, I encountered an error processing your request. Please try again.'
      }
      setMessages(prev => [...prev, aiResponse])
    } finally {
      setIsLoading(false)
    }
  }

  const suggestedQuestions = [
    'What are the side effects of my current medications?',
    'When should I take Lisinopril?',
    'Can I take ibuprofen with my current medications?',
    'What should I do if I miss a dose?'
  ]

  return (
    <div className="portal-container">
      <nav className="portal-nav">
        <h2>Patient Portal</h2>
        <div className="nav-links">
          <button className="nav-btn" onClick={() => navigate('/patient/dashboard')}>
            Dashboard
          </button>
          <button className="nav-btn active">AI Assistant</button>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="portal-content">
        <div className="ai-assistant-container">
          <div className="chat-header">
            <h1>AI Health Assistant</h1>
            <p>Ask me about your medications and health information</p>
          </div>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                <div className="message-content">
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message assistant">
                <div className="message-content loading">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
          </div>

{/*           {messages.length === 1 && ( */}
{/*             <div className="suggested-questions"> */}
{/*               <h3>Suggested Questions:</h3> */}
{/*               <div className="questions-grid"> */}
{/*                 {suggestedQuestions.map((question, index) => ( */}
{/*                   <button */}
{/*                     key={index} */}
{/*                     className="question-btn" */}
{/*                     onClick={() => setInput(question)} */}
{/*                   > */}
{/*                     {question} */}
{/*                   </button> */}
{/*                 ))} */}
{/*               </div> */}
{/*             </div> */}
{/*           )} */}

          <form onSubmit={handleSendMessage} className="chat-input-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question here..."
              className="chat-input"
              disabled={isLoading}
            />
            <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AIAssistant
