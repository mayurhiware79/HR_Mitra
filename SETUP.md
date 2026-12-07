# 🚀 Setup Guide for HR Mitra

Complete step-by-step guide to set up HR Mitra on your local machine.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software

- **Python 3.12 or higher**
  - Download: https://www.python.org/downloads/
  - Verify: `python --version`

- **Node.js 18 or higher**
  - Download: https://nodejs.org/
  - Verify: `node --version`

- **npm 9 or higher**
  - Comes with Node.js
  - Verify: `npm --version`

- **Git**
  - Download: https://git-scm.com/downloads
  - Verify: `git --version`

### Optional (For Production)

- **Firebase Account** (free tier available)
  - Sign up: https://firebase.google.com/

- **Cloudinary Account** (free tier available)
  - Sign up: https://cloudinary.com/

- **Groq API Key** (free tier available)
  - Sign up: https://console.groq.com/

---

## 📥 Step 1: Clone the Repository

```bash
# Clone the repository
git clone https://github.com/mayurhiware79/HR_Mitra.git

# Navigate to project directory
cd HR_Mitra
```

---

## 🐍 Step 2: Backend Setup

### Install Python Dependencies

```bash
# Install core dependencies
pip install pytest

# Install full backend dependencies
pip install -r backend/requirements.txt
```

### Generate Handbook

```bash
# Generate your company handbook
# Replace your.email@example.com with your email
python data/generate.py --me your.email@example.com
```

This creates:
- `data/handbook.md` - Your company policy handbook
- `data/sample_qa.json` - Sample Q&A pairs

### Configure Backend Environment

Create a `.env` file in the root directory:

```bash
# Copy example file
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# ── LLM Configuration (Optional for basic testing) ──────────────────
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=qwen2.5-72b-instruct
LLM_API_KEY=your_groq_api_key_here

# ── Handbook Configuration ──────────────────────────────────────────
HANDBOOK_PATH=data/handbook.md

# ── Backend Data Directory ──────────────────────────────────────────
# APP_DATA_DIR=backend/.data

# ── Firebase (Leave blank for dev mode) ─────────────────────────────
FIREBASE_PROJECT_ID=
FIREBASE_SERVICE_ACCOUNT_PATH=

# Enable dev mode (allows testing without Firebase)
DEV_MODE=true

# ── Cloudinary (Leave blank for local storage) ─────────────────────
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

**For Development/Testing:**
- Keep `DEV_MODE=true`
- Leave Firebase and Cloudinary settings blank
- LLM API is optional (system works without it)

**For Production:**
- Set up Firebase (see Production Setup below)
- Set up Cloudinary (see Production Setup below)
- Get Groq API key for LLM features

---

## ⚛️ Step 3: Frontend Setup

### Install Node Dependencies

```bash
cd frontend
npm install
```

This will install all required packages including:
- React 18.3.1
- Vite 5.3.4
- React Router 6.26.0
- Tailwind CSS 3.4.6
- PDF.js 4.10.38
- Firebase SDK 13.4.0

### Configure Frontend Environment

Create `frontend/.env`:

```bash
# Copy example file
cp .env.example .env
```

Edit `frontend/.env`:

```env
# Backend API URL
VITE_API_BASE=http://localhost:8000

# Firebase (Leave empty for dev mode)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

**For Development:**
- Use `http://localhost:8000` for API base
- Leave Firebase settings empty

**For Production:**
- Use your production API URL
- Fill in Firebase web config

---

## ✅ Step 4: Verify Installation

### Run Backend Tests

```bash
# From project root
python -m pytest backend/tests/test_backend.py -v
```

Expected output:
```
✅ 8/8 tests passing
```

### Run Core Algorithm Tests

```bash
# From project root
python -m pytest
```

Expected output:
```
✅ 76/76 tests passing
```

If all tests pass, your setup is correct! ✅

---

## 🚀 Step 5: Start the Application

### Method 1: Automated Start (Windows)

```powershell
.\start_project.ps1
```

This script:
- Checks Python and Node.js installation
- Starts backend server on port 8000
- Starts frontend server on port 5173
- Opens in separate terminal windows

### Method 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Expected Output

**Backend (Terminal 1):**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

