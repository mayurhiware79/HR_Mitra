# 🏢 HR Mitra

> **AI-powered HR Assistant with verified citations and intelligent policy management**

HR Mitra is an AI-powered workplace companion — a complete HR management platform featuring an intelligent policy assistant with verified citations, document management, and self-service tools for employees.

[![Python](https://img.shields.io/badge/Python-3.12+-blue.svg)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.136+-green.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB.svg)](https://reactjs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📸 Screenshots

### Landing Page
![Landing Page](frontend/public/images/homepage.png)

### HR Admin Dashboard
![HR Dashboard](frontend/public/images/hr-dashboard.png)

### Employee Dashboard
![Employee Dashboard](frontend/public/images/employee-dashboard.png)

### AI Policy Assistant
![Policy Q&A](frontend/public/images/policy-qna.png)

### Document Library
![Document Library](frontend/public/images/doc-library.png)

### Document Viewer
![PDF Viewer](frontend/public/images/pdf-viewer.png)

---

## ✨ Key Features

- 🤖 **AI Policy Assistant** - Ask questions, get verified answers with source citations
- 📚 **Document Management** - Upload, process, and manage HR documents (PDF, DOCX, Markdown)
- 🔐 **Role-Based Access** - HR Admin and Employee roles with appropriate permissions
- ☁️ **Cloud Integration** - Firebase (Auth + Database) and Cloudinary (File Storage)
- 📱 **Responsive UI** - Modern, mobile-friendly interface with React and Tailwind CSS
- 🎯 **BM25 Search Engine** - Advanced retrieval with stemming and synonym expansion
- ✅ **Production Ready** - 76/76 tests passing, comprehensive error handling

---

## 🚀 Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- Git

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/mayurhiware79/HR_Mitra.git
cd HR_Mitra
```

2. **Backend Setup**
```bash
# Install Python dependencies
pip install -r backend/requirements.txt

# Generate handbook
python data/generate.py --me your.email@example.com

# Configure environment
cp .env.example .env
# Edit .env with your settings (or leave DEV_MODE=true for testing)
```

3. **Frontend Setup**
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env (or use defaults for local dev)
```

4. **Start Servers**

**Backend** (Terminal 1):
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend** (Terminal 2):
```bash
cd frontend
npm run dev
```

5. **Access Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Dev Mode Login

| Email | Password | Role |
|-------|----------|------|
| `hr@example.com` | any password | HR Admin |
| `employee@example.com` | any password | Employee |

---

## 📁 Project Structure

```
├── assistant/          # Core answer engine (BM25 retrieval)
├── backend/            # FastAPI backend
│   ├── app/           # Application code
│   └── tests/         # Backend tests
├── frontend/          # React frontend
│   └── src/          
│       ├── components/
│       ├── pages/
│       └── api/
├── data/              # Handbook generation
└── .env.example       # Environment template
```

---

## 🧪 Testing

```bash
# Backend tests (8 tests)
python -m pytest backend/tests/test_backend.py -v

# Core algorithm tests (76 tests)
python -m pytest
```

Expected: **76/76 tests passing** ✅

---

## 🔧 Configuration

### Backend (.env)
```env
# LLM (Optional - for enhanced answers)
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=qwen2.5-72b-instruct
LLM_API_KEY=your_groq_api_key

# Firebase (Optional - leave blank for dev mode)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_SERVICE_ACCOUNT_PATH=serviceAccountKey.json
DEV_MODE=true

# Cloudinary (Optional - leave blank for local storage)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Frontend (.env)
```env
VITE_API_BASE=http://localhost:8000
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

---

## 🎯 Key Technologies

**Backend:**
- FastAPI - Modern Python web framework
- Firebase - Authentication & Firestore database
- Cloudinary - Cloud file storage
- PyMuPDF - PDF text extraction
- BM25 - Ranking algorithm

**Frontend:**
- React 18 - UI library
- Vite - Build tool
- Tailwind CSS - Styling
- React Router - Navigation
- PDF.js - Document viewer
- Firebase SDK - Authentication

---

## 📊 Features

### For HR Admins
- Upload and manage documents (PDF, DOCX, Markdown)
- Review and publish policies
- View analytics and statistics
- Manage document versions
- Access audit logs

### For Employees
- Ask policy questions with natural language
- Get answers with verified citations
- Browse published documents
- View documents with inline PDF viewer
- Provide feedback on answers

---

## 🔐 Security

- JWT authentication with Firebase
- Role-based access control (RBAC)
- Signed URLs for file access
- File type and size validation
- XSS and injection prevention
- CORS configuration
- Audit logging

---

## 🚢 Deployment

### Deploy Frontend to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/mayurhiware79/HR_Mitra)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend
cd frontend
vercel
```

### Deploy Backend

Deploy to: Heroku, Railway, Render, AWS, Google Cloud Run

```bash
# Production server
gunicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
```

---

## 🛠️ Troubleshooting

**Backend won't start:**
```bash
pip install -r backend/requirements.txt --upgrade
python data/generate.py --me your.email@example.com
```

**Frontend build errors:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Tests failing:**
- Ensure handbook is generated
- Check .env configuration
- Verify all dependencies installed

---

## 📚 Documentation

- [SETUP.md](SETUP.md) - Detailed setup guide
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - Complete API reference
- [CONTRIBUTING.md](CONTRIBUTING.md) - Contribution guidelines
- [CHANGELOG.md](CHANGELOG.md) - Version history

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

Built with FastAPI, React, Firebase, Cloudinary, and Groq LLM API.

---

## 📞 Support

For issues or questions:
- GitHub Issues: [Create an issue](https://github.com/mayurhiware79/HR_Mitra/issues)
- Email: mayurhiware79@gmail.com

---

## 🌟 Show Your Support

Give a ⭐️ if this project helped you!

---

**Built with ❤️ for modern HR teams**
