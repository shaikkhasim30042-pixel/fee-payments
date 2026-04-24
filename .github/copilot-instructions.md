# Copilot Instructions - University Affiliation & Fee Compliance System

## Project Overview

This is a React-based frontend prototype for an AI-Based Automated Verification System for University Affiliation and Fee Compliance verification by the State Audit Department.

### Development Environment

- **Framework**: React 18 with Vite
- **UI Library**: Bootstrap 5 with React Bootstrap
- **Data Visualization**: Recharts
- **Icons**: React Icons
- **Node**: v16+ with npm

### Project Structure

```
src/
- components/Header.jsx: Navigation and header
- pages/Dashboard.jsx: Main dashboard with KPIs, alerts, and charts
- pages/ComplianceReports.jsx: Compliance reports with detailed findings
- App.jsx: Main app component with routing
- App.css: Application styling
```

### Running the Project

```bash
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm run preview      # Preview production build
```

### Key Features Implemented

1. **Dashboard**
   - Real-time KPIs (Total Affiliations, Compliance Rate, Discrepancies, Fraud Cases)
   - Active alerts table with severity levels
   - Compliance trend charts
   - University-wise distribution
   - Payment status breakdown

2. **Compliance Reports**
   - Filter by university and period
   - Detailed report cards with metrics
   - Modal with tabs for findings, details, and summary
   - Exportable PDF reports (UI ready)
   - Fraud detection and recommendations

3. **Mock Data**
   - Sample data for 3 universities
   - 4,400 affiliated colleges
   - Real-world scenarios for anomalies
   - PoC success metrics

### Development Guidelines

- Keep components modular and reusable
- Use Bootstrap classes for consistency
- All data is mocked (ready for API integration)
- Responsive design for desktop, tablet, and mobile

### Next Steps for Production

1. Integrate backend APIs
2. Implement OCR/NLP for document processing
3. Add user authentication
4. Connect to real database
5. Implement real-time updates
6. Add advanced filtering and search
7. Deploy to cloud platform

### Support

For modifications or enhancements, refer to the README.md file in the project root.
