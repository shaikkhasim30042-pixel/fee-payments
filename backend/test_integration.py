"""
Integration Test Suite for Frontend-Backend Connection
Tests all API endpoints and verifies the system is working correctly
"""

import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:5000/api"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_test(name):
    print(f"\n{Colors.BLUE}Testing: {name}{Colors.END}")

def print_success(message):
    print(f"{Colors.GREEN}✓ {message}{Colors.END}")

def print_error(message):
    print(f"{Colors.RED}✗ {message}{Colors.END}")

def print_info(message):
    print(f"{Colors.YELLOW}ℹ {message}{Colors.END}")

def test_health():
    """Test backend health check"""
    print_test("Backend Health Check")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print_success(f"Backend is running: {response.json()['message']}")
            return True
        else:
            print_error(f"Health check failed with status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Failed to connect to backend: {str(e)}")
        return False

def test_dashboard_endpoints():
    """Test all dashboard endpoints"""
    print_test("Dashboard Endpoints")
    
    endpoints = [
        ("/dashboard", "KPIs"),
        ("/dashboard/alerts", "Alerts"),
        ("/dashboard/trends", "Trends"),
        ("/dashboard/universities", "Universities"),
        ("/dashboard/payment-status", "Payment Status")
    ]
    
    all_passed = True
    for endpoint, name in endpoints:
        try:
            response = requests.get(f"{BASE_URL}{endpoint}")
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    item_count = len(data.get('data', []))
                    print_success(f"{name}: {item_count} items" if isinstance(data.get('data'), list) else f"{name}: OK")
                else:
                    print_error(f"{name}: Response not successful")
                    all_passed = False
            else:
                print_error(f"{name}: Status {response.status_code}")
                all_passed = False
        except Exception as e:
            print_error(f"{name}: {str(e)}")
            all_passed = False
    
    return all_passed

def test_auth_endpoints():
    """Test authentication endpoints"""
    print_test("Authentication Endpoints")
    
    try:
        # Test login
        response = requests.post(
            f"{BASE_URL}/auth/login",
            json={"email": "test@example.com", "password": "password123"}
        )
        if response.status_code == 200:
            data = response.json()
            if data.get('success') and data.get('token'):
                print_success(f"Login: Token generated - {data.get('token')[:20]}...")
            else:
                print_error("Login: No token returned")
                return False
        else:
            print_error(f"Login: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Login: {str(e)}")
        return False
    
    try:
        # Test forgot password
        response = requests.post(
            f"{BASE_URL}/auth/forgot-password",
            json={"email": "test@example.com"}
        )
        if response.status_code == 200:
            print_success("Forgot Password: Request successful")
        else:
            print_error(f"Forgot Password: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Forgot Password: {str(e)}")
        return False
    
    return True

def test_reports_endpoints():
    """Test reports endpoints"""
    print_test("Reports Endpoints")
    
    try:
        # Get all reports
        response = requests.get(f"{BASE_URL}/reports")
        if response.status_code == 200:
            data = response.json()
            report_count = len(data.get('data', []))
            print_success(f"Get Reports: {report_count} reports found")
        else:
            print_error(f"Get Reports: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Reports: {str(e)}")
        return False
    
    try:
        # Get specific report
        response = requests.get(f"{BASE_URL}/reports/RPT001")
        if response.status_code == 200:
            data = response.json()
            report_id = data.get('data', {}).get('id')
            print_success(f"Get Report by ID: Retrieved report {report_id}")
        else:
            print_error(f"Get Report by ID: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Report by ID: {str(e)}")
        return False
    
    try:
        # Generate report
        response = requests.post(
            f"{BASE_URL}/reports/generate",
            json={"university": "Central University", "period": "Q1 2024"}
        )
        if response.status_code == 200:
            data = response.json()
            print_success(f"Generate Report: {data.get('message')}")
        else:
            print_error(f"Generate Report: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Generate Report: {str(e)}")
        return False
    
    return True

def test_findings_endpoints():
    """Test findings endpoints"""
    print_test("Findings Endpoints")
    
    try:
        response = requests.get(f"{BASE_URL}/findings")
        if response.status_code == 200:
            data = response.json()
            findings_count = len(data.get('data', []))
            print_success(f"Get Findings: {findings_count} findings found")
        else:
            print_error(f"Get Findings: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Findings: {str(e)}")
        return False
    
    try:
        response = requests.get(f"{BASE_URL}/findings/fraud")
        if response.status_code == 200:
            data = response.json()
            findings_count = len(data.get('data', []))
            print_success(f"Get Findings by Type (fraud): {findings_count} findings found")
        else:
            print_error(f"Get Findings by Type: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Findings by Type: {str(e)}")
        return False
    
    return True

