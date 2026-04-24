import { useState } from 'react'
import { Modal, Form, Button, Alert, Spinner } from 'react-bootstrap'
import { authService } from '../services/api'

export default function LoginModal({ show, onHide, onForgotPassword, onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter both email and password')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address')
      return
    }

    setLoading(true)
    
    try {
      const response = await authService.login(email, password)
      if (response.success) {
        onLoginSuccess(response.user)
        setEmail('')
        setPassword('')
        onHide()
      } else {
        setError(response.message || 'Login failed')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to connect to server. Make sure backend is running.')
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-lock me-2"></i>
          Auditor Login
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
        
        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-600">Email Address</Form.Label>
            <Form.Control 
              type="email" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label className="fw-600">Password</Form.Label>
            <Form.Control 
              type="password" 
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </Form.Group>

          <div className="d-grid gap-2">
            <Button 
              variant="primary" 
              type="submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </div>
        </Form>

        <hr className="my-3" />

        <div className="text-center">
          <small className="text-muted">
            Forgot your password?{' '}
            <button 
              className="btn btn-link btn-sm p-0"
              onClick={() => {
                onHide()
                onForgotPassword()
              }}
            >
              Reset it here
            </button>
          </small>
        </div>

        <div className="alert alert-info mt-3 mb-0 small">
          <strong>Demo Credentials:</strong>
          <br />Email: auditor@example.com
          <br />Password: any password
        </div>
      </Modal.Body>
    </Modal>
  )
}