**Frontend (Terminal 2):**
```
VITE v5.4.21  ready in 505 ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

---

## 🌐 Step 6: Access the Application

Open your browser and navigate to:

**Frontend:** http://localhost:5173

### Dev Mode Login Credentials

| Email | Password | Role |
|-------|----------|------|
| `hr@example.com` | any password | HR Admin |
| `employee@example.com` | any password | Employee |

**Note:** In dev mode, any password works. These are testing accounts.

---

## 🧪 Step 7: Test the Features

### As HR Admin

1. **Login** with `hr@example.com`
2. **View Dashboard** - See statistics and quick actions
3. **Upload Document**:
   - Go to Upload page
   - Drag and drop a PDF or DOCX file
   - Watch the processing animation
   - Review extracted text
4. **Publish Document**:
   - Go to Document Library
   - Click on uploaded document
   - Review and click "Publish"
5. **View Analytics** - Check document and Q&A statistics

### As Employee

1. **Login** with `employee@example.com`
2. **Ask Questions**:
   - Go to Policy Assistant
   - Ask: "What is the leave policy?"
   - View answer with citations
3. **Browse Documents**:
   - Go to Document Library
   - View published documents only
   - Open documents in full-screen viewer
4. **Provide Feedback**:
   - Rate answers as helpful/unhelpful
   - Add comments

---

## 🔧 Troubleshooting

### Common Issues

#### 1. Backend won't start

**Problem:** `ModuleNotFoundError`
```bash
# Solution: Reinstall dependencies
pip install -r backend/requirements.txt --upgrade
```

**Problem:** Port 8000 already in use
```bash
# Windows: Kill the process
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Or use different port
uvicorn app.main:app --reload --port 8001
```

#### 2. Frontend won't start

**Problem:** `Module not found`
```bash
# Solution: Clean install
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Problem:** Port 5173 already in use
```bash
# Vite will automatically try next available port
# Or configure in vite.config.js
```

#### 3. Tests failing

**Problem:** Handbook not generated
```bash
# Solution: Generate handbook
python data/generate.py --me your.email@example.com
```

**Problem:** Environment not configured
```bash
# Solution: Check .env file exists and has correct values
cat .env
```

#### 4. Document upload fails

**Problem:** File too large
```python
# Solution: Increase limit in backend/app/config.py
MAX_UPLOAD_BYTES = 100 * 1024 * 1024  # 100 MB
```

**Problem:** Unsupported file type
```
# Solution: Only PDF, DOCX, MD, TXT are supported
# Convert your file to one of these formats
```

---

## 🏭 Production Setup

### Firebase Setup

1. **Create Firebase Project**:
   - Go to https://console.firebase.google.com/
   - Create new project
   - Enable Authentication (Email/Password)
   - Enable Firestore Database

2. **Download Service Account**:
   - Project Settings → Service Accounts
   - Generate new private key
   - Save as `serviceAccountKey.json` in project root

3. **Get Web Config**:
   - Project Settings → General → Your apps
   - Copy config values to `frontend/.env`

4. **Update Backend .env**:
   ```env
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_SERVICE_ACCOUNT_PATH=serviceAccountKey.json
   DEV_MODE=false
   ```

### Cloudinary Setup

1. **Create Account**:
   - Go to https://cloudinary.com/
   - Sign up for free account

2. **Get Credentials**:
   - Dashboard → Account Details
   - Copy Cloud Name, API Key, API Secret

3. **Update .env**:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

### Groq API Setup

1. **Create Account**:
   - Go to https://console.groq.com/
   - Sign up for free account

2. **Get API Key**:
   - Create new API key
   - Copy the key

3. **Update .env**:
   ```env
   LLM_BASE_URL=https://api.groq.com/openai/v1
   LLM_MODEL=qwen2.5-72b-instruct
   LLM_API_KEY=your_groq_api_key
   ```

---

## 📦 Deployment Options

### Backend Deployment

**Recommended Platforms:**
- Heroku (easiest)
- Railway
- Render
- AWS EC2
- Google Cloud Run

**Steps:**
1. Set up production environment variables
2. Use `gunicorn` for production server
3. Set up HTTPS
4. Configure CORS for your frontend domain

### Frontend Deployment

**Recommended Platforms:**
- Vercel (easiest for React)
- Netlify
- AWS S3 + CloudFront
- Firebase Hosting

**Steps:**
1. Build production bundle: `npm run build`
2. Deploy `dist/` folder
3. Configure environment variables
4. Set up custom domain (optional)

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change all default credentials
- [ ] Set `DEV_MODE=false`
- [ ] Use strong Firebase security rules
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable logging and monitoring
- [ ] Review file upload limits
- [ ] Scan for security vulnerabilities
- [ ] Set up backup strategy

---

## 📚 Additional Resources

- [README.md](README.md) - Project overview
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - API reference
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guidelines
- [CHANGELOG.md](CHANGELOG.md) - Version history

---

## 💬 Getting Help

If you encounter issues:

1. Check this setup guide
2. Review troubleshooting section
3. Check existing GitHub issues
4. Create new issue with:
   - Your OS and versions
   - Error messages
   - Steps to reproduce
   - What you've tried

---

## ✅ Setup Complete!

If you've followed all steps, you should now have:

✅ Backend running on http://localhost:8000  
✅ Frontend running on http://localhost:5173  
✅ All tests passing (76/76)  
✅ Dev mode authentication working  
✅ Document upload and Q&A functional  

**You're ready to start using HR Mitra!** 🎉

---

**Last Updated:** December 8, 2026  
**Version:** 1.0.0
