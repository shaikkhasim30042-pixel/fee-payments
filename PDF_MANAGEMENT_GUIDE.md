# PDF Management & Backend Serving Guide

## 📋 Current Status

### PDF File Locations

**Backend serves PDFs from two locations (in priority order):**

1. **`/public/pdfs/`** ⭐ Recommended (Standard static file location)
   - ✅ FEE001.pdf
   - ✅ FEE002.pdf
   - ✅ FEE003.pdf

2. **`/backend/pdfs/`** (Alternative/Secure storage)
   - ✅ FEE004.pdf
   - ✅ FEE005.pdf
   - ✅ FEE006.pdf
   - ✅ FEE007.pdf

## 🎯 What Changed in Backend

### 1. Dynamic PDF Discovery
```python
def get_pdf_path(receipt_id):
    """Automatically finds PDFs without hardcoded mappings"""
    - Checks public/pdfs first (faster for static files)
    - Falls back to backend/pdfs (secure storage)
    - Returns None if not found anywhere
```

**Before:** Hardcoded list of 8 PDF files
**After:** Any PDF file matching the receipt ID is served automatically

### 2. New API Endpoints

```
GET /api/pdf-status
├─ Shows all available PDFs
├─ Reports locations and file counts
└─ Returns: { backend_pdfs, public_pdfs, all_files, total_count }

GET /api/fee-receipts/download/<receipt_id>
├─ Downloads PDF as attachment
└─ Works with any receipt ID that has a PDF file

GET /api/fee-receipts/view/<receipt_id>
├─ Views PDF in browser (iframe compatible)
└─ Works with any receipt ID that has a PDF file
```

### 3. Better Error Handling
- Invalid receipt IDs → 400 Bad Request
- Missing PDFs → 404 Not Found with descriptive message
- Server errors → 500 with error details

## 📁 Recommended Organization

### Best Practice: Consolidate to `/public/pdfs/`

```
project/
├── backend/
│   ├── app.py
│   ├── pdfs/           (Can be empty now)
│   │   ├── OLD: FEE004.pdf
│   │   ├── OLD: FEE005.pdf
│   │   ├── OLD: FEE006.pdf
│   │   └── OLD: FEE007.pdf
│   └── requirements.txt
│
└── public/
    ├── pdfs/           ⭐ ALL PDFs HERE
    │   ├── FEE001.pdf  ✅
    │   ├── FEE002.pdf  ✅
    │   ├── FEE003.pdf  ✅
    │   ├── FEE004.pdf  (COPY HERE)
    │   ├── FEE005.pdf  (COPY HERE)
    │   ├── FEE006.pdf  (COPY HERE)
    │   └── FEE007.pdf  (COPY HERE)
    └── index.html
```

## 🚀 How to Consolidate PDFs

### Option 1: Via Windows PowerShell (Recommended)

```powershell
# Copy backend PDFs to public folder
Copy-Item "backend/pdfs/*" "public/pdfs/" -Force

# Verify all files are present
Get-ChildItem "public/pdfs/*.pdf" | ForEach-Object { Write-Host $_.Name }
```

### Option 2: Via Command Line

```bash
# Windows Command Prompt
copy backend\pdfs\*.pdf public\pdfs\

# OR Linux/Mac
cp backend/pdfs/* public/pdfs/
```

### Option 3: Manual Copy
1. Navigate to `backend/pdfs/` folder
2. Copy `FEE004.pdf`, `FEE005.pdf`, `FEE006.pdf`, `FEE007.pdf`
3. Paste into `public/pdfs/` folder

## ✅ Testing the PDF Serving

### Test Endpoint 1: Check PDF Status

```bash
# Check which PDFs are available
curl http://localhost:5000/api/pdf-status

# Response shows:
# {
#   "success": true,
#   "data": {
#     "backend_pdfs": { "count": 4, "files": [...] },
#     "public_pdfs": { "count": 3, "files": [...] },
#     "total_available_pdfs": 7,
#     "all_files": ["FEE001.pdf", ... "FEE007.pdf"]
#   }
# }
```

### Test Endpoint 2: Download PDF

```bash
# Download PDF
curl -O http://localhost:5000/api/fee-receipts/download/FEE001
# Saves as FEE001.pdf

# With receipt that doesn't have PDF (Pending)
curl http://localhost:5000/api/fee-receipts/download/FEE031
# Returns: 404 - PDF file FEE031.pdf not found in storage
```

### Test Endpoint 3: View PDF in Browser

```bash
# Open in browser
http://localhost:5000/api/fee-receipts/view/FEE001

# Frontend uses this in iframe
<iframe src="http://localhost:5000/api/fee-receipts/view/FEE001" />
```

## 📊 Fee Receipts & PDF Coverage

