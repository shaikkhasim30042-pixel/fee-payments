from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from datetime import datetime
import os
from werkzeug.utils import secure_filename
from pathlib import Path
from io import BytesIO
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT

app = Flask(__name__)
CORS(app)

# Configure upload folder
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'public', 'pdfs', 'uploaded')
ALLOWED_EXTENSIONS = {'pdf'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max

# Create upload folder if it doesn't exist
Path(UPLOAD_FOLDER).mkdir(parents=True, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ============================================
# PDF GENERATION HELPER FUNCTION
# ============================================

def generate_compliance_report_pdf(report_data):
    """Generate a compliance report PDF using reportlab"""
    try:
        # Create a BytesIO buffer to hold the PDF
        buffer = BytesIO()
        
        # Create the PDF document
        doc = SimpleDocTemplate(buffer, pagesize=letter,
                               rightMargin=0.75*inch, leftMargin=0.75*inch,
                               topMargin=0.75*inch, bottomMargin=0.75*inch)
        
        # Container for PDF elements
        elements = []
        
        # Define styles
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=18,
            textColor=colors.HexColor('#003366'),
            spaceAfter=12,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        )
        
        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading2'],
            fontSize=12,
            textColor=colors.HexColor('#003366'),
            spaceAfter=8,
            spaceBefore=8,
            fontName='Helvetica-Bold'
        )
        
        normal_style = styles['Normal']
        normal_style.fontSize = 10
        
        # Add title
        elements.append(Paragraph("COMPLIANCE REPORT", title_style))
        elements.append(Paragraph(f"State Audit Department - University Affiliation & Fee Compliance System", styles['Normal']))
        elements.append(Spacer(1, 0.2*inch))
        
        # Report header information
        header_data = [
            ['Report ID:', report_data.get('id', 'N/A')],
            ['University:', report_data.get('university', 'N/A')],
            ['Period:', report_data.get('period', 'N/A')],
            ['Generated Date:', datetime.now().strftime('%d-%m-%Y %H:%M:%S')],
        ]
        
        header_table = Table(header_data, colWidths=[1.5*inch, 4*inch])
        header_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#E8F0F5')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 1, colors.grey),
        ]))
        elements.append(header_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Key Metrics Section
        elements.append(Paragraph("KEY METRICS", heading_style))
        
        metrics_data = [
            ['Metric', 'Value'],
            ['Total Affiliated Colleges', str(report_data.get('affiliatedColleges', 0))],
            ['Compliance Score', f"{report_data.get('complianceScore', 0)}%"],
            ['Total Fees', f"₹{report_data.get('totalFees', 0):,.2f}"],
            ['Fees Collected', f"₹{report_data.get('feesCollected', 0):,.2f}"],
            ['Collection Rate', f"{(report_data.get('feesCollected', 0) / max(report_data.get('totalFees', 1), 1) * 100):.2f}%"],
            ['Discrepancies Found', str(report_data.get('discrepancies', 0))],
            ['Fraud Cases', str(report_data.get('fraudCases', 0))],
        ]
        
        metrics_table = Table(metrics_data, colWidths=[2.5*inch, 2*inch])
        metrics_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#003366')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 1, colors.grey),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F0F0F0')]),
        ]))
        elements.append(metrics_table)
        elements.append(Spacer(1, 0.3*inch))
        
        # Recommendations Section
        elements.append(Paragraph("RECOMMENDATIONS", heading_style))
        recommendations = report_data.get('recommendations', [])
        for i, rec in enumerate(recommendations, 1):
            elements.append(Paragraph(f"• {rec}", normal_style))
            elements.append(Spacer(1, 0.1*inch))
        
        elements.append(Spacer(1, 0.3*inch))
        
        # Footer
        elements.append(Paragraph("_" * 80, styles['Normal']))
        elements.append(Spacer(1, 0.1*inch))
        footer_text = "This is an auto-generated compliance report. For inquiries, contact the Audit Department."
        elements.append(Paragraph(footer_text, styles['Normal']))
        
        # Build PDF
        doc.build(elements)
        
        # Get PDF data and reset buffer position
        buffer.seek(0)
        return buffer
        
    except Exception as e:
        print(f"Error generating PDF: {str(e)}")
        raise

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# ============================================
# MOCK DATA
# ============================================

MOCK_DASHBOARD_DATA = {
    "kpis": {
        "totalAffiliations": 9700,
        "complianceRate": 94.8,
        "discrepancies": 312,
        "fraudCases": 18
    },
    "alerts": [
        {
            "id": 1,
            "university": "Central University",
            "type": "fraud",
            "description": "Suspicious payment pattern detected - Multiple fake invoices",
            "severity": "high",
            "date": "2024-04-08",
            "status": "open"
        },
        {
            "id": 2,
            "university": "JNTUK",
            "type": "discrepancy",
            "description": "Fee amount mismatch - Charged amount differs from agreed amount",
            "severity": "high",
            "date": "2024-04-07",
            "status": "open"
        },
        {
            "id": 3,
            "university": "Andhra University",
            "type": "compliance",
            "description": "Missing required documentation - Affiliation certificate not found",
            "severity": "medium",
            "date": "2024-04-06",
            "status": "open"
        },
        {
            "id": 4,
            "university": "VVIT",
            "type": "compliance",
            "description": "Late payment submitted - Submitted 10 days past due date",
            "severity": "medium",
            "date": "2024-04-05",
            "status": "resolved"
        },
        {
            "id": 5,
            "university": "Acharya Nagarjuna University",
            "type": "discrepancy",
            "description": "Bank statement mismatch - Transaction details don't match records",
            "severity": "high",
            "date": "2024-04-04",
            "status": "open"
        }
    ],
    "trends": [
        {"month": "Jan", "compliant": 88, "nonCompliant": 12},
        {"month": "Feb", "compliant": 89, "nonCompliant": 11},
        {"month": "Mar", "compliant": 91, "nonCompliant": 9},
        {"month": "Apr", "compliant": 92, "nonCompliant": 8},
        {"month": "May", "compliant": 93, "nonCompliant": 7},
        {"month": "Jun", "compliant": 94.2, "nonCompliant": 5.8}
    ],
    "universities": [
        {"name": "Central University", "value": 1200, "compliant": 1150},
        {"name": "Metropolitan University", "value": 1100, "compliant": 1020},
        {"name": "Acharya Nagarjuna University", "value": 1350, "compliant": 1280},
        {"name": "Andhra University", "value": 1150, "compliant": 1100},
        {"name": "JNTUK", "value": 1200, "compliant": 1140},
        {"name": "VVIT", "value": 200, "compliant": 190},
        {"name": "Osmania University", "value": 950, "compliant": 900},
        {"name": "Sri Venkateswara University", "value": 1050, "compliant": 980},
        {"name": "Kakatiya University", "value": 850, "compliant": 800},
        {"name": "Telangana University", "value": 750, "compliant": 700}
    ],
    "paymentStatus": [
        {"name": "On-Time", "value": 5600, "color": "#198754"},
        {"name": "Late (1-7 days)", "value": 380, "color": "#ffc107"},
        {"name": "Late (>7 days)", "value": 140, "color": "#dc3545"},
        {"name": "Pending", "value": 80, "color": "#0dcaf0"}
    ],
    "universityReview": [
        {
            "id": "UR001",
            "university": "Central University",
            "status": "reviewed",
            "complianceScore": 92,
            "reviewDate": "2024-04-14",
            "reviewedBy": "Audit Officer",
            "remarks": "All compliance requirements met. Minor documentation gaps identified.",
            "actionItems": ["Update master registry", "Verify certificates"],
            "nextReview": "2024-07-14"
        },
        {
            "id": "UR002",
            "university": "JNTUK",
            "status": "pending",
            "complianceScore": 85,
            "reviewDate": None,
            "reviewedBy": None,
            "remarks": "Awaiting final verification of fee receipts",
            "actionItems": ["Verify 50 pending receipts", "Cross-check bank statements"],
            "nextReview": None
        },
        {
            "id": "UR003",
            "university": "VVIT",
            "status": "pending",
            "complianceScore": 78,
            "reviewDate": None,
            "reviewedBy": None,
            "remarks": "Under compliance audit",
            "actionItems": ["Complete affiliation document verification", "Verify payment methods"],
            "nextReview": None
        },
        {
            "id": "UR004",
            "university": "Acharya Nagarjuna University",
            "status": "reviewed",
            "complianceScore": 88,
            "reviewDate": "2024-04-10",
            "reviewedBy": "Audit Officer",
            "remarks": "Compliance status verified. Recommend quarterly audits.",
            "actionItems": ["Schedule next audit", "Update KPIs"],
            "nextReview": "2024-07-10"
        },
        {
            "id": "UR005",
            "university": "Andhra University",
            "status": "in_progress",
            "complianceScore": 90,
            "reviewDate": "2024-04-12",
            "reviewedBy": "Audit Officer",
            "remarks": "Review in progress - documentation being processed",
            "actionItems": ["Complete document review", "Generate compliance report"],
            "nextReview": "2024-04-20"
        }
    ]
}

