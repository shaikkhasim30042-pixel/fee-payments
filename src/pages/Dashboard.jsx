import { useState, useEffect } from 'react'
import { Row, Col, Card, Badge, Table, ProgressBar, Spinner, Alert as BSAlert } from 'react-bootstrap'
import { FiAlertCircle, FiCheckCircle, FiTrendingUp, FiDollarSign } from 'react-icons/fi'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { dashboardService } from '../services/api'
import UniversityReview from '../components/UniversityReview'

const Dashboard = ({ user }) => {
  const [kpiData, setKpiData] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [complianceTrend, setComplianceTrend] = useState([])
  const [universityData, setUniversityData] = useState([])
  const [paymentStatus, setPaymentStatus] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const data = await dashboardService.getAllDashboardData()
        
        setKpiData(data.kpis)
        setAlerts(data.alerts)
        setComplianceTrend(data.trends)
        setUniversityData(data.universities)
        setPaymentStatus(data.paymentStatus)
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Failed to load dashboard data. Make sure the backend server is running on http://localhost:5000')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" variant="primary" className="mb-3">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p>Loading dashboard data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <BSAlert variant="danger" className="mb-4">
        <i className="bi bi-exclamation-circle me-2"></i>
        <strong>Connection Error:</strong> {error}
      </BSAlert>
    )
  }

  // Fallback data if not loaded (shouldn't happen in normal flow)
  if (!kpiData) {
    return (
      <BSAlert variant="warning">
        <i className="bi bi-info-circle me-2"></i>
        No dashboard data available
      </BSAlert>
    )
  }

  // Compliance Trend
  const complianceTrendFinal = complianceTrend && complianceTrend.length > 0 ? complianceTrend : [
    { month: 'Jan', compliant: 88, nonCompliant: 12 },
    { month: 'Feb', compliant: 89, nonCompliant: 11 },
    { month: 'Mar', compliant: 90, nonCompliant: 10 },
    { month: 'Apr', compliant: 91, nonCompliant: 9 },
    { month: 'May', compliant: 92, nonCompliant: 8 },
    { month: 'Jun', compliant: 92.9, nonCompliant: 7.1 }
  ]

  // University Distribution - use fetched data or fallback
  const universityDataFinal = universityData && universityData.length > 0 ? universityData : [
    { name: 'Central University', value: 1200, compliant: 1150 },
    { name: 'Metropolitan University', value: 1100, compliant: 1020 },
    { name: 'State University', value: 992, compliant: 917 },
    { name: 'Technical Institute', value: 1108, compliant: 1000 }
  ]

  // Payment Status Distribution - use fetched data or fallback
  const paymentStatusFinal = paymentStatus && paymentStatus.length > 0 ? paymentStatus : [
    { name: 'On-Time', value: 3850, color: '#198754' },
    { name: 'Late (1-7 days)', value: 420, color: '#ffc107' },
    { name: 'Late (>7 days)', value: 80, color: '#dc3545' },
    { name: 'Pending', value: 50, color: '#0dcaf0' }
  ]

  const getAlertClass = (type) => {
    switch(type) {
      case 'fraud': return 'alert-fraud'
      case 'discrepancy': return 'alert-discrepancy'
      case 'compliance': return 'alert-compliance'
      default: return 'alert-success'
    }
  }

  const getSeverityBadge = (severity) => {
    if (severity === 'High') return <Badge bg="danger">High</Badge>
    if (severity === 'Medium') return <Badge bg="warning" text="dark">Medium</Badge>
    return <Badge bg="info">Low</Badge>
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Audit & Compliance Dashboard</h1>
        <p className="text-muted">Real-time monitoring of university affiliation and fee compliance across 3 universities and 4,400 affiliated colleges</p>
      </div>

      {/* User Status Alert */}
      {user ? (
        <div className="alert alert-success alert-dismissible fade show mb-4" role="alert">
          <i className="bi bi-check-circle-fill me-2"></i>
          <strong>Welcome, {user.name}!</strong> You are logged in as {user.email}
        </div>
      ) : (
        <div className="alert alert-warning alert-dismissible fade show mb-4" role="alert">
          <i className="bi bi-info-circle me-2"></i>
          <strong>Not logged in.</strong> Please log in to access personalized audit features.
        </div>
      )}

      {/* KPI Cards */}
      <Row className="mb-4 gx-3">
        <Col lg={3} md={6} className="mb-3">
          <div className="kpi-card">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="kpi-number text-primary">{kpiData.totalAffiliations}</div>
                <div className="kpi-label">Total Affiliations</div>
                <div className="kpi-subtitle">Across 3 universities</div>
              </div>
              <div style={{ fontSize: '2rem', color: '#0d6efd', opacity: 0.2 }}>
                <FiTrendingUp />
              </div>
            </div>
          </div>
        </Col>

        <Col lg={3} md={6} className="mb-3">
          <div className="kpi-card">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="kpi-number text-success">{kpiData.complianceRate}%</div>
                <div className="kpi-label">Compliance Rate</div>
                <div className="kpi-subtitle">{kpiData.compliantAffiliations} compliant</div>
              </div>
              <div style={{ fontSize: '2rem', color: '#198754', opacity: 0.2 }}>
                <FiCheckCircle />
              </div>
            </div>
          </div>
        </Col>

        <Col lg={3} md={6} className="mb-3">
          <div className="kpi-card">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="kpi-number text-warning">{kpiData.discrepanciesDetected}</div>
                <div className="kpi-label">Discrepancies Detected</div>
                <div className="kpi-subtitle">Requiring review</div>
              </div>
              <div style={{ fontSize: '2rem', color: '#ffc107', opacity: 0.2 }}>
                <FiAlertCircle />
              </div>
            </div>
          </div>
        </Col>

        <Col lg={3} md={6} className="mb-3">
          <div className="kpi-card">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="kpi-number text-danger">{kpiData.fraudCasesDetected}</div>
                <div className="kpi-label">Fraud Cases Detected</div>
                <div className="kpi-subtitle">High-severity alerts</div>
              </div>
              <div style={{ fontSize: '2rem', color: '#dc3545', opacity: 0.2 }}>
                <FiAlertCircle />
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Active Alerts */}
      <Row className="mb-4">
        <Col xs={12}>
          <div className="report-card">
            <div className="report-card-header">
              <h5 className="report-card-title mb-0">
                <i className="bi bi-exclamation-triangle me-2"></i>
                Active Alerts & Anomalies
              </h5>
              <Badge bg="danger">{alerts.length} Active</Badge>
            </div>
            <div className="table-responsive">
              <table className="table table-custom">
                <thead>
                  <tr>
                    <th>University / College</th>
                    <th>Issue Description</th>
                    <th>Type</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map(alert => (
                    <tr key={alert.id}>
                      <td>
                        <div>
                          <strong>{alert.university}</strong>
                          <div className="text-muted small">{alert.college}</div>
                        </div>
                      </td>
                      <td>{alert.issue}</td>
                      <td>
                        <Badge bg={alert.type === 'fraud' ? 'danger' : alert.type === 'discrepancy' ? 'warning' : 'info'}>
                          {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
                        </Badge>
                      </td>
                      <td>{getSeverityBadge(alert.severity)}</td>
                      <td>
                        <Badge bg={alert.status === 'Active' ? 'danger' : 'warning'}>
                          {alert.status}
                        </Badge>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary">Review</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Col>
      </Row>

      {/* Charts Row */}
      <Row className="mb-4 gx-3">
        <Col lg={6}>
          <div className="chart-container">
            <h6 className="mb-3">Compliance Trend (Last 6 Months)</h6>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={complianceTrendFinal}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="compliant" stroke="#198754" name="Compliant %" strokeWidth={2} />
                <Line type="monotone" dataKey="nonCompliant" stroke="#dc3545" name="Non-Compliant %" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Col>

        <Col lg={6}>
          <div className="chart-container">
            <h6 className="mb-3">Affiliations by University</h6>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={universityDataFinal}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" interval={0} angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="compliant" stackId="a" fill="#198754" name="Compliant" />
                <Bar dataKey="value" fill="#dc3545" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Col>
      </Row>

      {/* Payment Status Distribution */}
      <Row className="mb-4">
        <Col lg={6}>
          <div className="chart-container">
            <h6 className="mb-3">Payment Status Distribution</h6>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie 
                  data={paymentStatusFinal} 
                  cx="50%" 
                  cy="50%" 
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {paymentStatusFinal.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Col>

        <Col lg={6}>
          <div className="report-card">
            <h6 className="mb-3">Compliance Summary</h6>
            
            <div className="mb-3">
              <div className="compliance-meter-label">
                <span>Fee Compliance</span>
                <strong>{kpiData.complianceRate}%</strong>
              </div>
              <ProgressBar now={kpiData.complianceRate} variant="success" className="compliance-meter" />
            </div>

            <div className="mb-3">
              <div className="compliance-meter-label">
                <span>Student Count Match</span>
                <strong>94.2%</strong>
              </div>
              <ProgressBar now={94.2} variant="success" className="compliance-meter" />
            </div>

            <div className="mb-3">
              <div className="compliance-meter-label">
                <span>Document Verification</span>
                <strong>89.5%</strong>
              </div>
              <ProgressBar now={89.5} variant="warning" className="compliance-meter" />
            </div>

            <div className="mb-3">
              <div className="compliance-meter-label">
                <span>Bank Reconciliation</span>
                <strong>97.8%</strong>
              </div>
              <ProgressBar now={97.8} variant="success" className="compliance-meter" />
            </div>

            <hr />

            <div className="small">
              <strong>Key Metrics:</strong>
              <ul className="mb-0 mt-2">
                <li>Audit Time Reduced: <strong>65%</strong></li>
                <li>Manual Intervention: <strong>23%</strong> of previous</li>
                <li>False Positives: <strong>&lt;5%</strong></li>
              </ul>
            </div>
          </div>
        </Col>
      </Row>

      {/* Summary Statistics */}
      <Row className="mb-4">
        <Col xs={12}>
          <Card>
            <Card.Body>
              <h6 className="mb-3">PoC Performance Summary</h6>
              <Row>
                <Col md={3} className="text-center border-end">
                  <div className="mb-2">
                    <h4 className="text-success mb-0">3</h4>
                  </div>
                  <small className="text-muted">Universities Covered</small>
                </Col>
                <Col md={3} className="text-center border-end">
                  <div className="mb-2">
                    <h4 className="text-primary mb-0">4,400</h4>
                  </div>
                  <small className="text-muted">Colleges Verified</small>
                </Col>
                <Col md={3} className="text-center border-end">
                  <div className="mb-2">
                    <h4 className="text-warning mb-0">2.5 days</h4>
                  </div>
                  <small className="text-muted">Avg Audit Time</small>
                </Col>
                <Col md={3} className="text-center">
                  <div className="mb-2">
                    <h4 className="text-success mb-0">92.9%</h4>
                  </div>
                  <small className="text-muted">Accuracy Rate</small>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* University Review Status Section */}
      <Row className="mb-4">
        <Col xs={12}>
          <UniversityReview />
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
