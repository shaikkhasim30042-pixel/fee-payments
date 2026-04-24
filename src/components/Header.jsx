import { useState } from 'react'
import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap'
import LoginModal from './LoginModal'
import ForgotPasswordModal from './ForgotPasswordModal'

export default function Header({ activePage, setActivePage, user, setUser }) {
  const [showLogin, setShowLogin] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)

  const handleLoginSuccess = (userData) => {
    setUser(userData)
  }

  const handleLogout = () => {
    setUser(null)
  }

  return (
    <>
      <Navbar expand="lg" className="navbar-custom sticky-top" style={{ background: 'linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%)' }}>
        <Container fluid>
          <Navbar.Brand href="#" className="text-white">
            <i className="bi bi-shield-check me-2"></i>
            University Affiliation System
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="border-white" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto align-items-center">
              <Nav.Link 
                className={`text-white fw-500 ${activePage === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActivePage('dashboard')}
              >
                <i className="bi bi-speedometer2 me-2"></i>
                Dashboard
              </Nav.Link>
              <Nav.Link 
                className={`text-white fw-500 ${activePage === 'reports' ? 'active' : ''}`}
                onClick={() => setActivePage('reports')}
              >
                <i className="bi bi-file-earmark-pdf me-2"></i>
                Reports
              </Nav.Link>
              <Nav.Link 
                className={`text-white fw-500 ${activePage === 'feeReceipts' ? 'active' : ''}`}
                onClick={() => setActivePage('feeReceipts')}
              >
                <i className="bi bi-receipt me-2"></i>
                Fee Receipts
              </Nav.Link>
              <Nav.Link 
                className={`text-white fw-500 ${activePage === 'bankStatements' ? 'active' : ''}`}
                onClick={() => setActivePage('bankStatements')}
              >
                <i className="bi bi-bank me-2"></i>
                Bank Statements
              </Nav.Link>
              <Nav.Link 
                className={`text-white fw-500 ${activePage === 'about' ? 'active' : ''}`}
                onClick={() => setActivePage('about')}
              >
                <i className="bi bi-info-circle me-2"></i>
                About
              </Nav.Link>
              
              <div className="ms-3 ps-3 border-start border-white-50">
                {user ? (
                  <Dropdown>
                    <Dropdown.Toggle variant="light" size="sm" id="user-dropdown">
                      <i className="bi bi-person-circle me-2"></i>
                      {user.name}
                    </Dropdown.Toggle>
                    <Dropdown.Menu align="end">
                      <Dropdown.Item disabled>
                        <i className="bi bi-envelope me-2"></i>
                        {user.email}
                      </Dropdown.Item>
                      <Dropdown.Divider />
                      <Dropdown.Item href="#profile">
                        <i className="bi bi-person me-2"></i>
                        Profile
                      </Dropdown.Item>
                      <Dropdown.Item href="#settings">
                        <i className="bi bi-gear me-2"></i>
                        Settings
                      </Dropdown.Item>
                      <Dropdown.Divider />
                      <Dropdown.Item onClick={handleLogout}>
                        <i className="bi bi-door-left me-2"></i>
                        Logout
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                ) : (
                  <Button 
                    variant="light" 
                    size="sm"
                    onClick={() => setShowLogin(true)}
                  >
                    <i className="bi bi-door-right me-2"></i>
                    Login
                  </Button>
                )}
              </div>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <LoginModal 
        show={showLogin} 
        onHide={() => setShowLogin(false)}
        onForgotPassword={() => setShowForgotPassword(true)}
        onLoginSuccess={handleLoginSuccess}
      />

      <ForgotPasswordModal 
        show={showForgotPassword} 
        onHide={() => setShowForgotPassword(false)}
        onBackToLogin={() => setShowLogin(true)}
      />
    </>
  )
}