MOCK_REPORTS = [
    {
        "id": "RPT001",
        "university": "Central University",
        "period": "Q1 2024",
        "complianceScore": 92,
        "affiliatedColleges": 1200,
        "totalFees": 450000,
        "feesCollected": 432000,
        "discrepancies": 45,
        "fraudCases": 3,
        "recommendations": [
            "Implement additional verification checks for high-value transactions",
            "Strengthen document authentication process",
            "Increase audit frequency for identified risk areas"
        ]
    },
    {
        "id": "RPT002",
        "university": "Metropolitan University",
        "period": "Q1 2024",
        "complianceScore": 93,
        "affiliatedColleges": 1100,
        "totalFees": 420000,
        "feesCollected": 406800,
        "discrepancies": 38,
        "fraudCases": 2,
        "recommendations": [
            "Continue current verification processes",
            "Add supplementary documentation for borderline cases",
            "Update affiliation database quarterly"
        ]
    },
    {
        "id": "RPT003",
        "university": "Acharya Nagarjuna University",
        "period": "Q1 2024",
        "complianceScore": 95,
        "affiliatedColleges": 1350,
        "totalFees": 510000,
        "feesCollected": 504900,
        "discrepancies": 25,
        "fraudCases": 1,
        "recommendations": [
            "Maintain current compliance standards",
            "Consider as best-practice reference institution",
            "Share verification protocols with other universities"
        ]
    },
    {
        "id": "RPT004",
        "university": "Andhra University",
        "period": "Q1 2024",
        "complianceScore": 94,
        "affiliatedColleges": 1150,
        "totalFees": 435000,
        "feesCollected": 418650,
        "discrepancies": 32,
        "fraudCases": 2,
        "recommendations": [
            "Enhance compliance tracking mechanisms",
            "Conduct targeted audit of older records",
            "Implement real-time payment monitoring"
        ]
    },
    {
        "id": "RPT005",
        "university": "JNTUK",
        "period": "Q1 2024",
        "complianceScore": 93,
        "affiliatedColleges": 1200,
        "totalFees": 456000,
        "feesCollected": 438240,
        "discrepancies": 40,
        "fraudCases": 2,
        "recommendations": [
            "Implement additional documentation verification",
            "Train staff on new compliance protocols",
            "Quarterly compliance audits"
        ]
    },
    {
        "id": "RPT006",
        "university": "VVIT",
        "period": "Q1 2024",
        "complianceScore": 96,
        "affiliatedColleges": 200,
        "totalFees": 76000,
        "feesCollected": 74880,
        "discrepancies": 8,
        "fraudCases": 0,
        "recommendations": [
            "Excellent compliance - maintain standards",
            "Consider expanding outreach program",
            "Document best practices for peer institutions"
        ]
    }
]

# ============================================
# DASHBOARD ROUTES
# ============================================

@app.route('/api/dashboard', methods=['GET'])
def get_kpis():
    """Get dashboard KPIs"""
    return jsonify({
        "success": True,
        "data": MOCK_DASHBOARD_DATA['kpis']
    })

@app.route('/api/dashboard/alerts', methods=['GET'])
def get_alerts():
    """Get dashboard alerts"""
    limit = request.args.get('limit', 10, type=int)
    return jsonify({
        "success": True,
        "data": MOCK_DASHBOARD_DATA['alerts'][:limit]
    })

@app.route('/api/dashboard/trends', methods=['GET'])
def get_trends():
    """Get compliance trends"""
    return jsonify({
        "success": True,
        "data": MOCK_DASHBOARD_DATA['trends']
    })

@app.route('/api/dashboard/universities', methods=['GET'])
def get_universities():
    """Get university distribution"""
    return jsonify({
        "success": True,
        "data": MOCK_DASHBOARD_DATA['universities']
    })

@app.route('/api/dashboard/payment-status', methods=['GET'])
def get_payment_status():
    """Get payment status breakdown"""
    return jsonify({
        "success": True,
        "data": MOCK_DASHBOARD_DATA['paymentStatus']
    })

@app.route('/api/dashboard/university-review', methods=['GET'])
def get_university_review():
    """Get university review status"""
    return jsonify({
        "success": True,
        "data": MOCK_DASHBOARD_DATA['universityReview']
    })

@app.route('/api/dashboard/university-review/<review_id>', methods=['PUT'])
def update_university_review(review_id):
    """Update university review status"""
    try:
        data = request.json
        # In a real app, this would update the database
        # For now, return success response
        return jsonify({
            "success": True,
            "message": f"Review {review_id} updated successfully",
            "data": {
                "id": review_id,
                "status": data.get('status'),
                "remarks": data.get('remarks'),
                "reviewedBy": data.get('reviewedBy'),
                "reviewDate": data.get('reviewDate')
            }
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Error updating review: {str(e)}"
        }), 500

# ============================================
# REPORTS ROUTES
# ============================================

@app.route('/api/reports', methods=['GET'])
def get_reports():
    """Get all reports"""
    university = request.args.get('university')
    
    reports = MOCK_REPORTS
    if university:
        reports = [r for r in reports if university.lower() in r['university'].lower()]
    
    return jsonify({
        "success": True,
        "data": reports,
        "total": len(reports)
    })

@app.route('/api/reports/<report_id>', methods=['GET'])
def get_report(report_id):
    """Get specific report by ID"""
    report = next((r for r in MOCK_REPORTS if r['id'] == report_id), None)
    
    if not report:
        return jsonify({
            "success": False,
            "message": "Report not found"
        }), 404
    
    return jsonify({
        "success": True,
        "data": report
    })

@app.route('/api/reports/generate', methods=['POST'])
def generate_report():
    """Generate a new report"""
    data = request.json
    university = data.get('university')
    period = data.get('period')
    
    report = next((r for r in MOCK_REPORTS if r['university'] == university and r['period'] == period), None)
    
    if not report:
        report = MOCK_REPORTS[0]
    
    return jsonify({
        "success": True,
        "data": report,
        "message": f"Report generated for {university} - {period}"
    })

# ============================================
# PDF UPLOAD / ATTACHMENT ROUTES
# ============================================

