import { useState, useEffect } from 'react'
import { Row, Col, Card, Badge, Table, Spinner, Alert as BSAlert, Form, Button, Modal } from 'react-bootstrap'
import { FiDownload, FiSearch, FiFilter, FiEye, FiFlag } from 'react-icons/fi'
import { feeReceiptService } from '../services/api'

const FeeReceipts = () => {
  const [receipts, setReceipts] = useState([])
  const [filteredReceipts, setFilteredReceipts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchUniversity, setSearchUniversity] = useState('')
  const [searchStatus, setSearchStatus] = useState('')
  const [showPDFModal, setShowPDFModal] = useState(false)
  const [pdfUrl, setPdfUrl] = useState('')
  const [selectedReceipt, setSelectedReceipt] = useState(null)

  useEffect(() => {
    fetchReceipts()
  }, [])

  const fetchReceipts = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await feeReceiptService.getReceipts()
      setReceipts(response.data)
      setFilteredReceipts(response.data)
    } catch (err) {
      console.error('Error fetching receipts:', err)
      setError('Failed to load fee receipts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = receipts
    
    if (searchUniversity) {
      filtered = filtered.filter(r => 
        r.university.toLowerCase().includes(searchUniversity.toLowerCase())
      )
    }
    
    if (searchStatus) {
      filtered = filtered.filter(r => r.status === searchStatus)
    }
    
    setFilteredReceipts(filtered)
  }, [searchUniversity, searchStatus, receipts])

  const getStatusBadge = (status) => {
    if (status === 'Paid') return <Badge bg="success">{status}</Badge>
    if (status === 'Verified') return <Badge bg="info">{status}</Badge>
    return <Badge bg="warning">{status}</Badge>
  }

  const getMismatchBadge = (mismatch) => {
    if (mismatch) {
      return (
        <Badge bg="danger" className="d-flex align-items-center gap-1" title="Amount mismatch detected with bank statement">
          <FiFlag size={12} /> Mismatch
        </Badge>
      )
    }
    return <Badge bg="success">OK</Badge>
  }

  const handleDownloadPDF = async (receipt) => {
    try {
      if (!receipt.pdfFile) {
        alert('PDF not available for this receipt')
        return
      }
      await feeReceiptService.downloadPDF(receipt.id)
    } catch (err) {
      console.error('Error downloading PDF:', err)
      alert('Failed to download PDF')
    }
  }

  const handleViewPDF = async (receipt) => {
    try {
      if (!receipt.pdfFile) {
        alert('PDF not available for this receipt')
        return
      }
      const url = await feeReceiptService.viewPDF(receipt.id)
      setPdfUrl(url)
      setSelectedReceipt(receipt)
      setShowPDFModal(true)
    } catch (err) {
      console.error('Error viewing PDF:', err)
      alert('Failed to view PDF')
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status" variant="primary" />
        <p className="mt-3">Loading fee receipts...</p>
      </div>
    )
  }

  const totalAmount = filteredReceipts.reduce((sum, r) => sum + r.amount, 0)

  return (
    <div>
      <div className="mb-4">
        <h5 className="mb-3">
          <i className="bi bi-receipt me-2"></i>
          Fee Receipts
        </h5>
        
        {error && <BSAlert variant="danger">{error}</BSAlert>}
        
        <Row className="mb-3 g-3">
          <Col md={6}>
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
          <Col md={6}>
            <Form.Group>
              <Form.Label className="fw-600 small">Status</Form.Label>
              <Form.Select
                value={searchStatus}
                onChange={(e) => setSearchStatus(e.target.value)}
                size="sm"
              >
                <option value="">All Statuses</option>
                <option value="Paid">Paid</option>
                <option value="Verified">Verified</option>
                <option value="Pending">Pending</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        <Card className="border-0 shadow-sm mb-3">
          <Card.Body>
            <Row className="text-center">
              <Col md={3}>
                <div>
                  <div className="text-muted small">Total Receipts</div>
                  <div className="fs-5 fw-bold">{filteredReceipts.length}</div>
                </div>
              </Col>
              <Col md={3}>
                <div>
                  <div className="text-muted small">Total Amount</div>
                  <div className="fs-5 fw-bold text-success">₹{totalAmount.toLocaleString()}</div>
                </div>
              </Col>
              <Col md={3}>
                <div>
                  <div className="text-muted small">Paid</div>
                  <div className="fs-5 fw-bold text-primary">
                    {filteredReceipts.filter(r => r.status === 'Paid').length}
                  </div>
                </div>
              </Col>
              <Col md={3}>
                <div>
                  <div className="text-muted small">Pending</div>
                  <div className="fs-5 fw-bold text-warning">
                    {filteredReceipts.filter(r => r.status === 'Pending').length}
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>

      <div className="table-responsive">
        <Table hover className="table-sm">
          <thead className="table-light">
            <tr>
              <th>Receipt ID</th>
              <th>University</th>
              <th>College</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Verification</th>
              <th>Reference</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredReceipts.length > 0 ? (
              filteredReceipts.map(receipt => (
                <tr key={receipt.id} className={receipt.mismatch ? 'table-danger-light' : ''}>
                  <td className="fw-600">{receipt.id}</td>
                  <td><small>{receipt.university}</small></td>
                  <td><small>{receipt.college}</small></td>
                  <td className="fw-600">₹{receipt.amount.toLocaleString()}</td>
                  <td><small>{receipt.date}</small></td>
                  <td>{getStatusBadge(receipt.status)}</td>
                  <td>{getMismatchBadge(receipt.mismatch)}</td>
                  <td><small className="text-muted">{receipt.reference}</small></td>
                  <td>
                    {receipt.pdfFile ? (
                      <div className="d-flex gap-2">
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="text-primary p-0"
                          title="Download PDF"
                          onClick={() => handleDownloadPDF(receipt)}
                        >
                          <FiDownload size={14} />
                        </Button>
                        <Button 
                          variant="link" 
                          size="sm" 
                          className="text-info p-0"
                          title="View PDF"
                          onClick={() => handleViewPDF(receipt)}
                        >
                          <FiEye size={14} />
                        </Button>
                      </div>
                    ) : (
                      <Badge bg="light" text="dark">No PDF</Badge>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="text-center text-muted py-4">
                  No receipts found
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>

      {/* PDF Viewer Modal */}
      <Modal show={showPDFModal} onHide={() => setShowPDFModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedReceipt && `${selectedReceipt.id} - ${selectedReceipt.university}`}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ height: '600px' }}>
          {pdfUrl && (
            <iframe
              src={pdfUrl}
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="PDF Viewer"
            />
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPDFModal(false)}>
            Close
          </Button>
          {selectedReceipt && (
            <Button 
              variant="primary" 
              onClick={() => handleDownloadPDF(selectedReceipt)}
            >
              <FiDownload className="me-2" />
              Download
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default FeeReceipts
