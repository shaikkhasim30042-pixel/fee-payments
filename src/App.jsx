import { useState } from 'react'
import { Container, Navbar, Nav, Button } from 'react-bootstrap'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './App.css'
import Dashboard from './pages/Dashboard'
import ComplianceReports from './pages/ComplianceReports'
import FeeReceipts from './components/FeeReceipts'
import BankStatements from './components/BankStatements'
import Header from './components/Header'

function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [user, setUser] = useState(null)

  return (
    <div className="app-container">
      <Header activePage={activePage} setActivePage={setActivePage} user={user} setUser={setUser} />
      
      <main className="main-content">
        <Container fluid className="py-4">
          {activePage === 'dashboard' && <Dashboard user={user} />}
          {activePage === 'reports' && <ComplianceReports />}
          {activePage === 'feeReceipts' && <FeeReceipts />}
          {activePage === 'bankStatements' && <BankStatements />}
          {activePage === 'about' && (
            <div className="alert alert-info">
              <h4>University Affiliation & Fee Compliance System</h4>
              <p>State Audit Department - AI-Based Automated Verification Platform</p>
              <p className="mb-0 small mt-3">PoC Version 2.0 | For 6 Universities | Affiliation, Fee Compliance & Payment Management Workflows</p>
            </div>
          )}
        </Container>
      </main>

      <footer className="footer mt-5 py-4 bg-light">
        <Container fluid>
          <div className="row">
            <div className="col-md-6">
              <small className="text-muted">
                © 2026 State Audit Department - University Affiliation Verification Portal
              </small>
            </div>
            <div className="col-md-6 text-md-end">
              <small className="text-muted">
                Data Privacy Compliant | Secured & Audited
              </small>
            </div>
          </div>
        </Container>
      </footer>
    </div>
  )
}

export default App