@app.route('/api/reports/upload-pdf', methods=['POST'])
def upload_report_pdf():
    """Upload PDF file for a report"""
    try:
        if 'file' not in request.files:
            return jsonify({"success": False, "message": "No file part"}), 400
        
        file = request.files['file']
        report_id = request.form.get('reportId', 'general')
        
        if file.filename == '':
            return jsonify({"success": False, "message": "No selected file"}), 400
        
        if not allowed_file(file.filename):
            return jsonify({"success": False, "message": "Only PDF files are allowed"}), 400
        
        # Create secure filename with timestamp
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = secure_filename(f"{report_id}_{timestamp}_{file.filename}")
        
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        return jsonify({
            "success": True,
            "message": "PDF uploaded successfully",
            "data": {
                "filename": filename,
                "originalName": file.filename,
                "size": os.path.getsize(filepath),
                "uploadDate": datetime.now().isoformat(),
                "url": f"/api/reports/view-uploaded/{filename}"
            }
        })
    except Exception as e:
        return jsonify({"success": False, "message": f"Upload failed: {str(e)}"}), 500

@app.route('/api/reports/list-uploaded', methods=['GET'])
def list_uploaded_pdfs():
    """List all uploaded PDFs"""
    try:
        uploaded_files = []
        if os.path.exists(app.config['UPLOAD_FOLDER']):
            for filename in os.listdir(app.config['UPLOAD_FOLDER']):
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                if os.path.isfile(filepath) and filename.endswith('.pdf'):
                    uploaded_files.append({
                        "filename": filename,
                        "size": os.path.getsize(filepath),
                        "uploadDate": datetime.fromtimestamp(os.path.getctime(filepath)).isoformat(),
                        "url": f"/api/reports/view-uploaded/{filename}"
                    })
        
        return jsonify({
            "success": True,
            "data": uploaded_files,
            "total": len(uploaded_files)
        })
    except Exception as e:
        return jsonify({"success": False, "message": f"Failed to list files: {str(e)}"}), 500

@app.route('/api/reports/view-uploaded/<filename>', methods=['GET'])
def view_uploaded_pdf(filename):
    """View uploaded PDF in browser"""
    try:
        # Security: prevent directory traversal
        if '..' in filename or '/' in filename:
            return jsonify({"success": False, "message": "Invalid filename"}), 400
        
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        if not os.path.exists(filepath) or not filename.endswith('.pdf'):
            return jsonify({"success": False, "message": "File not found"}), 404
        
        return send_file(filepath, mimetype='application/pdf')
    except Exception as e:
        return jsonify({"success": False, "message": f"Error viewing file: {str(e)}"}), 500

@app.route('/api/reports/download-uploaded/<filename>', methods=['GET'])
def download_uploaded_pdf(filename):
    """Download uploaded PDF"""
    try:
        # Security: prevent directory traversal
        if '..' in filename or '/' in filename:
            return jsonify({"success": False, "message": "Invalid filename"}), 400
        
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        if not os.path.exists(filepath) or not filename.endswith('.pdf'):
            return jsonify({"success": False, "message": "File not found"}), 404
        
        return send_file(filepath, as_attachment=True, download_name=filename)
    except Exception as e:
        return jsonify({"success": False, "message": f"Error downloading file: {str(e)}"}), 500

# ============================================
# FINDINGS ROUTES
# ============================================

@app.route('/api/findings', methods=['GET'])
def get_findings():
    """Get findings"""
    finding_type = request.args.get('type')
    
    findings = [
        {"id": 1, "type": "fraud", "severity": "high", "description": "Invoice manipulation detected", "university": "Central University"},
        {"id": 2, "type": "discrepancy", "severity": "high", "description": "Payment mismatch", "university": "Metropolitan University"},
        {"id": 3, "type": "compliance", "severity": "medium", "description": "Documentation incomplete", "university": "State University"}
    ]
    
    if finding_type:
        findings = [f for f in findings if f['type'] == finding_type]
    
    return jsonify({
        "success": True,
        "data": findings
    })

@app.route('/api/findings/<finding_type>', methods=['GET'])
def get_findings_by_type(finding_type):
    """Get findings by type"""
    findings = [
        {"id": 1, "type": "fraud", "severity": "high", "description": "Invoice manipulation detected", "university": "Central University"},
        {"id": 2, "type": "discrepancy", "severity": "high", "description": "Payment mismatch", "university": "Metropolitan University"},
        {"id": 3, "type": "compliance", "severity": "medium", "description": "Documentation incomplete", "university": "State University"}
    ]
    
    filtered = [f for f in findings if f['type'] == finding_type]
    
    return jsonify({
        "success": True,
        "data": filtered
    })

# ============================================
# ANOMALY DETECTION ROUTES
# ============================================

@app.route('/api/anomaly/detect', methods=['POST'])
def detect_anomalies():
    """Detect anomalies in payment data"""
    data = request.json
    
    import random
    anomaly_score = random.uniform(0, 100)
    
    return jsonify({
        "success": True,
        "data": {
            "anomalyScore": round(anomaly_score, 2),
            "isAnomaly": anomaly_score > 50,
            "details": "Anomaly detection result"
        }
    })

# ============================================
# FEE RECEIPTS ROUTES
# ============================================

