import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Badge, Button, Modal, Form, ProgressBar, Spinner } from 'react-bootstrap'
import { FiEdit2, FiCheck, FiClock } from 'react-icons/fi'
import { dashboardService } from '../services/api'
import 'bootstrap/dist/css/bootstrap.min.css'

const UniversityReview = () => {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingReview, setEditingReview] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [formData, setFormData] = useState({
    status: '',
    remarks: '',
    reviewedBy: ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchUniversityReviews()
  }, [])

  const fetchUniversityReviews = async () => {
    try {
      setLoading(true)
      const response = await dashboardService.getUniversityReview()
      if (response.success && response.data) {
        setReviews(response.data)
      }
    } catch (error) {
      console.error('Error fetching university reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditClick = (review) => {
    setEditingReview(review)
    setFormData({
      status: review.status || '',
      remarks: review.remarks || '',
      reviewedBy: review.reviewedBy || ''
    })
    setShowEditModal(true)
  }

  const handleSaveReview = async () => {
    try {
      setSaving(true)
      const response = await dashboardService.updateUniversityReview(editingReview.id, {
        ...formData,
        reviewDate: new Date().toISOString()
      })
      
      if (response.success) {
        // Update local state
        setReviews(reviews.map(r => 
          r.id === editingReview.id 
            ? { ...r, ...formData, reviewDate: new Date().toISOString() }
            : r
        ))
        setShowEditModal(false)
        setEditingReview(null)
      }
    } catch (error) {
      console.error('Error updating review:', error)
      alert('Failed to update review. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      'reviewed': { bg: 'success', icon: <FiCheck /> },
      'pending': { bg: 'warning', icon: <FiClock /> },
      'in_progress': { bg: 'info', icon: <FiClock /> }
    }
    const config = statusConfig[status] || { bg: 'secondary' }
    return <Badge bg={config.bg} className="d-flex align-items-center gap-1">{config.icon} {status.replace('_', ' ').toUpperCase()}</Badge>
  }

  if (loading) {
    return (
      <Card className="shadow-sm">
        <Card.Header className="bg-primary text-white">
          <Card.Title className="mb-0">University Affiliation Review Status</Card.Title>
        </Card.Header>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status" />
          <p className="mt-2">Loading reviews...</p>
        </Card.Body>
      </Card>
    )
  }

  return (
    <>
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-primary text-white">
          <Card.Title className="mb-0">University Affiliation Review Status</Card.Title>
        </Card.Header>
        <Card.Body>
          <Row className="g-3">
            {reviews && reviews.length > 0 ? (
              reviews.map((review) => (
                <Col md={6} key={review.id}>
                  <Card className="border-2 h-100" style={{ borderColor: '#e0e0e0' }}>
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h6 className="text-primary font-weight-bold mb-1">{review.university}</h6>
                          {getStatusBadge(review.status)}
                        </div>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEditClick(review)}
                          className="d-flex align-items-center gap-1"
                        >
                          <FiEdit2 /> Edit
                        </Button>
                      </div>

                      <div className="mb-3">
                        <small className="text-muted d-block mb-2">Compliance Score</small>
                        <ProgressBar 
                          now={review.complianceScore} 
                          label={`${review.complianceScore}%`}
                          variant={review.complianceScore >= 90 ? 'success' : review.complianceScore >= 70 ? 'warning' : 'danger'}
                        />
                      </div>

                      {review.remarks && (
                        <div className="mb-2">
                          <small className="text-muted d-block mb-1">Remarks</small>
                          <p className="small mb-0">{review.remarks}</p>
                        </div>
                      )}

                      {review.reviewedBy && (
                        <div className="mb-2">
                          <small className="text-muted d-block">Reviewed By: <strong>{review.reviewedBy}</strong></small>
                        </div>
                      )}

                      {review.reviewDate && (
                        <small className="text-muted d-block">
                          Date: {new Date(review.reviewDate).toLocaleDateString()}
                        </small>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))
            ) : (
              <Col xs={12}>
                <div className="text-center py-4">
                  <p className="text-muted">No university reviews available</p>
                </div>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>

      {/* Edit Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Review Status - {editingReview?.university}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="">Select Status</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="reviewed">Reviewed</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Reviewed By</Form.Label>
              <Form.Control
                type="text"
                placeholder="Auditor name"
                value={formData.reviewedBy}
                onChange={(e) => setFormData({ ...formData, reviewedBy: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Remarks</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Add review remarks..."
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              />
            </Form.Group>

            {editingReview?.complianceScore && (
              <div className="alert alert-info small">
                <strong>Current Compliance Score:</strong> {editingReview.complianceScore}%
              </div>
            )}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSaveReview}
            disabled={saving}
          >
            {saving ? <Spinner as="span" animation="border" size="sm" className="me-2" /> : null}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

export default UniversityReview
