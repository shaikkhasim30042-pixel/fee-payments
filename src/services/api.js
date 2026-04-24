import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// ============================================
// AUTHENTICATION SERVICES
// ============================================

export const authService = {
  login: async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password
      })
      if (response.data.success) {
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('user', JSON.stringify(response.data.user))
      }
      return response.data
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  },

  forgotPassword: async (email) => {
    try {
      const response = await apiClient.post('/auth/forgot-password', {
        email
      })
      return response.data
    } catch (error) {
      console.error('Forgot password error:', error)
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getUser: () => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  getToken: () => {
    return localStorage.getItem('token')
  }
}

// ============================================
// DASHBOARD SERVICES
// ============================================

export const dashboardService = {
  getKPIs: async () => {
    try {
      const response = await apiClient.get('/dashboard')
      return response.data
    } catch (error) {
      console.error('Error fetching KPIs:', error)
      throw error
    }
  },

  getAlerts: async (limit = 10) => {
    try {
      const response = await apiClient.get('/dashboard/alerts', {
        params: { limit }
      })
      return response.data
    } catch (error) {
      console.error('Error fetching alerts:', error)
      throw error
    }
  },

  getTrends: async () => {
    try {
      const response = await apiClient.get('/dashboard/trends')
      return response.data
    } catch (error) {
      console.error('Error fetching trends:', error)
      throw error
    }
  },

  getUniversities: async () => {
    try {
      const response = await apiClient.get('/dashboard/universities')
      return response.data
    } catch (error) {
      console.error('Error fetching universities:', error)
      throw error
    }
  },

  getPaymentStatus: async () => {
    try {
      const response = await apiClient.get('/dashboard/payment-status')
      return response.data
    } catch (error) {
      console.error('Error fetching payment status:', error)
      throw error
    }
  },

  getUniversityReview: async () => {
    try {
      const response = await apiClient.get('/dashboard/university-review')
      return response.data
    } catch (error) {
      console.error('Error fetching university review:', error)
      throw error
    }
  },

  updateUniversityReview: async (reviewId, updateData) => {
    try {
      const response = await apiClient.put(`/dashboard/university-review/${reviewId}`, updateData)
      return response.data
    } catch (error) {
      console.error('Error updating university review:', error)
      throw error
    }
  },

  getAllDashboardData: async () => {
    try {
      const [kpis, alerts, trends, universities, paymentStatus] = await Promise.all([
        apiClient.get('/dashboard'),
        apiClient.get('/dashboard/alerts'),
        apiClient.get('/dashboard/trends'),
        apiClient.get('/dashboard/universities'),
        apiClient.get('/dashboard/payment-status')
      ])

      return {
        kpis: kpis.data.data,
        alerts: alerts.data.data,
        trends: trends.data.data,
        universities: universities.data.data,
        paymentStatus: paymentStatus.data.data
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      throw error
    }
  }
}

// ============================================
// REPORTS SERVICES
// ============================================

export const reportsService = {
  getReports: async (filters = {}) => {
    try {
      const response = await apiClient.get('/reports', {
        params: filters
      })
      return response.data
    } catch (error) {
      console.error('Error fetching reports:', error)
      throw error
    }
  },

  getReportById: async (id) => {
    try {
      const response = await apiClient.get(`/reports/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching report:', error)
      throw error
    }
  },

  getReportDetails: async (id) => {
    try {
      const response = await apiClient.get(`/reports/${id}/details`)
      return response.data
    } catch (error) {
      console.error('Error fetching report details:', error)
      throw error
    }
  },

  generateReport: async (university, period) => {
    try {
      const response = await apiClient.post('/reports/generate', {
        university,
        period
      })
      return response.data
    } catch (error) {
      console.error('Error generating report:', error)
      throw error
    }
  },

  getFindings: async (filters = {}) => {
    try {
      const response = await apiClient.get('/findings', {
        params: filters
      })
      return response.data
    } catch (error) {
      console.error('Error fetching findings:', error)
      throw error
    }
  },

  getFindingsByType: async (type) => {
    try {
      const response = await apiClient.get(`/findings/${type}`)
      return response.data
    } catch (error) {
      console.error('Error fetching findings by type:', error)
      throw error
    }
  },

  downloadReportPDF: async (reportId) => {
    try {
      const response = await apiClient.get(`/reports/${reportId}/download`, {
        responseType: 'blob'
      })
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${reportId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
      return { success: true }
    } catch (error) {
      console.error('Error downloading report PDF:', error)
      throw error
    }
  },

  viewReportPDF: async (reportId) => {
    try {
      // Return the full PDF URL for viewing
      return `${API_BASE_URL}/reports/${reportId}/view`
    } catch (error) {
      console.error('Error viewing report PDF:', error)
      throw error
    }
  }
}

// ============================================
// ANOMALY DETECTION SERVICES
// ============================================

export const anomalyService = {
  detectAnomalies: async (collegeId, paymentAmount, studentCount, daysLate) => {
    try {
      const response = await apiClient.post('/anomaly/detect', {
        collegeId,
        paymentAmount,
        studentCount,
        daysLate
      })
      return response.data
    } catch (error) {
      console.error('Error detecting anomalies:', error)
      throw error
    }
  }
}

// ============================================
// FEE RECEIPTS SERVICES
// ============================================

export const feeReceiptService = {
  getReceipts: async (filters = {}) => {
    try {
      const response = await apiClient.get('/fee-receipts', {
        params: filters
      })
      return response.data
    } catch (error) {
      console.error('Error fetching fee receipts:', error)
      throw error
    }
  },

  getReceiptById: async (id) => {
    try {
      const response = await apiClient.get(`/fee-receipts/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching receipt:', error)
      throw error
    }
  },

  downloadPDF: async (receiptId) => {
    try {
      const response = await apiClient.get(`/fee-receipts/download/${receiptId}`, {
        responseType: 'blob'
      })
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${receiptId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
      return { success: true }
    } catch (error) {
      console.error('Error downloading PDF:', error)
      throw error
    }
  },

  viewPDF: async (receiptId) => {
    try {
      // Return the full PDF URL for viewing
      return `${API_BASE_URL}/fee-receipts/view/${receiptId}`
    } catch (error) {
      console.error('Error viewing PDF:', error)
      throw error
    }
  }
}

// ============================================
// BANK STATEMENTS SERVICES
// ============================================

export const bankStatementService = {
  getStatements: async (filters = {}) => {
    try {
      const response = await apiClient.get('/bank-statements', {
        params: filters
      })
      return response.data
    } catch (error) {
      console.error('Error fetching bank statements:', error)
      throw error
    }
  },

  getStatementById: async (id) => {
    try {
      const response = await apiClient.get(`/bank-statements/${id}`)
      return response.data
    } catch (error) {
      console.error('Error fetching statement:', error)
      throw error
    }
  },

  downloadPDF: async (statementId) => {
    try {
      const response = await apiClient.get(`/bank-statements/download/${statementId}`, {
        responseType: 'blob'
      })
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${statementId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
      return { success: true }
    } catch (error) {
      console.error('Error downloading PDF:', error)
      throw error
    }
  },

  viewPDF: async (statementId) => {
    try {
      // Return the full PDF URL for viewing
      return `${API_BASE_URL}/bank-statements/view/${statementId}`
    } catch (error) {
      console.error('Error viewing PDF:', error)
      throw error
    }
  }
}

// ============================================
// RECONCILIATION SERVICES
// ============================================

export const reconciliationService = {
  getMismatches: async () => {
    try {
      const response = await apiClient.get('/reconciliation/mismatches')
      return response.data
    } catch (error) {
      console.error('Error fetching reconciliation mismatches:', error)
      throw error
    }
  }
}

// ============================================
// PDF UPLOAD SERVICES
// ============================================

export const pdfUploadService = {
  uploadPDF: async (file, reportId = 'general') => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('reportId', reportId)
      
      const response = await axios.post(`${API_BASE_URL}/reports/upload-pdf`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data
    } catch (error) {
      console.error('Error uploading PDF:', error)
      throw error
    }
  },

  listUploadedPDFs: async () => {
    try {
      const response = await apiClient.get('/reports/list-uploaded')
      return response.data
    } catch (error) {
      console.error('Error listing uploaded PDFs:', error)
      throw error
    }
  },

  viewUploadedPDF: async (filename) => {
    try {
      return `${API_BASE_URL}/reports/view-uploaded/${filename}`
    } catch (error) {
      console.error('Error getting PDF view URL:', error)
      throw error
    }
  },

  downloadUploadedPDF: async (filename) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/reports/download-uploaded/${filename}`, {
        responseType: 'blob'
      })
      // Create a blob URL and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
      return { success: true }
    } catch (error) {
      console.error('Error downloading PDF:', error)
      throw error
    }
  }
}

export default apiClient