@app.route('/api/fee-receipts', methods=['GET'])
def get_fee_receipts():
    """Get fee receipts for all universities"""
    university = request.args.get('university')
    
    all_receipts = [
        # Central University (12 records)
        {"id": "FEE001", "university": "Central University", "college": "Sri Venkateswara College", "amount": 25000, "date": "2024-04-01", "status": "Paid", "reference": "TXN20240401001", "pdfFile": "FEE001.pdf", "mismatch": False},
        {"id": "FEE008", "university": "Central University", "college": "Presidency College", "amount": 26000, "date": "2024-04-06", "status": "Verified", "reference": "TXN20240406001", "pdfFile": "FEE008.pdf", "mismatch": False},
        {"id": "FEE015", "university": "Central University", "college": "Nizam College", "amount": 24500, "date": "2024-04-13", "status": "Paid", "reference": "TXN20240413001", "pdfFile": "FEE015.pdf", "mismatch": False},
        {"id": "FEE022", "university": "Central University", "college": "Osmania Arts College", "amount": 23000, "date": "2024-04-20", "status": "Paid", "reference": "TXN20240420001", "pdfFile": "FEE022.pdf", "mismatch": False},
        {"id": "FEE029", "university": "Central University", "college": "St. Ann's College", "amount": 25500, "date": "2024-04-27", "status": "Pending", "reference": "TXN20240427001", "pdfFile": None, "mismatch": False},
        {"id": "FEE036", "university": "Central University", "college": "Bhavan's College", "amount": 28500, "date": "2024-05-04", "status": "Paid", "reference": "TXN20240504001", "pdfFile": "FEE036.pdf", "mismatch": True},
        {"id": "FEE043", "university": "Central University", "college": "Delhi Public School", "amount": 27000, "date": "2024-05-11", "status": "Verified", "reference": "TXN20240511001", "pdfFile": "FEE043.pdf", "mismatch": False},
        {"id": "FEE050", "university": "Central University", "college": "Hyderabad High School", "amount": 25000, "date": "2024-05-18", "status": "Paid", "reference": "TXN20240518001", "pdfFile": "FEE050.pdf", "mismatch": False},
        {"id": "FEE057", "university": "Central University", "college": "Methodist College", "amount": 24000, "date": "2024-05-25", "status": "Paid", "reference": "TXN20240525001", "pdfFile": "FEE057.pdf", "mismatch": False},
        {"id": "FEE064", "university": "Central University", "college": "Ravindra College", "amount": 26000, "date": "2024-06-01", "status": "Verified", "reference": "TXN20240601001", "pdfFile": "FEE064.pdf", "mismatch": False},
        {"id": "FEE071", "university": "Central University", "college": "Secunderabad College", "amount": 25500, "date": "2024-06-08", "status": "Paid", "reference": "TXN20240608001", "pdfFile": "FEE071.pdf", "mismatch": False},
        {"id": "FEE078", "university": "Central University", "college": "Women's College", "amount": 24500, "date": "2024-06-15", "status": "Pending", "reference": "TXN20240615001", "pdfFile": None, "mismatch": False},
        
        # Acharya Nagarjuna University (10 records)
        {"id": "FEE002", "university": "Acharya Nagarjuna University", "college": "ANT Engineering College", "amount": 30000, "date": "2024-04-02", "status": "Paid", "reference": "TXN20240402001", "pdfFile": "FEE002.pdf", "mismatch": False},
        {"id": "FEE009", "university": "Acharya Nagarjuna University", "college": "Nagarjuna Group of Colleges", "amount": 31500, "date": "2024-04-09", "status": "Paid", "reference": "TXN20240409001", "pdfFile": "FEE009.pdf", "mismatch": True},
        {"id": "FEE016", "university": "Acharya Nagarjuna University", "college": "Sri Indu College", "amount": 29500, "date": "2024-04-16", "status": "Verified", "reference": "TXN20240416001", "pdfFile": "FEE016.pdf", "mismatch": False},
        {"id": "FEE023", "university": "Acharya Nagarjuna University", "college": "Aurora Degree College", "amount": 28500, "date": "2024-04-23", "status": "Paid", "reference": "TXN20240423001", "pdfFile": "FEE023.pdf", "mismatch": False},
        {"id": "FEE030", "university": "Acharya Nagarjuna University", "college": "Vignan's Foundation", "amount": 32000, "date": "2024-04-30", "status": "Paid", "reference": "TXN20240430001", "pdfFile": "FEE030.pdf", "mismatch": False},
        {"id": "FEE037", "university": "Acharya Nagarjuna University", "college": "CMJ University College", "amount": 29000, "date": "2024-05-07", "status": "Pending", "reference": "TXN20240507001", "pdfFile": None, "mismatch": False},
        {"id": "FEE044", "university": "Acharya Nagarjuna University", "college": "Srinivas College", "amount": 30500, "date": "2024-05-14", "status": "Paid", "reference": "TXN20240514001", "pdfFile": "FEE044.pdf", "mismatch": False},
        {"id": "FEE051", "university": "Acharya Nagarjuna University", "college": "Balaji Institute", "amount": 31500, "date": "2024-05-21", "status": "Verified", "reference": "TXN20240521001", "pdfFile": "FEE051.pdf", "mismatch": False},
        {"id": "FEE058", "university": "Acharya Nagarjuna University", "college": "Andhra Loyola College", "amount": 30000, "date": "2024-05-28", "status": "Paid", "reference": "TXN20240528001", "pdfFile": "FEE058.pdf", "mismatch": False},
        {"id": "FEE065", "university": "Acharya Nagarjuna University", "college": "Bapuji Institute", "amount": 29500, "date": "2024-06-04", "status": "Paid", "reference": "TXN20240604001", "pdfFile": "FEE065.pdf", "mismatch": False},
        
        # Andhra University (9 records)
        {"id": "FEE003", "university": "Andhra University", "college": "AU Science College", "amount": 22000, "date": "2024-04-03", "status": "Verified", "reference": "TXN20240403001", "pdfFile": None, "mismatch": False},
        {"id": "FEE010", "university": "Andhra University", "college": "AU Arts College", "amount": 21500, "date": "2024-04-10", "status": "Paid", "reference": "TXN20240410001", "pdfFile": "FEE010.pdf", "mismatch": True},
        {"id": "FEE017", "university": "Andhra University", "college": "AU Commerce College", "amount": 22500, "date": "2024-04-17", "status": "Paid", "reference": "TXN20240417001", "pdfFile": "FEE017.pdf", "mismatch": False},
        {"id": "FEE024", "university": "Andhra University", "college": "Institute of Distance Education", "amount": 20000, "date": "2024-04-24", "status": "Paid", "reference": "TXN20240424001", "pdfFile": "FEE024.pdf", "mismatch": False},
        {"id": "FEE031", "university": "Andhra University", "college": "AU Engineering College", "amount": 23500, "date": "2024-05-01", "status": "Pending", "reference": "TXN20240501001", "pdfFile": None, "mismatch": False},
        {"id": "FEE038", "university": "Andhra University", "college": "AU Law College", "amount": 21500, "date": "2024-05-08", "status": "Paid", "reference": "TXN20240508001", "pdfFile": "FEE038.pdf", "mismatch": False},
        {"id": "FEE045", "university": "Andhra University", "college": "AU Medical College", "amount": 24000, "date": "2024-05-15", "status": "Verified", "reference": "TXN20240515001", "pdfFile": "FEE045.pdf", "mismatch": False},
        {"id": "FEE052", "university": "Andhra University", "college": "AU Research Institute", "amount": 22000, "date": "2024-05-22", "status": "Paid", "reference": "TXN20240522001", "pdfFile": "FEE052.pdf", "mismatch": False},
        {"id": "FEE059", "university": "Andhra University", "college": "AU Vocational College", "amount": 21000, "date": "2024-05-29", "status": "Paid", "reference": "TXN20240529001", "pdfFile": "FEE059.pdf", "mismatch": False},
        
        # JNTUK (8 records)
        {"id": "FEE004", "university": "JNTUK", "college": "JNTU Engineering Institute", "amount": 28500, "date": "2024-04-04", "status": "Paid", "reference": "TXN20240404001", "pdfFile": "FEE003.pdf", "mismatch": True},
        {"id": "FEE011", "university": "JNTUK", "college": "JNTU College of Engineering", "amount": 29000, "date": "2024-04-11", "status": "Paid", "reference": "TXN20240411001", "pdfFile": "FEE011.pdf", "mismatch": False},
        {"id": "FEE018", "university": "JNTUK", "college": "JNTU School of Science", "amount": 27000, "date": "2024-04-18", "status": "Verified", "reference": "TXN20240418001", "pdfFile": "FEE018.pdf", "mismatch": False},
        {"id": "FEE025", "university": "JNTUK", "college": "JNTU Business School", "amount": 26500, "date": "2024-04-25", "status": "Paid", "reference": "TXN20240425001", "pdfFile": "FEE025.pdf", "mismatch": False},
        {"id": "FEE032", "university": "JNTUK", "college": "JNTU Institute of Technology", "amount": 28500, "date": "2024-05-02", "status": "Paid", "reference": "TXN20240502001", "pdfFile": "FEE032.pdf", "mismatch": False},
        {"id": "FEE039", "university": "JNTUK", "college": "JNTU Science Academy", "amount": 27500, "date": "2024-05-09", "status": "Pending", "reference": "TXN20240509001", "pdfFile": None, "mismatch": False},
        {"id": "FEE046", "university": "JNTUK", "college": "JNTU Distance Education", "amount": 26000, "date": "2024-05-16", "status": "Paid", "reference": "TXN20240516001", "pdfFile": "FEE046.pdf", "mismatch": False},
        {"id": "FEE053", "university": "JNTUK", "college": "JNTU Innovation Center", "amount": 29000, "date": "2024-05-23", "status": "Verified", "reference": "TXN20240523001", "pdfFile": "FEE053.pdf", "mismatch": False},
        
        # VVIT (5 records)
        {"id": "FEE005", "university": "VVIT", "college": "VVIT College of Engineering", "amount": 35000, "date": "2024-04-05", "status": "Paid", "reference": "TXN20240405001", "pdfFile": "FEE005.pdf", "mismatch": False},
        {"id": "FEE012", "university": "VVIT", "college": "VVIT School of Management", "amount": 34000, "date": "2024-04-12", "status": "Paid", "reference": "TXN20240412001", "pdfFile": "FEE012.pdf", "mismatch": False},
        {"id": "FEE019", "university": "VVIT", "college": "VVIT Department of Sciences", "amount": 33000, "date": "2024-04-19", "status": "Verified", "reference": "TXN20240419001", "pdfFile": "FEE019.pdf", "mismatch": False},
        {"id": "FEE026", "university": "VVIT", "college": "VVIT Center for Research", "amount": 36000, "date": "2024-04-26", "status": "Paid", "reference": "TXN20240426001", "pdfFile": "FEE026.pdf", "mismatch": False},
        {"id": "FEE033", "university": "VVIT", "college": "VVIT Professional Programs", "amount": 35500, "date": "2024-05-03", "status": "Pending", "reference": "TXN20240503001", "pdfFile": None, "mismatch": False},
        
        # Osmania University (7 records)
        {"id": "FEE006", "university": "Osmania University", "college": "Osmania Science College", "amount": 23000, "date": "2024-04-06", "status": "Paid", "reference": "TXN20240406002", "pdfFile": "FEE006.pdf", "mismatch": False},
        {"id": "FEE013", "university": "Osmania University", "college": "Osmania Arts College", "amount": 22000, "date": "2024-04-13", "status": "Verified", "reference": "TXN20240413002", "pdfFile": "FEE013.pdf", "mismatch": False},
        {"id": "FEE020", "university": "Osmania University", "college": "Osmania Commerce College", "amount": 23500, "date": "2024-04-20", "status": "Paid", "reference": "TXN20240420002", "pdfFile": "FEE020.pdf", "mismatch": False},
        {"id": "FEE027", "university": "Osmania University", "college": "Osmania Law College", "amount": 24000, "date": "2024-04-27", "status": "Paid", "reference": "TXN20240427002", "pdfFile": "FEE027.pdf", "mismatch": False},
        {"id": "FEE034", "university": "Osmania University", "college": "Osmania Education College", "amount": 22500, "date": "2024-05-04", "status": "Pending", "reference": "TXN20240504002", "pdfFile": None, "mismatch": False},
        {"id": "FEE041", "university": "Osmania University", "college": "Osmania Technology Center", "amount": 25500, "date": "2024-05-11", "status": "Paid", "reference": "TXN20240511002", "pdfFile": "FEE041.pdf", "mismatch": False},
        {"id": "FEE048", "university": "Osmania University", "college": "Osmania Professional Institute", "amount": 23500, "date": "2024-05-18", "status": "Verified", "reference": "TXN20240518002", "pdfFile": "FEE048.pdf", "mismatch": False},
        
        # Sri Venkateswara University (6 records)
        {"id": "FEE007", "university": "Sri Venkateswara University", "college": "SVU Engineering College", "amount": 29000, "date": "2024-04-07", "status": "Paid", "reference": "TXN20240407003", "pdfFile": "FEE007.pdf", "mismatch": False},
        {"id": "FEE014", "university": "Sri Venkateswara University", "college": "SVU Arts College", "amount": 21000, "date": "2024-04-14", "status": "Paid", "reference": "TXN20240414003", "pdfFile": "FEE014.pdf", "mismatch": False},
        {"id": "FEE021", "university": "Sri Venkateswara University", "college": "SVU Science College", "amount": 23000, "date": "2024-04-21", "status": "Verified", "reference": "TXN20240421003", "pdfFile": "FEE021.pdf", "mismatch": False},
        {"id": "FEE028", "university": "Sri Venkateswara University", "college": "SVU Management School", "amount": 28000, "date": "2024-04-28", "status": "Paid", "reference": "TXN20240428003", "pdfFile": "FEE028.pdf", "mismatch": False},
        {"id": "FEE035", "university": "Sri Venkateswara University", "college": "SVU Medical Institute", "amount": 30000, "date": "2024-05-05", "status": "Pending", "reference": "TXN20240505003", "pdfFile": None, "mismatch": False},
        {"id": "FEE042", "university": "Sri Venkateswara University", "college": "SVU Research Academy", "amount": 27500, "date": "2024-05-12", "status": "Paid", "reference": "TXN20240512003", "pdfFile": "FEE042.pdf", "mismatch": False},
        
        # Kakatiya University (6 records)
        {"id": "FEE040", "university": "Kakatiya University", "college": "Kakatiya Engineering", "amount": 27000, "date": "2024-05-10", "status": "Paid", "reference": "TXN20240510004", "pdfFile": "FEE040.pdf", "mismatch": False},
        {"id": "FEE047", "university": "Kakatiya University", "college": "Kakatiya Arts College", "amount": 21500, "date": "2024-05-17", "status": "Verified", "reference": "TXN20240517004", "pdfFile": "FEE047.pdf", "mismatch": False},
        {"id": "FEE054", "university": "Kakatiya University", "college": "Kakatiya Commerce College", "amount": 22500, "date": "2024-05-24", "status": "Paid", "reference": "TXN20240524004", "pdfFile": "FEE054.pdf", "mismatch": False},
        {"id": "FEE061", "university": "Kakatiya University", "college": "Kakatiya Science College", "amount": 23000, "date": "2024-05-31", "status": "Paid", "reference": "TXN20240531004", "pdfFile": "FEE061.pdf", "mismatch": False},
        {"id": "FEE068", "university": "Kakatiya University", "college": "Kakatiya Law College", "amount": 24000, "date": "2024-06-07", "status": "Pending", "reference": "TXN20240607004", "pdfFile": None, "mismatch": False},
        {"id": "FEE075", "university": "Kakatiya University", "college": "Kakatiya Education Center", "amount": 22500, "date": "2024-06-14", "status": "Paid", "reference": "TXN20240614004", "pdfFile": "FEE075.pdf", "mismatch": False},
        
        # Telangana University (5 records)
        {"id": "FEE055", "university": "Telangana University", "college": "Telangana Engineering Hub", "amount": 26000, "date": "2024-05-25", "status": "Paid", "reference": "TXN20240525005", "pdfFile": "FEE055.pdf", "mismatch": False},
        {"id": "FEE062", "university": "Telangana University", "college": "Telangana Arts Institute", "amount": 20500, "date": "2024-06-01", "status": "Verified", "reference": "TXN20240601005", "pdfFile": "FEE062.pdf", "mismatch": False},
        {"id": "FEE069", "university": "Telangana University", "college": "Telangana Science Academy", "amount": 22000, "date": "2024-06-08", "status": "Paid", "reference": "TXN20240608005", "pdfFile": "FEE069.pdf", "mismatch": False},
        {"id": "FEE076", "university": "Telangana University", "college": "Telangana Business School", "amount": 27500, "date": "2024-06-15", "status": "Paid", "reference": "TXN20240615005", "pdfFile": "FEE076.pdf", "mismatch": False},
        {"id": "FEE083", "university": "Telangana University", "college": "Telangana Professional College", "amount": 25000, "date": "2024-06-22", "status": "Pending", "reference": "TXN20240622005", "pdfFile": None, "mismatch": False}
    ]
    
    receipts = all_receipts
    if university:
        receipts = [r for r in receipts if university.lower() in r['university'].lower()]
    
    return jsonify({
        "success": True,
        "data": receipts,
        "total": len(receipts)
    })

