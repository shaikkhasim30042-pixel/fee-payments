import { useState } from 'react'
import { Modal, Form, Button, Alert } from 'react-bootstrap'
import { authService } from '../services/api'

export default function ForgotPasswordModal({ show, onHide, onBackToLogin }) {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')

    if (!email) {
      setError('Please enter your email address')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address')
      return
    }

    setLoading(true)
    
    try {
      const response = await authService.forgotPassword(email)
      if (response.success) {
        setSubmitted(true)
      } else {
        setError(response.message || 'Failed to process password reset')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to connect to server. Make sure backend is running.')
      console.error('Forgot password error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setEmail('')
    setSubmitted(false)
    setError('')
    onHide()
  }

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-key me-2"></i>
          Reset Password
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {submitted ? (
          <div className="text-center">
            <div className="mb-3" style={{ fontSize: '3rem', color: '#198754' }}>
              <i className="bi bi-check-circle"></i>
            </div>
            <h6>Password Reset Link Sent</h6>
            <p className="text-muted small mb-3">
              We've sent a password reset link to <strong>{email}</strong>. Please check your email and follow the instructions to reset your password.
            </p>
            <Alert variant="info" className="small">
              If you don't receive the email within 5 minutes, please check your spam folder or try again.
            </Alert>
          </div>
        ) : (
          <>
            {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
            
            <p className="text-muted small mb-3">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            <Form onSubmit={handleReset}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-600">Email Address</Form.Label>
                <Form.Control 
                  type="email" 
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </Form.Group>

              <div className="d-grid gap-2">
                <Button 
                  variant="primary" 
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </Button>
              </div>
            </Form>
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button 
          variant="secondary" 
          onClick={() => {
            handleClose()
            onBackToLogin()
          }}
        >
          {submitted ? 'Close' : 'Back to Login'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