def test_anomaly_endpoint():
    """Test anomaly detection endpoint"""
    print_test("Anomaly Detection Endpoint")
    
    try:
        response = requests.post(
            f"{BASE_URL}/anomaly/detect",
            json={
                "collegeId": "COL123",
                "paymentAmount": 50000,
                "studentCount": 500,
                "daysLate": 5
            }
        )
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                anomaly_score = data.get('data', {}).get('anomalyScore')
                is_anomaly = data.get('data', {}).get('isAnomaly')
                print_success(f"Anomaly Detection: Score={anomaly_score}, IsAnomaly={is_anomaly}")
            else:
                print_error("Anomaly Detection: Response not successful")
                return False
        else:
            print_error(f"Anomaly Detection: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Anomaly Detection: {str(e)}")
        return False
    
    return True

def test_fee_receipts_endpoints():
    """Test fee receipts endpoints"""
    print_test("Fee Receipts Endpoints")
    
    try:
        # Get all receipts
        response = requests.get(f"{BASE_URL}/fee-receipts")
        if response.status_code == 200:
            data = response.json()
            receipt_count = len(data.get('data', []))
            print_success(f"Get Fee Receipts: {receipt_count} receipts found")
        else:
            print_error(f"Get Fee Receipts: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Fee Receipts: {str(e)}")
        return False
    
    try:
        # Get receipt by university filter
        response = requests.get(f"{BASE_URL}/fee-receipts?university=Central")
        if response.status_code == 200:
            data = response.json()
            receipt_count = len(data.get('data', []))
            print_success(f"Get Fee Receipts (filtered): {receipt_count} receipts found")
        else:
            print_error(f"Get Fee Receipts (filtered): Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Fee Receipts (filtered): {str(e)}")
        return False
    
    try:
        # Get specific receipt
        response = requests.get(f"{BASE_URL}/fee-receipts/FEE001")
        if response.status_code == 200:
            data = response.json()
            receipt_id = data.get('data', {}).get('id')
            print_success(f"Get Receipt by ID: Retrieved receipt {receipt_id}")
        else:
            print_error(f"Get Receipt by ID: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Receipt by ID: {str(e)}")
        return False
    
    return True

def test_bank_statements_endpoints():
    """Test bank statements endpoints"""
    print_test("Bank Statements Endpoints")
    
    try:
        # Get all statements
        response = requests.get(f"{BASE_URL}/bank-statements")
        if response.status_code == 200:
            data = response.json()
            statement_count = len(data.get('data', []))
            summary = data.get('summary', {})
            print_success(f"Get Bank Statements: {statement_count} statements, Net Flow: ₹{summary.get('netFlow', 0)}")
        else:
            print_error(f"Get Bank Statements: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Bank Statements: {str(e)}")
        return False
    
    try:
        # Get statements with filters
        response = requests.get(f"{BASE_URL}/bank-statements?university=Central&start_date=2024-04-01&end_date=2024-04-30")
        if response.status_code == 200:
            data = response.json()
            statement_count = len(data.get('data', []))
            print_success(f"Get Bank Statements (filtered): {statement_count} statements found")
        else:
            print_error(f"Get Bank Statements (filtered): Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Bank Statements (filtered): {str(e)}")
        return False
    
    try:
        # Get specific statement
        response = requests.get(f"{BASE_URL}/bank-statements/BS001")
        if response.status_code == 200:
            data = response.json()
            statement_id = data.get('data', {}).get('id')
            print_success(f"Get Statement by ID: Retrieved statement {statement_id}")
        else:
            print_error(f"Get Statement by ID: Status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Get Statement by ID: {str(e)}")
        return False
    
    return True

def run_all_tests():
    """Run all integration tests"""
    print(f"\n{Colors.BLUE}{'='*60}")
    print(f"Frontend-Backend Integration Test Suite")
    print(f"Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Backend URL: {BASE_URL}")
    print(f"{'='*60}{Colors.END}\n")
    
    results = {
        "Health Check": test_health(),
        "Dashboard Endpoints": test_dashboard_endpoints(),
        "Authentication Endpoints": test_auth_endpoints(),
        "Reports Endpoints": test_reports_endpoints(),
        "Findings Endpoints": test_findings_endpoints(),
        "Anomaly Detection": test_anomaly_endpoint(),
        "Fee Receipts Endpoints": test_fee_receipts_endpoints(),
        "Bank Statements Endpoints": test_bank_statements_endpoints()
    }
    
    print(f"\n{Colors.BLUE}{'='*60}")
    print("Test Results Summary")
    print(f"{'='*60}{Colors.END}")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, passed_flag in results.items():
        status = f"{Colors.GREEN}PASSED{Colors.END}" if passed_flag else f"{Colors.RED}FAILED{Colors.END}"
        print(f"{test_name}: {status}")
    
    print(f"\n{Colors.BLUE}Total: {passed}/{total} test groups passed{Colors.END}")
    
    if passed == total:
        print(f"\n{Colors.GREEN}✓ All systems are connected and working correctly!{Colors.END}\n")
    else:
        print(f"\n{Colors.RED}✗ Some tests failed. Please check the errors above.{Colors.END}\n")
    
    return passed == total

if __name__ == "__main__":
    try:
        success = run_all_tests()
        exit(0 if success else 1)
    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}Test interrupted by user{Colors.END}")
        exit(1)
    except Exception as e:
        print(f"\n{Colors.RED}Unexpected error: {str(e)}{Colors.END}")
        exit(1)