@app.route('/api/fee-receipts/<receipt_id>', methods=['GET'])
def get_fee_receipt(receipt_id):
    """Get specific fee receipt"""
    all_receipts = [
        # Central University
        {"id": "FEE001", "university": "Central University", "college": "Sri Venkateswara College", "amount": 25000, "date": "2024-04-01", "status": "Paid", "reference": "TXN20240401001", "paymentMethod": "Bank Transfer", "pdfFile": "FEE001.pdf"},
        {"id": "FEE008", "university": "Central University", "college": "Presidency College", "amount": 26000, "date": "2024-04-06", "status": "Verified", "reference": "TXN20240406001", "paymentMethod": "NEFT", "pdfFile": "FEE008.pdf"},
        {"id": "FEE015", "university": "Central University", "college": "Nizam College", "amount": 24500, "date": "2024-04-13", "status": "Paid", "reference": "TXN20240413001", "paymentMethod": "Cheque", "pdfFile": "FEE015.pdf"},
        
        # Acharya Nagarjuna University
        {"id": "FEE002", "university": "Acharya Nagarjuna University", "college": "ANT Engineering College", "amount": 30000, "date": "2024-04-02", "status": "Paid", "reference": "TXN20240402001", "paymentMethod": "Cheque", "pdfFile": "FEE002.pdf"},
        {"id": "FEE009", "university": "Acharya Nagarjuna University", "college": "Nagarjuna Group of Colleges", "amount": 31000, "date": "2024-04-09", "status": "Paid", "reference": "TXN20240409001", "paymentMethod": "Bank Transfer", "pdfFile": "FEE009.pdf"},
        
        # Andhra University
        {"id": "FEE003", "university": "Andhra University", "college": "AU Science College", "amount": 22000, "date": "2024-04-03", "status": "Verified", "reference": "TXN20240403001", "paymentMethod": "NEFT", "pdfFile": None},
        {"id": "FEE010", "university": "Andhra University", "college": "AU Arts College", "amount": 21000, "date": "2024-04-10", "status": "Paid", "reference": "TXN20240410001", "paymentMethod": "Bank Transfer", "pdfFile": "FEE010.pdf"},
        
        # JNTUK
        {"id": "FEE004", "university": "JNTUK", "college": "JNTU Engineering Institute", "amount": 28000, "date": "2024-04-04", "status": "Paid", "reference": "TXN20240404001", "paymentMethod": "Bank Transfer", "pdfFile": "FEE003.pdf"},
        {"id": "FEE011", "university": "JNTUK", "college": "JNTU College of Engineering", "amount": 29000, "date": "2024-04-11", "status": "Paid", "reference": "TXN20240411001", "paymentMethod": "Cheque", "pdfFile": "FEE011.pdf"},
        
        # VVIT
        {"id": "FEE005", "university": "VVIT", "college": "VVIT College of Engineering", "amount": 35000, "date": "2024-04-05", "status": "Paid", "reference": "TXN20240405001", "paymentMethod": "Bank Transfer", "pdfFile": "FEE005.pdf"},
        
        # Osmania University
        {"id": "FEE006", "university": "Osmania University", "college": "Osmania Science College", "amount": 23000, "date": "2024-04-06", "status": "Paid", "reference": "TXN20240406002", "paymentMethod": "NEFT", "pdfFile": "FEE006.pdf"},
        
        # Sri Venkateswara University
        {"id": "FEE007", "university": "Sri Venkateswara University", "college": "SVU Engineering College", "amount": 29000, "date": "2024-04-07", "status": "Paid", "reference": "TXN20240407003", "paymentMethod": "Bank Transfer", "pdfFile": "FEE007.pdf"}
    ]
    
    receipt = next((r for r in all_receipts if r['id'] == receipt_id), None)
    
    if not receipt:
        return jsonify({"success": False, "message": "Receipt not found"}), 404
    
    return jsonify({"success": True, "data": receipt})