### Currently Available (7 PDFs)
| Receipt ID | University | PDF Available | Served From |
|-----------|-----------|--------|------------|
| FEE001 | Central | ✅ | public/pdfs |
| FEE002 | Acharya Nagarjuna | ✅ | public/pdfs |
| FEE003 | JNTUK | ✅ | public/pdfs |
| FEE004 | JNTUK | ✅ | backend/pdfs → should copy to public/pdfs |
| FEE005 | VVIT | ✅ | backend/pdfs → should copy to public/pdfs |
| FEE006 | Osmania | ✅ | backend/pdfs → should copy to public/pdfs |
| FEE007 | Sri Venkateswara | ✅ | backend/pdfs → should copy to public/pdfs |

### No PDF (Pending Receipts - By Design)
```
FEE031, FEE034, FEE035, FEE039, FEE033, FEE041, FEE048, FEE068, FEE035, FEE083
(9 pending receipts intentionally without PDFs for realistic data)
```

## 🔄 Backend Code Architecture

### PDF Serving Flow

```
Request: GET /api/fee-receipts/download/FEE001
    ↓
validate receipt_id (must start with "FEE")
    ↓
get_pdf_path("FEE001")
    ├─ Check public/pdfs/FEE001.pdf
    │  └─ ✅ Found!  Return path
    │
    └─ (If not found, check backend/pdfs/FEE001.pdf)
    
    ↓
send_file(filepath, 
    mimetype='application/pdf',
    as_attachment=True,        # Force download
    download_name='FEE001.pdf'
)
    ↓
Browser downloads file
```

### PDF View Flow (iframe compatible)

```
Request: GET /api/fee-receipts/view/FEE001
    ↓
validate receipt_id
    ↓
get_pdf_path("FEE001")
    ├─ Check public/pdfs/FEE001.pdf ✅ Found
    
    ↓
send_file(filepath,
    mimetype='application/pdf',
    as_attachment=False        # Display inline
)
    ↓
return PDF for iframe
    ↓
<iframe src=".../view/FEE001" />
    ↓
PDF displays in modal
```

## 🛠️ Advanced Configuration

### Config for Large PDF Collections

If you have more PDFs, they can be:

1. **Stored in database** (production):
   ```python
   pdf_path = db.query(PDF).filter_by(id=receipt_id).get().file_path
   ```

2. **Using CDN** (scaled):
   ```
   GET /api/fee-receipts/download/<id>
   → Redirects to: https://cdn.example.com/pdfs/<id>.pdf
   ```

3. **Using S3/Cloud Storage**:
   ```python
   from boto3 import client
   s3 = client('s3')
   s3.download_file('bucket', f'pdfs/{receipt_id}.pdf', local_path)
   ```

## 📝 Next Steps

### Immediate (Consolidate)
1. Copy FEE004-FEE007 from `backend/pdfs/` to `public/pdfs/`
2. Run: `curl http://localhost:5000/api/pdf-status` to verify
3. Test downloads in frontend (click download/view buttons)

### Short Term (Scale)
1. Generate remaining 76 PDFs (FEE008-FEE083)
2. Store all PDFs in `public/pdfs/` for consistency
3. Update frontend to handle all 83 receipts

### Long Term (Production)
1. Implement database storage for PDF metadata
2. Use cloud storage (S3, Azure Blob) for actual files
3. Add PDF generation on-the-fly from form data
4. Implement OCR for document processing

## 🔍 Troubleshooting

### "PDF not found" Error
**Check:**
1. Receipt ID exists: `GET /api/fee-receipts/FEE001`
2. PDF file exists: `curl http://localhost:5000/api/pdf-status`
3. File path is correct: Check `public/pdfs/` folder manually

### Download Not Working
**Check:**
1. Backend running on port 5000
2. CORS enabled (should be working)
3. Check browser console for error details
4. Network tab shows API response (200 vs 404)

### View/Modal Not Displaying PDF
**Check:**
1. PDF file is valid (not corrupted)
2. MIME type correct: `application/pdf`
3. iframe sandbox settings not blocking
4. Browser supports PDF rendering

## 📞 Commands Reference

```bash
# Start Backend
cd backend && python app.py

# Check PDF Status (from any terminal)
curl http://localhost:5000/api/pdf-status

# Download specific PDF
curl -O http://localhost:5000/api/fee-receipts/download/FEE001

# List files in folders
ls -la public/pdfs/
ls -la backend/pdfs/

# Copy all PDFs (PowerShell)
Copy-Item "backend/pdfs/*" "public/pdfs/" -Force

# Copy all PDFs (Bash)
cp backend/pdfs/* public/pdfs/
```

---

**Status**: Backend READY to serve PDFs ✅
**Current Location Priority**: public/pdfs → backend/pdfs
**Action Needed**: Copy backend PDFs to public/pdfs for consistency
**Result**: All 83 receipts can be served (7 with PDFs, 76 pending PDF creation)
