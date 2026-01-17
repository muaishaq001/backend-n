# 🚀 NACOS FUDMA Hub - Setup & Deployment Guide

## ✅ Current Status

**Application Status:** ✅ **Core Features Complete**
- ✅ Phase 3: Enhanced Registration Logic (Backend)
- ✅ Phase 4: Collaborator & Sponsorship Portal (Backend)
- ✅ Phase 5: Frontend Integration & UI Forms

**Your application is functionally complete, but requires configuration before running.**

---

## 📋 Pre-Launch Checklist

### 1. Backend Setup (Required)

#### A. Create `.env` File
Navigate to `nacos-backend-main/nacos-backend-template/` and create a `.env` file:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/nacos_fudma_hub
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nacos_fudma_hub?retryWrites=true&w=majority

# Server Configuration
PORT=5000
NODE_ENV=development

# Brevo Email Service (REQUIRED for OTP emails)
BREVO_API_KEY=your_brevo_api_key_here

# Email Configuration
EMAIL_SENDER_NAME=NACOS FUDMA Hub
EMAIL_SENDER_ADDRESS=noreply@nacosfudma.org

# Team Notification Email (for collaborator applications)
TEAM_NOTIFICATION_EMAIL=team@nacosfudma.org
```

#### B. Get Brevo API Key
1. Sign up at [Brevo.com](https://www.brevo.com) (free tier available)
2. Go to **Settings → API Keys** ([Direct Link](https://app.brevo.com/settings/keys/api))
3. Create a new API key
4. Add it to your `.env` file
5. **Important:** Verify your sender email domain in Brevo for production

#### C. Install Backend Dependencies
```bash
cd nacos-backend-main/nacos-backend-template
npm install
```

#### D. Setup MongoDB
**Option 1: Local MongoDB**
- Install MongoDB locally
- Ensure MongoDB service is running
- Update `MONGODB_URI` in `.env` if needed

**Option 2: MongoDB Atlas (Cloud)**
- Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a cluster (free tier available)
- Get connection string
- Update `MONGODB_URI` in `.env`

#### E. Test Backend
```bash
# Test database connection
npm run test:db

# Start development server
npm run dev
```

Backend should be running on `http://localhost:5000`

---

### 2. Frontend Setup (Required)

#### A. Install Frontend Dependencies
```bash
cd nacos-fudma-hub-main-main
npm install
```

#### B. Configure API Base URL (Optional)
Create `.env` file in `nacos-fudma-hub-main-main/`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**Note:** Default is `http://localhost:5000/api` if not set.

#### C. Start Frontend
```bash
npm run dev
```

Frontend should be running on `http://localhost:5173` (or another port)

---

### 3. Testing the Application

#### Test Student Registration Flow:
1. Navigate to `/register`
2. Fill in student details:
   - Full Name
   - Registration Number
   - Email
   - Department (select from dropdown)
3. Submit form → Check email for OTP
4. Enter 6-digit OTP
5. Verify registration completes

#### Test Collaborator Form:
1. Navigate to `/contact`
2. Click "Collaborate/Sponsor" tab
3. Fill in:
   - Company Name
   - Contact Person
   - Email
   - Collaboration Type
4. Submit → Check admin email notification

#### Test API Endpoints:
- Health Check: `GET http://localhost:5000/api/health`
- All Students: `GET http://localhost:5000/api/students`
- All Collaborators: `GET http://localhost:5000/api/collaborators`

---

## 🔧 Production Deployment Checklist

### Backend Deployment

1. **Build for Production**
   ```bash
   cd nacos-backend-main/nacos-backend-template
   npm run build
   ```

2. **Environment Variables**
   - Set all environment variables on your hosting platform
   - Use production MongoDB URI
   - Use production Brevo API key
   - Update `NODE_ENV=production`

3. **Hosting Options:**
   - **Railway**: Easy deployment, auto-detects Node.js
   - **Render**: Free tier available, PostgreSQL + MongoDB
   - **Heroku**: Classic PaaS option
   - **DigitalOcean App Platform**: Simple deployment
   - **VPS** (DigitalOcean, AWS EC2): Full control

4. **Start Production Server**
   ```bash
   npm start
   ```

### Frontend Deployment

1. **Build for Production**
   ```bash
   cd nacos-fudma-hub-main-main
   npm run build
   ```

2. **Update API Base URL**
   - Update `VITE_API_BASE_URL` to your production backend URL
   - Rebuild: `npm run build`

3. **Hosting Options:**
   - **Vercel**: Excellent for React apps, free tier
   - **Netlify**: Easy deployment, free tier
   - **GitHub Pages**: Free static hosting
   - **Cloudflare Pages**: Fast CDN, free tier
   - **Your own server**: Serve `dist` folder

4. **CORS Configuration**
   - Ensure backend allows your frontend domain
   - Update CORS settings in `src/index.ts` if needed

---

## 🛠️ Troubleshooting

### Backend Issues

**Issue:** MongoDB connection fails
- **Solution:** Check `MONGODB_URI` is correct and MongoDB is running

**Issue:** OTP emails not sending
- **Solution:** Verify `BREVO_API_KEY` is correct and sender email is verified in Brevo

**Issue:** CORS errors
- **Solution:** Check CORS configuration allows your frontend domain

### Frontend Issues

**Issue:** API calls failing
- **Solution:** Check `VITE_API_BASE_URL` matches your backend URL
- **Solution:** Ensure backend is running and accessible

**Issue:** Forms not submitting
- **Solution:** Check browser console for errors
- **Solution:** Verify backend is running and endpoints are correct

---

## 📝 Important Notes

### Security Considerations:
- ✅ Environment variables are used (not hardcoded secrets)
- ✅ Input validation on both frontend and backend
- ✅ CORS enabled
- ⚠️ **TODO:** Add rate limiting for API endpoints
- ⚠️ **TODO:** Add authentication middleware for admin routes
- ⚠️ **TODO:** Implement HTTPS in production

### Features Complete:
- ✅ Student registration with OTP
- ✅ Email verification
- ✅ Collaborator application submission
- ✅ Admin email notifications
- ✅ Form validation
- ✅ Error handling
- ✅ Toast notifications

### Optional Enhancements (Future):
- [ ] Admin dashboard to view/manage students and collaborators
- [ ] User authentication for admin access
- [ ] Rate limiting on API endpoints
- [ ] Email templates customization
- [ ] Student profile management
- [ ] Email notifications to collaborators when status changes
- [ ] Export functionality (CSV/PDF)
- [ ] Search and filter functionality

---

## 🎯 Next Steps

1. **Complete Backend Setup** (5 minutes)
   - Create `.env` file
   - Get Brevo API key
   - Install dependencies
   - Start backend server

2. **Complete Frontend Setup** (2 minutes)
   - Install dependencies
   - Start frontend dev server

3. **Test Application** (10 minutes)
   - Test student registration
   - Test collaborator form
   - Verify email delivery

4. **Deploy to Production** (30-60 minutes)
   - Choose hosting platform
   - Deploy backend
   - Deploy frontend
   - Configure environment variables
   - Test in production

---

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Check backend and frontend console logs for errors
4. Ensure MongoDB and Brevo are properly configured

---

**Your application is ready to go once you complete the setup steps above!** 🎉