# ============================================
# PDF DIRECTORY SETUP
# ============================================

def get_pdf_path(doc_id, doc_type='fee'):
    """Get PDF file path - checks multiple locations
    Priority: backend/pdfs > public/pdfs/uploaded > public/pdfs
    Args:
        doc_id: Document ID (e.g., 'FEE001', 'BS001')
        doc_type: Type of document ('fee', 'bank', 'statement')
    """
    # Try backend/pdfs first
    backend_pdf_path = os.path.join(os.path.dirname(__file__), 'pdfs', f'{doc_id}.pdf')
    if os.path.exists(backend_pdf_path):
        return backend_pdf_path
    
    # Try public/pdfs/uploaded (uploaded files location)
    uploaded_pdf_path = os.path.join(os.path.dirname(__file__), '..', 'public', 'pdfs', 'uploaded', f'{doc_id}.pdf')
    if os.path.exists(uploaded_pdf_path):
        return uploaded_pdf_path
    
    # Try public/pdfs as fallback
    public_pdf_path = os.path.join(os.path.dirname(__file__), '..', 'public', 'pdfs', f'{doc_id}.pdf')
    if os.path.exists(public_pdf_path):
        return public_pdf_path
    
    return None

# ============================================
# RECONCILIATION ROUTES - Detect Mismatches
# ============================================

@app.route('/api/reconciliation/mismatches', methods=['GET'])
def get_reconciliation_mismatches():
    """Detect and return fee receipt amounts that don't match bank statements"""
    # Bank statement totals by university (from verified bank statements)
    bank_totals = {
        'Central University': 432000 + 165000,  # BS001 + BS010
        'JNTUK': 438240 + 280500,  # BS004 + BS007
        'Acharya Nagarjuna University': 504900 + 156200,  # BS002 + BS008
        'Andhra University': 418650 + 95450,  # BS003 + BS009
        'VVIT': 74880
    }
    
    # Get all fee receipts
    all_receipts = [
        {"id": "FEE001", "university": "Central University", "college": "Sri Venkateswara College", "amount": 25000, "date": "2024-04-01", "status": "Paid", "reference": "TXN20240401001"},
        {"id": "FEE008", "university": "Central University", "college": "Presidency College", "amount": 26000, "date": "2024-04-06", "status": "Verified", "reference": "TXN20240406001"},
        {"id": "FEE015", "university": "Central University", "college": "Nizam College", "amount": 24500, "date": "2024-04-13", "status": "Paid", "reference": "TXN20240413001"},
        {"id": "FEE022", "university": "Central University", "college": "Osmania Arts College", "amount": 23000, "date": "2024-04-20", "status": "Paid", "reference": "TXN20240420001"},
        {"id": "FEE029", "university": "Central University", "college": "St. Ann's College", "amount": 25500, "date": "2024-04-27", "status": "Pending", "reference": "TXN20240427001"},
        {"id": "FEE036", "university": "Central University", "college": "Bhavan's College", "amount": 28500, "date": "2024-05-04", "status": "Paid", "reference": "TXN20240504001", "mismatch": True},
        {"id": "FEE043", "university": "Central University", "college": "Delhi Public School", "amount": 27000, "date": "2024-05-11", "status": "Verified", "reference": "TXN20240511001"},
        {"id": "FEE050", "university": "Central University", "college": "Hyderabad High School", "amount": 25000, "date": "2024-05-18", "status": "Paid", "reference": "TXN20240518001"},
        {"id": "FEE057", "university": "Central University", "college": "Methodist College", "amount": 24000, "date": "2024-05-25", "status": "Paid", "reference": "TXN20240525001"},
        {"id": "FEE064", "university": "Central University", "college": "Ravindra College", "amount": 26000, "date": "2024-06-01", "status": "Verified", "reference": "TXN20240601001"},
        
        {"id": "FEE002", "university": "Acharya Nagarjuna University", "college": "ANT Engineering College", "amount": 30000, "date": "2024-04-02", "status": "Paid", "reference": "TXN20240402001"},
        {"id": "FEE009", "university": "Acharya Nagarjuna University", "college": "Nagarjuna Group of Colleges", "amount": 31500, "date": "2024-04-09", "status": "Paid", "reference": "TXN20240409001", "mismatch": True},
        {"id": "FEE016", "university": "Acharya Nagarjuna University", "college": "Sri Indu College", "amount": 29500, "date": "2024-04-16", "status": "Verified", "reference": "TXN20240416001"},
        {"id": "FEE023", "university": "Acharya Nagarjuna University", "college": "Aurora Degree College", "amount": 28500, "date": "2024-04-23", "status": "Paid", "reference": "TXN20240423001"},
        {"id": "FEE030", "university": "Acharya Nagarjuna University", "college": "Vignan's Foundation", "amount": 32000, "date": "2024-04-30", "status": "Paid", "reference": "TXN20240430001"},
        
        {"id": "FEE003", "university": "Andhra University", "college": "AU Science College", "amount": 22000, "date": "2024-04-03", "status": "Verified", "reference": "TXN20240403001"},
        {"id": "FEE010", "university": "Andhra University", "college": "AU Arts College", "amount": 21500, "date": "2024-04-10", "status": "Paid", "reference": "TXN20240410001", "mismatch": True},
        {"id": "FEE017", "university": "Andhra University", "college": "AU Commerce College", "amount": 22500, "date": "2024-04-17", "status": "Paid", "reference": "TXN20240417001"},
        
        {"id": "FEE004", "university": "JNTUK", "college": "JNTU Engineering Institute", "amount": 28500, "date": "2024-04-04", "status": "Paid", "reference": "TXN20240404001", "mismatch": True},
        {"id": "FEE011", "university": "JNTUK", "college": "JNTU College of Engineering", "amount": 29000, "date": "2024-04-11", "status": "Paid", "reference": "TXN20240411001"},
        
        {"id": "FEE005", "university": "VVIT", "college": "VVIT College of Engineering", "amount": 35000, "date": "2024-04-05", "status": "Paid", "reference": "TXN20240405001"},
    ]
    
    # Detect mismatches
    mismatches = []
    for receipt in all_receipts:
        if receipt.get('mismatch'):
            mismatches.append({
                "id": receipt['id'],
                "university": receipt['university'],
                "college": receipt['college'],
                "receiptAmount": receipt['amount'],
                "date": receipt['date'],
                "status": receipt['status'],
                "issue": "Amount mismatch detected with bank statement"
            })
    
    return jsonify({
        "success": True,
        "data": mismatches,
        "total": len(mismatches),
        "summary": {
            "totalMismatches": len(mismatches),
            "affectedUniversities": len(set(m['university'] for m in mismatches))
        }
    })

