import { useState, useEffect } from 'react'
import { Row, Col, Card, Badge, Button, Form, Table, Modal, Tabs, Tab, Spinner, Alert as BSAlert } from 'react-bootstrap'
import { FiDownload, FiEye, FiFilter, FiUpload, FiFile, FiX } from 'react-icons/fi'
import { reportsService, pdfUploadService } from '../services/api'

const ComplianceReports = () => {
  const [selectedReport, setSelectedReport] = useState(null)
  const [showDetail, setShowDetail] = useState(false)
  const [filterUniversity, setFilterUniversity] = useState('all')
  const [reports, setReports] = useState([])
  const [detailedFindings, setDetailedFindings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [uploadedPDFs, setUploadedPDFs] = useState([])
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadFile, setUploadFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [showPDFViewer, setShowPDFViewer] = useState(false)
  const [currentPDFUrl, setCurrentPDFUrl] = useState('')
  const [currentPDFName, setCurrentPDFName] = useState('')

  useEffect(() => {
    async function fetchReports() {
      try {
        setLoading(true)
        setError(null)
        const response = await reportsService.getReports()
        setReports(response.data)
        
        // Fetch findings
        const findingsResponse = await reportsService.getFindings()
        setDetailedFindings(findingsResponse.data)

        // Fetch uploaded PDFs
        const pdfsResponse = await pdfUploadService.listUploadedPDFs()
        setUploadedPDFs(pdfsResponse.data || [])
      } catch (err) {
        console.error('Error fetching reports:', err)
        setError('Failed to load reports. Make sure the backend server is running.')
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [])

  const filteredReports = filterUniversity === 'all' 
    ? reports 
    : reports.filter(r => r.university.toLowerCase().includes(filterUniversity.toLowerCase()))

  const handleViewDetails = async (report) => {
    try {
      // Fetch detailed report information
      const detailedReport = await reportsService.getReportDetails(report.id)
      
      if (detailedReport.success) {
        setSelectedReport(detailedReport.data)
        setDetailedFindings(detailedReport.data.findings || [])
      } else {
        setSelectedReport(report)
        setDetailedFindings([])
      }
    } catch (err) {
      console.error('Error fetching report details:', err)
      // Fallback to basic report data
      setSelectedReport(report)
      setDetailedFindings([])
    }
    setShowDetail(true)
  }

  const getStatusBadge = (status) => {
    if (status === 'Completed') return <Badge bg="success">{status}</Badge>
    if (status === 'Processing') return <Badge bg="info">{status}</Badge>
    return <Badge bg="warning">{status}</Badge>
  }

  const getSeverityColor = (severity) => {
    if (severity === 'Critical') return 'danger'
    if (severity === 'High') return 'warning'
    return 'info'
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file && file.type === 'application/pdf') {
      setUploadFile(file)
    } else {
      alert('Please select a PDF file')
      setUploadFile(null)
    }
  }

  const handleUploadPDF = async () => {
    if (!uploadFile) {
      alert('Please select a PDF file')
      return
    }

    try {
      setUploading(true)
      const reportId = selectedReport?.id || 'general'
      const response = await pdfUploadService.uploadPDF(uploadFile, reportId)
      
      if (response.success) {
        // Refresh the uploaded PDFs list
        const pdfsResponse = await pdfUploadService.listUploadedPDFs()
        setUploadedPDFs(pdfsResponse.data || [])
        setShowUploadModal(false)
        setUploadFile(null)
        alert('PDF uploaded successfully!')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Failed to upload PDF')
    } finally {
      setUploading(false)
    }
  }

  const handleViewPDF = (pdfUrl, pdfName) => {
    setCurrentPDFUrl(pdfUrl)
    setCurrentPDFName(pdfName)
    setShowPDFViewer(true)
  }

  const handleDownloadPDF = async (filename) => {
    try {
      await pdfUploadService.downloadUploadedPDF(filename)
    } catch (error) {
      console.error('Download error:', error)
      alert('Failed to download PDF')
    }
  }

  const handleDownloadReportPDF = async (reportId) => {
    try {
      await reportsService.downloadReportPDF(reportId)
    } catch (error) {
      console.error('Report download error:', error)
      alert('Failed to download report PDF. PDF may not be available yet.')
    }
  }

  return (
    <div className="compliance-reports">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Compliance Reports & Findings</h1>
        <p className="text-muted">Detailed audit reports with AI-driven anomaly detection and compliance analysis</p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" variant="primary" className="mb-3">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p>Loading compliance reports...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <BSAlert variant="danger" className="mb-4">
          <i className="bi bi-exclamation-circle me-2"></i>
          <strong>Connection Error:</strong> {error}
        </BSAlert>
      )}

      {/* Main Content */}
      {!loading && !error && (
        <>
          {/* Filter Section */}
          <Row className="mb-4">
            <Col xs={12}>
              <Card className="border-0 shadow-sm">
                <Card.Body>
                  <div className="row">
                    <div className="col-md-6">
                      <Form.Group>
                        <Form.Label className="fw-600 mb-2">Filter by University</Form.Label>
                        <Form.Select 
                          value={filterUniversity}
                          onChange={(e) => setFilterUniversity(e.target.value)}
                        >
                          <option value="all">All Universities</option>
                          <option value="Central University">Central University</option>
                          <option value="Metropolitan University">Metropolitan University</option>
                          <option value="State University">State University</option>
                        </Form.Select>
                      </Form.Group>
                    </div>
                    <div className="col-md-6">
                      <Form.Group>
                        <Form.Label className="fw-600 mb-2">Report Period</Form.Label>
                        <Form.Select>
                          <option>Q2 2026</option>
                          <option>Q1 2026</option>
                          <option>Q4 2025</option>
                        </Form.Select>
                      </Form.Group>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

      {/* Reports List */}
      <Row className="gx-3">
        {filteredReports.map(report => (
          <Col lg={6} key={report.id} className="mb-4">
            <div className="report-card">
              <div className="report-card-header">
                <div>
                  <h6 className="report-card-title">{report.university}</h6>
                  <small className="text-muted">{report.period} • Generated on {report.generatedDate}</small>
                </div>
                {getStatusBadge(report.status)}
              </div>

              <div className="row mb-3 small">
                <div className="col-6 pb-2 border-bottom">
                  <div className="text-muted">Total Affiliations</div>
                  <strong className="text-primary">{report.affiliations}</strong>
                </div>
                <div className="col-6 pb-2 border-bottom">
                  <div className="text-muted">Compliance Rate</div>
                  <strong className="text-success">{report.complianceRate}%</strong>
                </div>
                <div className="col-6 pt-2">
                  <div className="text-muted">Compliant</div>
                  <strong className="text-success">{report.compliant}</strong>
                </div>
                <div className="col-6 pt-2">
                  <div className="text-muted">Non-Compliant</div>
                  <strong className="text-danger">{report.nonCompliant}</strong>
                </div>
              </div>

              <hr className="my-3" />

              <div className="row mb-3 small">
                <div className="col-6">
                  <div className="text-muted">Fraud Cases</div>
                  <strong className="text-danger">{report.fraudCases}</strong>
                </div>
                <div className="col-6">
                  <div className="text-muted">Discrepancies Found</div>
                  <strong className="text-warning">{report.discrepancies}</strong>
                </div>
              </div>

              <div className="row">
                <div className="col-6">
                  <small className="text-muted">
                    <i className="bi bi-clock me-1"></i>
                    Audit Time: <strong>{report.auditTime}</strong>
                  </small>
                </div>
              </div>

              <div className="mt-3 d-flex gap-2">
                <Button 
                  variant="primary" 
                  size="sm" 
                  className="flex-grow-1"
                  onClick={() => handleViewDetails(report)}
                >
                  <FiEye className="me-2" />
                  View Details
                </Button>
                <Button 
                  variant="outline-primary" 
                  size="sm" 
                  className="flex-grow-1"
                  onClick={() => handleDownloadReportPDF(report.id)}
                >
                  <FiDownload className="me-2" />
                  Download PDF
                </Button>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Detail Modal */}
      <Modal show={showDetail} onHide={() => setShowDetail(false)} size="lg" scrollable>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedReport?.university} - Detailed Report
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReport && (
            <Tabs defaultActiveKey="findings" className="mb-3">
      <Tab eventKey="findings" title={`Findings (${detailedFindings.length})`}>
                <div className="mt-3">
                  {detailedFindings && detailedFindings.length > 0 ? (
                    detailedFindings.map((finding, idx) => (
                      <div key={idx} className="alert alert-custom mb-2" style={{
                        borderLeftColor: finding.severity === 'Critical' ? '#dc3545' : finding.severity === 'High' ? '#ffc107' : '#0dcaf0'
                      }}>
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <div className="alert-title">{finding.type || finding.category}</div>
                            <div className="alert-description">
                              <strong>{finding.description}</strong> - {finding.college}
                            </div>
                          </div>
                          <Badge bg={getSeverityColor(finding.severity)}>
                            {finding.severity}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted">No findings available</p>
                  )}
                </div>
              </Tab>

              <Tab eventKey="detailed" title="Detailed Findings">
                <div className="mt-3">
                  <div className="table-responsive">
                    <table className="table table-custom table-sm">
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>College</th>
                          <th>Issue</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detailedFindings.map((finding, idx) => (
                          <tr key={idx}>
                            <td>
                              <Badge bg={finding.type === 'Fraud Alert' ? 'danger' : finding.type === 'Discrepancy' ? 'warning' : 'info'}>
                                {finding.type}
                              </Badge>
                            </td>
                            <td className="small">
                              <strong>{finding.college}</strong>
                            </td>
                            <td className="small">{finding.issue}</td>
                            <td className="small">
                              <small className="text-muted">{finding.recommendation}</small>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </Tab>

              <Tab eventKey="summary" title="Summary">
                <div className="mt-3">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <Card className="border-0 bg-light">
                        <Card.Body>
                          <small className="text-muted d-block mb-2">Overall Compliance Rate</small>
                          <h4 className="text-success mb-0">{selectedReport.complianceRate}%</h4>
                        </Card.Body>
                      </Card>
                    </div>
                    <div className="col-md-6 mb-3">
                      <Card className="border-0 bg-light">
                        <Card.Body>
                          <small className="text-muted d-block mb-2">Audit Time Reduction</small>
                          <h4 className="text-success mb-0">65%</h4>
                        </Card.Body>
                      </Card>
                    </div>
                    <div className="col-md-6 mb-3">
                      <Card className="border-0 bg-light">
                        <Card.Body>
                          <small className="text-muted d-block mb-2">High-Severity Issues</small>
                          <h4 className="text-danger mb-0">{selectedReport.fraudCases}</h4>
                        </Card.Body>
                      </Card>
                    </div>
                    <div className="col-md-6 mb-3">
                      <Card className="border-0 bg-light">
                        <Card.Body>
                          <small className="text-muted d-block mb-2">Total Discrepancies</small>
                          <h4 className="text-warning mb-0">{selectedReport.discrepancies}</h4>
                        </Card.Body>
                      </Card>
                    </div>
                  </div>

                  <hr className="my-4" />

                  <h6 className="mb-3">Recommendations</h6>
                  <ul className="small">
                    <li>Review all high-severity fraud alerts with appropriate authorities</li>
                    <li>Contact affiliated colleges with discrepancies for clarification and verification</li>
                    <li>Follow up on late payments with collection protocols</li>
                    <li>Implement preventive measures for documented non-compliance patterns</li>
                  </ul>
                </div>
              </Tab>
            </Tabs>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetail(false)}>
            Close
          </Button>
          <Button 
            variant="primary"
            onClick={() => selectedReport && handleDownloadReportPDF(selectedReport.id)}
          >
            <FiDownload className="me-2" />
            Download Full Report
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Upload PDF Modal */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Upload Report PDF</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Select PDF File</Form.Label>
            <Form.Control 
              type="file" 
              accept=".pdf"
              onChange={handleFileSelect}
            />
            {uploadFile && (
              <small className="text-success d-block mt-2">
                ✓ {uploadFile.name} selected ({(uploadFile.size / 1024 / 1024).toFixed(2)} MB)
              </small>
            )}
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            setShowUploadModal(false)
            setUploadFile(null)
          }}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUploadPDF}
            disabled={!uploadFile || uploading}
          >
            {uploading ? <Spinner as="span" animation="border" size="sm" className="me-2" /> : null}
            {uploading ? 'Uploading...' : 'Upload PDF'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* PDF Viewer Modal */}
      <Modal show={showPDFViewer} onHide={() => setShowPDFViewer(false)} size="lg" scrollable centered>
        <Modal.Header closeButton>
          <Modal.Title>{currentPDFName}</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ height: '600px' }}>
          {currentPDFUrl && (
            <iframe
              src={currentPDFUrl}
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="PDF Viewer"
            />
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPDFViewer(false)}>
            Close
          </Button>
          <Button 
            variant="primary" 
            onClick={() => handleDownloadPDF(currentPDFName)}
          >
            <FiDownload className="me-2" />
            Download
          </Button>
        </Modal.Footer>
      </Modal>
        </>
      )}
    </div>
  )
}

export default ComplianceReports
