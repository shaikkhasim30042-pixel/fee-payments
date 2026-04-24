// Mock data for the dashboard and reports
// This data simulates what would come from the backend API

export const mockDashboardData = {
  kpis: {
    totalAffiliations: 4400,
    complianceRate: 92.9,
    discrepancies: 312,
    fraudCases: 18
  },

  alerts: [
    {
      id: 1,
      university: 'Central University',
      type: 'fraud',
      description: 'Suspicious payment pattern detected - Multiple fake invoices',
      severity: 'high',
      date: '2024-04-08',
      status: 'open'
    },
    {
      id: 2,
      university: 'Metropolitan University',
      type: 'discrepancy',
      description: 'Fee amount mismatch - Charged amount differs from agreed amount',
      severity: 'high',
      date: '2024-04-07',
      status: 'open'
    },
    {
      id: 3,
      university: 'State University',
      type: 'compliance',
      description: 'Missing required documentation - Affiliation certificate not found',
      severity: 'medium',
      date: '2024-04-06',
      status: 'open'
    },
    {
      id: 4,
      university: 'Technical Institute',
      type: 'compliance',
      description: 'Late payment submitted - Submitted 15 days past due date',
      severity: 'medium',
      date: '2024-04-05',
      status: 'resolved'
    },
    {
      id: 5,
      university: 'Central University',
      type: 'discrepancy',
      description: 'Duplicate payment detected - Duplicate fee charge identified',
      severity: 'high',
      date: '2024-04-04',
      status: 'open'
    }
  ],

  trends: [
    { month: 'Jan', compliant: 88, nonCompliant: 12 },
    { month: 'Feb', compliant: 89, nonCompliant: 11 },
    { month: 'Mar', compliant: 90, nonCompliant: 10 },
    { month: 'Apr', compliant: 91, nonCompliant: 9 },
    { month: 'May', compliant: 92, nonCompliant: 8 },
    { month: 'Jun', compliant: 92.9, nonCompliant: 7.1 }
  ],

  universities: [
    { name: 'Central University', value: 1200, compliant: 1150 },
    { name: 'Metropolitan University', value: 1100, compliant: 1020 },
    { name: 'State University', value: 992, compliant: 917 },
    { name: 'Technical Institute', value: 1108, compliant: 1000 }
  ],

  paymentStatus: [
    { name: 'On-Time', value: 3850, color: '#198754' },
    { name: 'Late (1-7 days)', value: 420, color: '#ffc107' },
    { name: 'Late (>7 days)', value: 80, color: '#dc3545' },
    { name: 'Pending', value: 50, color: '#0dcaf0' }
  ]
}

export const mockReports = [
  {
    id: 'RPT001',
    university: 'Central University',
    period: 'Q1 2024',
    complianceScore: 92,
    affiliatedColleges: 1200,
    totalFees: 450000,
    feesCollected: 432000,
    discrepancies: 45,
    fraudCases: 3,
    recommendations: [
      'Implement additional verification checks for high-value transactions',
      'Strengthen document authentication process',
      'Increase audit frequency for identified risk areas'
    ]
  },
  {
    id: 'RPT002',
    university: 'Metropolitan University',
    period: 'Q1 2024',
    complianceScore: 93,
    affiliatedColleges: 1100,
    totalFees: 420000,
    feesCollected: 406800,
    discrepancies: 38,
    fraudCases: 2,
    recommendations: [
      'Continue current verification processes',
      'Add supplementary documentation for borderline cases',
      'Update affiliation database quarterly'
    ]
  },
  {
    id: 'RPT003',
    university: 'State University',
    period: 'Q1 2024',
    complianceScore: 91,
    affiliatedColleges: 992,
    totalFees: 380000,
    feesCollected: 354200,
    discrepancies: 52,
    fraudCases: 4,
    recommendations: [
      'Enhance compliance tracking mechanisms',
      'Conduct targeted audit of older records',
      'Implement real-time payment monitoring'
    ]
  },
  {
    id: 'RPT004',
    university: 'Technical Institute',
    period: 'Q1 2024',
    complianceScore: 94,
    affiliatedColleges: 1108,
    totalFees: 425000,
    feesCollected: 415500,
    discrepancies: 32,
    fraudCases: 1,
    recommendations: [
      'Maintain current compliance standards',
      'Consider as best-practice reference institution',
      'Share verification protocols with other universities'
    ]
  }
]