# ============================================
# PDF DOWNLOAD ROUTES
# ============================================

@app.route('/api/fee-receipts/download/<receipt_id>', methods=['GET'])
def download_fee_receipt_pdf(receipt_id):
    """Download fee receipt PDF"""
    try:
        # Validate receipt ID format
        if not receipt_id.startswith('FEE'):
            return jsonify({"success": False, "message": "Invalid receipt ID"}), 400
        
        pdf_path = get_pdf_path(receipt_id, 'fee')
        
        if not pdf_path:
            return jsonify({
                "success": False, 
                "message": f"PDF file {receipt_id}.pdf not found in storage"
            }), 404
        
        return send_file(
            pdf_path,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f'{receipt_id}.pdf'
        )
    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Error serving PDF: {str(e)}"
        }), 500

@app.route('/api/fee-receipts/view/<receipt_id>', methods=['GET'])
def view_fee_receipt_pdf(receipt_id):
    """View fee receipt PDF in browser"""
    try:
        # Validate receipt ID format
        if not receipt_id.startswith('FEE'):
            return jsonify({"success": False, "message": "Invalid receipt ID"}), 400
        
        pdf_path = get_pdf_path(receipt_id, 'fee')
        
        if not pdf_path:
            return jsonify({
                "success": False, 
                "message": f"PDF file {receipt_id}.pdf not found in storage"
            }), 404
        
        return send_file(
            pdf_path,
            mimetype='application/pdf',
            as_attachment=False
        )
    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Error serving PDF: {str(e)}"
        }), 500

@app.route('/api/bank-statements/download/<statement_id>', methods=['GET'])
def download_bank_statement_pdf(statement_id):
    """Download bank statement PDF"""
    try:
        # Validate statement ID format
        if not statement_id.startswith('BS'):
            return jsonify({"success": False, "message": "Invalid statement ID"}), 400
        
        pdf_path = get_pdf_path(statement_id, 'bank')
        
        if not pdf_path:
            return jsonify({
                "success": False, 
                "message": f"PDF file {statement_id}.pdf not found in storage"
            }), 404
        
        return send_file(
            pdf_path,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f'{statement_id}.pdf'
        )
    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Error serving PDF: {str(e)}"
        }), 500

@app.route('/api/bank-statements/view/<statement_id>', methods=['GET'])
def view_bank_statement_pdf(statement_id):
    """View bank statement PDF in browser"""
    try:
        # Validate statement ID format
        if not statement_id.startswith('BS'):
            return jsonify({"success": False, "message": "Invalid statement ID"}), 400
        
        pdf_path = get_pdf_path(statement_id, 'bank')
        
        if not pdf_path:
            return jsonify({
                "success": False, 
                "message": f"PDF file {statement_id}.pdf not found in storage"
            }), 404
        
        return send_file(
            pdf_path,
            mimetype='application/pdf',
            as_attachment=False
        )
    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Error serving PDF: {str(e)}"
        }), 500

# ============================================
# BANK STATEMENTS ROUTES
# ============================================

@app.route('/api/bank-statements', methods=['GET'])
def get_bank_statements():
    """Get bank statements for all universities"""
    university = request.args.get('university')
    start_date = request.args.get('start_date', '2024-04-01')
    end_date = request.args.get('end_date', '2024-04-30')
    
    all_statements = [
        {"id": "BS001", "university": "Central University", "accountNumber": "SB1234567890", "bankName": "State Bank of India", "date": "2024-04-05", "type": "credit", "amount": 432000, "balance": 1850000, "description": "Affiliation fees Q1", "status": "verified"},
        {"id": "BS002", "university": "Acharya Nagarjuna University", "accountNumber": "CA0987654321", "bankName": "HDFC Bank", "date": "2024-04-06", "type": "credit", "amount": 504900, "balance": 2100000, "description": "Affiliation fees Q1", "status": "verified"},
        {"id": "BS003", "university": "Andhra University", "accountNumber": "SB5555666677", "bankName": "Bank of Baroda", "date": "2024-04-07", "type": "credit", "amount": 418650, "balance": 1620000, "description": "Affiliation fees Q1", "status": "verified"},
        {"id": "BS004", "university": "JNTUK", "accountNumber": "CA1111222233", "bankName": "ICICI Bank", "date": "2024-04-08", "type": "credit", "amount": 438240, "balance": 1950000, "description": "Affiliation fees Q1", "status": "verified"},
        {"id": "BS005", "university": "VVIT", "accountNumber": "SB9999888877", "bankName": "Axis Bank", "date": "2024-04-09", "type": "credit", "amount": 74880, "balance": 320000, "description": "Affiliation fees Q1", "status": "verified"},
        {"id": "BS006", "university": "Central University", "accountNumber": "SB1234567890", "bankName": "State Bank of India", "date": "2024-04-10", "type": "debit", "amount": 50000, "balance": 1800000, "description": "Operational expenses", "status": "verified"},
        {"id": "BS007", "university": "JNTUK", "accountNumber": "CA1111222233", "bankName": "ICICI Bank", "date": "2024-04-15", "type": "credit", "amount": 280500, "balance": 2230500, "description": "Late affiliation fees Q1", "status": "pending"},
        {"id": "BS008", "university": "Acharya Nagarjuna University", "accountNumber": "CA0987654321", "bankName": "HDFC Bank", "date": "2024-04-16", "type": "credit", "amount": 156200, "balance": 2256200, "description": "Additional fees - Special colleges", "status": "pending"},
        {"id": "BS009", "university": "Andhra University", "accountNumber": "SB5555666677", "bankName": "Bank of Baroda", "date": "2024-04-17", "type": "credit", "amount": 95450, "balance": 1715450, "description": "Compliance surcharge", "status": "pending"},
        {"id": "BS010", "university": "Central University", "accountNumber": "SB1234567890", "bankName": "State Bank of India", "date": "2024-04-18", "type": "credit", "amount": 165000, "balance": 1965000, "description": "Pending affiliation fees Q2", "status": "pending"}
    ]
    
    statements = all_statements
    if university:
        statements = [s for s in statements if university.lower() in s['university'].lower()]
    
    return jsonify({
        "success": True,
        "data": statements,
        "total": len(statements),
        "summary": {
            "totalCredits": sum(s['amount'] for s in statements if s['type'] == 'credit'),
            "totalDebits": sum(s['amount'] for s in statements if s['type'] == 'debit'),
            "netFlow": sum(s['amount'] if s['type'] == 'credit' else -s['amount'] for s in statements)
        }
    })

