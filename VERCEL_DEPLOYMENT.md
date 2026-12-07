# 🚀 Vercel Deployment Guide

Complete guide to deploy HR Mitra frontend to Vercel.

---

## 📋 Prerequisites

Before deploying to Vercel, ensure you have:

1. ✅ GitHub repository with your code
2. ✅ Vercel account (sign up at https://vercel.com)
3. ✅ Backend deployed and running (or use dev mode)
4. ✅ Environment variables ready

---

## 🎯 Deployment Methods

### Method 1: Deploy via Vercel Dashboard (Recommended)

1. **Go to Vercel Dashboard**
   - Visit: https://vercel.com/dashboard
   - Click "Add New" → "Project"

2. **Import Git Repository**
   - Connect your GitHub account
   - Select repository: `mayurhiware79/HR_Mitra`
   - Click "Import"

3. **Configure Project**
   ```
   Framework Preset: Vite
   Root Directory: frontend
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

4. **Add Environment Variables**
   - Click "Environment Variables"
   - Add these variables:
   
   ```
   VITE_API_BASE=https://your-backend-url.com
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes for build
   - Your site will be live at: `https://your-project.vercel.app`

---

### Method 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Navigate to Frontend**
   ```bash
   cd frontend
   ```

4. **Deploy**
   ```bash
   # First deployment
   vercel
   
   # Follow prompts:
   # Set up and deploy? Yes
   # Which scope? Your account
   # Link to existing project? No
   # Project name? hr-mitra
   # Directory? ./
   # Want to override settings? No
   ```

5. **Set Environment Variables**
   ```bash
   vercel env add VITE_API_BASE
   vercel env add VITE_FIREBASE_API_KEY
   vercel env add VITE_FIREBASE_AUTH_DOMAIN
   vercel env add VITE_FIREBASE_PROJECT_ID
   vercel env add VITE_FIREBASE_APP_ID
   ```

6. **Deploy to Production**
   ```bash
   vercel --prod
   ```

---

### Method 3: One-Click Deploy

Click this button to deploy:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/mayurhiware79/HR_Mitra&project-name=hr-mitra&repository-name=HR_Mitra&root-directory=frontend)

---

## 🔧 Configuration

### Update Frontend .env for Production

Create `frontend/.env.production`:

```env
VITE_API_BASE=https://your-backend-url.com
VITE_FIREBASE_API_KEY=your_actual_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your_app_id
```

### Update vercel.json

Edit `frontend/vercel.json` and update the backend URL:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://your-actual-backend-url.com/api/:path*"
    }
  ]
}
```

---

## 🔄 Backend Deployment Options

Your frontend needs a backend. Choose one:

### Option 1: Deploy Backend to Railway (Recommended)

1. **Sign up**: https://railway.app
2. **New Project** → "Deploy from GitHub repo"
3. **Select**: `mayurhiware79/HR_Mitra`
4. **Root Directory**: `/backend`
5. **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. **Add Environment Variables**:
   ```
   PYTHON_VERSION=3.12
   DEV_MODE=false
   FIREBASE_PROJECT_ID=your-project-id
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   LLM_API_KEY=your-groq-key
   ```
7. **Deploy** - Get URL like: `https://hr-mitra-backend.railway.app`

### Option 2: Deploy Backend to Render

1. **Sign up**: https://render.com
2. **New** → "Web Service"
3. **Connect**: GitHub repository
4. **Configure**:
   ```
   Name: hr-mitra-backend
   Environment: Python 3
   Build Command: pip install -r backend/requirements.txt
   Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. **Add Environment Variables** (same as Railway)
6. **Deploy**

### Option 3: Deploy Backend to Heroku

```bash
# Install Heroku CLI
# Create Procfile in backend/
echo "web: uvicorn app.main:app --host 0.0.0.0 --port $PORT" > backend/Procfile

# Deploy
heroku login
heroku create hr-mitra-backend
git subtree push --prefix backend heroku main
```

---

## 🌐 Custom Domain (Optional)

### Add Custom Domain to Vercel

1. **Go to**: Project Settings → Domains
2. **Add Domain**: yourdomain.com
3. **Configure DNS**:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```
4. **Wait for DNS**: Usually 24-48 hours

---

## ✅ Post-Deployment Checklist

After deployment, verify:

- [ ] Frontend loads at Vercel URL
- [ ] Can navigate between pages
- [ ] API calls work (check browser console)
- [ ] Login works (if using Firebase auth)
- [ ] Document upload works
- [ ] Q&A works
- [ ] No console errors
- [ ] Mobile responsive
- [ ] All images load

---

## 🐛 Troubleshooting

### Build Fails

**Error**: `Cannot find module`
```bash
# Solution: Check package.json
cd frontend
npm install
```

**Error**: `Environment variable missing`
```bash
# Solution: Add all VITE_ variables in Vercel dashboard
```

### API Calls Fail (CORS Error)

**Problem**: Backend not configured for Vercel domain

**Solution**: Update backend CORS in `backend/app/main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://your-vercel-app.vercel.app",
        "https://yourdomain.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Images Not Loading

**Problem**: Wrong path in production

**Solution**: Images in `frontend/public/` are automatically served.
Use absolute paths: `/images/logo.png`

### Environment Variables Not Working

**Problem**: Variables not prefixed with `VITE_`

**Solution**: All frontend env vars must start with `VITE_`:
```env
VITE_API_BASE=...  ✅
API_BASE=...       ❌
```

---

## 🔄 Continuous Deployment

Vercel automatically deploys when you push to GitHub:

```bash
# Make changes locally
git add .
git commit -m "feat: new feature"
git push origin main

# Vercel automatically:
# 1. Detects push
# 2. Builds project
# 3. Deploys to production
# 4. Updates live site
```

### Preview Deployments

Every pull request gets a preview URL:
- Create PR on GitHub
- Vercel builds and deploys
- Get unique URL for testing
- Merge when ready

---

## 📊 Monitoring

### View Deployment Logs

1. Go to Vercel Dashboard
2. Click your project
3. Click "Deployments"
4. Click any deployment
5. View build logs

### Analytics

Vercel provides:
- Page views
- Visitor counts
- Performance metrics
- Error tracking

Enable in: Project Settings → Analytics

---

## 🚀 Performance Optimization

### Enable Compression

Vercel automatically compresses assets, but verify:
- Gzip enabled ✅
- Brotli compression ✅

### Image Optimization

Use Vercel Image Optimization:
```jsx
import Image from 'next/image' // If using Next.js
// Or keep using regular <img> tags (also optimized)
```

### Caching

Vercel automatically caches:
- Static assets (images, CSS, JS)
- API responses (if configured)

---

## 🎯 Final Steps

1. **Update README**
   ```markdown
   ## Live Demo
   🌐 **Frontend**: https://your-app.vercel.app
   🔗 **Backend**: https://your-backend.railway.app
   ```

2. **Share Your Project**
   - Add live demo link to GitHub
   - Share on LinkedIn, Twitter
   - Add to portfolio

3. **Monitor**
   - Check Vercel analytics
   - Monitor error logs
   - Track performance

---

## 📞 Support

**Vercel Documentation**: https://vercel.com/docs
**Vercel Support**: https://vercel.com/support

---

## ✅ Success!

Your HR Mitra is now live on Vercel! 🎉

**Next Steps:**
1. Test all features
2. Share with users
3. Monitor performance
4. Iterate and improve

---

**Deployed on**: Vercel
**Build Time**: ~2-3 minutes
**Auto-Deploy**: Enabled
**HTTPS**: Automatic
