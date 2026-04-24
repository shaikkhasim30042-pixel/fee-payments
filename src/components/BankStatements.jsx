import { useState, useEffect } from 'react'
import { Row, Col, Card, Badge, Table, Spinner, Alert as BSAlert, Form, Button, Modal } from 'react-bootstrap'
import { FiDownload, FiFilter, FiEye } from 'react-icons/fi'
import { bankStatementService } from '../services/api'

const BankStatements = () => {
  const [statements, setStatements] = useState([])
  const [filteredStatements, setFilteredStatements] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchUniversity, setSearchUniversity] = useState('')
  const [transactionType, setTransactionType] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showPdfModal, setShowPdfModal] = useState(false)
  const [pdfUrl, setPdfUrl] = useState('')
  const [pdfTitle, setPdfTitle] = useState('')

  useEffect(() => {
    fetchStatements()
  }, [])

  const fetchStatements = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await bankStatementService.getStatements()
      setStatements(response.data)
      setFilteredStatements(response.data)
      if (response.summary) {
        setSummary(response.summary)
      }
    } catch (err) {
      console.error('Error fetching statements:', err)
      setError('Failed to load bank statements')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = statements
    
    if (searchUniversity) {
      filtered = filtered.filter(s => 
        s.university.toLowerCase().includes(searchUniversity.toLowerCase())
      )
    }
    
    if (transactionType) {
      filtered = filtered.filter(s => s.type === transactionType)
    }

    if (statusFilter) {
      filtered = filtered.filter(s => s.status === statusFilter)
    }
    
    setFilteredStatements(filtered)
  }, [searchUniversity, transactionType, statusFilter, statements])

  const getTransactionBadge = (type) => {
    return type === 'credit' 
      ? <Badge bg="success">Credit</Badge>
      : <Badge bg="danger">Debit</Badge>
  }

  const getStatusBadge = (status) => {
    if (status === 'verified') {
      return <Badge bg="success">Verified</Badge>
    } else if (status === 'pending') {
      return <Badge bg="warning" text="dark">Pending</Badge>
    }
    return <Badge bg="secondary">Unknown</Badge>
  }

  const handleDownloadPDF = async (statementId) => {
    try {
      await bankStatementService.downloadPDF(statementId)
    } catch (err) {
      console.error('Error downloading PDF:', err)
      alert('Failed to download PDF. Please try again.')
    }
  }

  const handleViewPDF = async (statementId, title) => {
    try {
      const url = await bankStatementService.viewPDF(statementId)
      setPdfUrl(url)
      setPdfTitle(title)
      setShowPdfModal(true)
    } catch (err) {
      console.error('Error viewing PDF:', err)
      alert('Failed to view PDF. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" variant="primary" />
        <p className="mt-3">Loading bank statements...</p>
      </div>
    )
  }

  const totalCredits = filteredStatements
    .filter(s => s.type === 'credit')
    .reduce((sum, s) => sum + s.amount, 0)
  
  const totalDebits = filteredStatements
    .filter(s => s.type === 'debit')
    .reduce((sum, s) => sum + s.amount, 0)

  return (
    <div>
      <div className="mb-4">
        <h5 className="mb-3">
          <i className="bi bi-bank me-2"></i>
          Bank Statements
        </h5>
        
        {error && <BSAlert variant="danger">{error}</BSAlert>}
        
        <Row className="mb-3 g-3">
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-600 small">University</Form.Label>
              <Form.Control
                placeholder="Filter by university..."
                value={searchUniversity}
                onChange={(e) => setSearchUniversity(e.target.value)}
                size="sm"
              />
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-600 small">Transaction Type</Form.Label>
              <Form.Select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                size="sm"
              >
                <option value="">All Transactions</option>
                <option value="credit">Credit</option>
                <option value="debit">Debit</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={4}>
            <Form.Group>
              <Form.Label className="fw-600 small">Statement Status</Form.Label>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                size="sm"
              >
                <option value="">All Statuses</option>
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        <Row className="g-3 mb-3">
          <Col md={6}>
            <Card className="border-0 shadow-sm">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Total Credits</div>
                    <div className="fs-5 fw-bold text-success">
                      ₹{totalCredits.toLocaleString()}
                    </div>
                  </div>
                  <div className="text-success opacity-50">
                    <i className="bi bi-arrow-down-circle" style={{ fontSize: '2rem' }}></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="border-0 shadow-sm">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="text-muted small">Total Debits</div>
                    <div className="fs-5 fw-bold text-danger">
                      ₹{totalDebits.toLocaleString()}
                    </div>
                  </div>
                  <div className="text-danger opacity-50">
                    <i className="bi bi-arrow-up-circle" style={{ fontSize: '2rem' }}></i>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Card className="border-0 shadow-sm">
          <Card.Body>
            <div className="text-center">
              <div className="text-muted small">Net Flow</div>
              <div className={`fs-5 fw-bold ${totalCredits - totalDebits >= 0 ? 'text-success' : 'text-danger'}`}>
                ₹{(totalCredits - totalDebits).toLocaleString()}
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      <div className="table-responsive">
        <Table hover className="table-sm">
          <thead className="table-light">
            <tr>
              <th>Statement ID</th>
              <th>University</th>
              <th>Bank Name</th>
              <th>Date</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Description</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStatements.length > 0 ? (
              filteredStatements.map(statement => (
                <tr key={statement.id}>
                  <td className="fw-600">{statement.id}</td>
                  <td><small>{statement.university}</small></td>
                  <td><small>{statement.bankName}</small></td>
                  <td><small>{statement.date}</small></td>
                  <td>{getTransactionBadge(statement.type)}</td>
                  <td className={`fw-600 ${statement.type === 'credit' ? 'text-success' : 'text-danger'}`}>
                    ₹{statement.amount.toLocaleString()}
                  </td>
                  <td className="fw-600">₹{statement.balance.toLocaleString()}</td>
                  <td>{getStatusBadge(statement.status)}</td>
                  <td><small>{statement.description}</small></td>
                  <td>
                    <div className="d-flex gap-2">
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="text-primary p-0"
                        title="Download PDF"
                        onClick={() => handleDownloadPDF(statement.id)}
                      >
                        <FiDownload size={16} />
                      </Button>
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="text-info p-0"
                        title="View PDF"
                        onClick={() => handleViewPDF(statement.id, `${statement.university} - ${statement.date}`)}
                      >
                        <FiEye size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="text-center text-muted py-4">
                  No statements found
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      {/* PDF Viewer Modal */}
      <Modal show={showPdfModal} onHide={() => setShowPdfModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Bank Statement - {pdfTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ height: '600px', overflow: 'auto' }}>
          {pdfUrl && (
            <iframe 
              src={pdfUrl} 
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="PDF Viewer"
            />
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPdfModal(false)}>
            Close
          </Button>
          <Button 
            variant="primary" 
            onClick={() => handleDownloadPDF(pdfUrl.split('/').pop())}
          >
            <FiDownload className="me-2" />
            Download
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default BankStatements