@app.route('/api/bank-statements/<statement_id>', methods=['GET'])
def get_bank_statement(statement_id):
    """Get specific bank statement"""
    all_statements = [
        {"id": "BS001", "university": "Central University", "accountNumber": "SB1234567890", "bankName": "State Bank of India", "date": "2024-04-05", "type": "credit", "amount": 432000, "balance": 1850000, "description": "Affiliation fees Q1", "chequeNumber": "None"},
        {"id": "BS002", "university": "Acharya Nagarjuna University", "accountNumber": "CA0987654321", "bankName": "HDFC Bank", "date": "2024-04-06", "type": "credit", "amount": 504900, "balance": 2100000, "description": "Affiliation fees Q1", "utrNumber": "UTR20240406001"},
        {"id": "BS003", "university": "Andhra University", "accountNumber": "SB5555666677", "bankName": "Bank of Baroda", "date": "2024-04-07", "type": "credit", "amount": 418650, "balance": 1620000, "description": "Affiliation fees Q1", "referenceNumber": "REF20240407001"}
    ]
    
    statement = next((s for s in all_statements if s['id'] == statement_id), None)
    
    if not statement:
        return jsonify({"success": False, "message": "Statement not found"}), 404
    
    return jsonify({"success": True, "data": statement})

# ============================================
# AUTHENTICATION ROUTES
# ============================================

@app.route('/api/auth/login', methods=['POST'])
def login():
    """User login"""
    data = request.json
    
    return jsonify({
        "success": True,
        "token": "mock_jwt_token_12345",
        "user": {
            "id": 1,
            "email": data.get('email'),
            "name": "Audit Officer",
            "role": "admin"
        }
    })

@app.route('/api/auth/forgot-password', methods=['POST'])
def forgot_password():
    """Forgot password"""
    data = request.json
    
    return jsonify({
        "success": True,
        "message": "Password reset email sent"
    })

# ============================================
# HEALTH CHECK ROUTE
# ============================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "success": True,
        "message": "Backend server is running",
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/pdf-status', methods=['GET'])
def pdf_status():
    """Check available PDF files in storage"""
    try:
        backend_pdf_dir = os.path.join(os.path.dirname(__file__), 'pdfs')
        public_pdf_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'pdfs')
        
        backend_files = []
        public_files = []
        
        if os.path.exists(backend_pdf_dir):
            backend_files = [f for f in os.listdir(backend_pdf_dir) if f.endswith('.pdf')]
        
        if os.path.exists(public_pdf_dir):
            public_files = [f for f in os.listdir(public_pdf_dir) if f.endswith('.pdf')]
        
        all_files = list(set(backend_files + public_files))
        
        return jsonify({
            "success": True,
            "data": {
                "backend_pdfs": {
                    "location": backend_pdf_dir,
                    "exists": os.path.exists(backend_pdf_dir),
                    "files": sorted(backend_files),
                    "count": len(backend_files)
                },
                "public_pdfs": {
                    "location": public_pdf_dir,
                    "exists": os.path.exists(public_pdf_dir),
                    "files": sorted(public_files),
                    "count": len(public_files)
                },
                "total_available_pdfs": len(all_files),
                "all_files": sorted(all_files)
            }
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

# ============================================
# REPORT PDF ROUTES (NEW)
# ============================================

@app.route('/api/reports/<report_id>/view', methods=['GET'])
def view_report_pdf(report_id):
    """View report PDF in browser"""
    try:
        # Validate report ID format
        if not report_id.startswith('RPT'):
            return jsonify({"success": False, "message": "Invalid report ID"}), 400
        
        pdf_path = get_pdf_path(report_id, 'report')
        
        if not pdf_path:
            # Create a mock PDF response for demo
            return jsonify({
                "success": True,
                "data": {
                    "report_id": report_id,
                    "message": "Report PDF (Mock - actual PDF file not found)",
                    "url": f"/api/reports/{report_id}/view"
                }
            })
        
        return send_file(
            pdf_path,
            mimetype='application/pdf',
            as_attachment=False
        )
    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Error viewing report: {str(e)}"
        }), 500

@app.route('/api/reports/<report_id>/download', methods=['GET'])
def download_report_pdf(report_id):
    """Download report PDF - generates compliance report on the fly"""
    try:
        # Validate report ID format
        if not report_id.startswith('RPT'):
            return jsonify({"success": False, "message": "Invalid report ID"}), 400
        
        # Find the report in mock data
        report = next((r for r in MOCK_REPORTS if r['id'] == report_id), None)
        
        if not report:
            return jsonify({
                "success": False,
                "message": "Report not found"
            }), 404
        
        # Generate PDF
        pdf_buffer = generate_compliance_report_pdf(report)
        
        return send_file(
            pdf_buffer,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f"{report_id}_{report['university'].replace(' ', '_')}.pdf"
        )
    except Exception as e:
        return jsonify({
            "success": False, 
            "message": f"Error generating report PDF: {str(e)}"
        }), 500

@app.route('/api/reports/<report_id>/details', methods=['GET'])
def get_report_details(report_id):
    """Get detailed report information"""
    try:
        # Get the base report
        report = next((r for r in MOCK_REPORTS if r['id'] == report_id), None)
        
        if not report:
            return jsonify({
                "success": False,
                "message": "Report not found"
            }), 404
        
        # Add detailed findings
        detailed_findings = [
            {
                "id": 1,
                "reportId": report_id,
                "type": "fraud",
                "severity": "high",
                "description": "Suspicious payment pattern detected",
                "college": "Test College",
                "amount": 5000,
                "date": "2024-04-15",
                "recommendation": "Investigate immediately",
                "status": "open"
            },
            {
                "id": 2,
                "reportId": report_id,
                "type": "discrepancy",
                "severity": "high",
                "description": "Fee amount mismatch with bank statement",
                "college": "Test College 2",
                "amount": 2500,
                "date": "2024-04-10",
                "recommendation": "Verify bank records",
                "status": "open"
            },
            {
                "id": 3,
                "reportId": report_id,
                "type": "compliance",
                "severity": "medium",
                "description": "Missing documentation",
                "college": "Test College 3",
                "amount": 0,
                "date": "2024-04-08",
                "recommendation": "Request missing documents",
                "status": "pending"
            }
        ]
        
        return jsonify({
            "success": True,
            "data": {
                **report,
                "findings": detailed_findings,
                "summary": {
                    "totalFindings": len(detailed_findings),
                    "criticalIssues": 2,
                    "mediumRisk": 1
                },
                "exportReady": True
            }
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Error fetching report details: {str(e)}"
        }), 500

# ============================================
# ERROR HANDLERS
# ============================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "success": False,
        "message": "Endpoint not found"
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "success": False,
        "message": "Internal server error"
    }), 500

if __name__ == '__main__':
    port = int(os.getenv('FLASK_PORT', 5000))
    app.run(debug=True, port=port, host='0.0.0.0')
