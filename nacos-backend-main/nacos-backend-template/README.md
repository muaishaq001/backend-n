# NACOS FUDMA Hub - Backend API

A Node.js/Express/TypeScript backend for managing NACOS FUDMA student registrations and collaborator applications, featuring **Brevo email integration** with OTP verification.

## ✨ Features

- ✅ Student registration with **email OTP verification**
- ✅ Secure 6-digit OTP generation (10-minute expiry)
- ✅ Collaborator/sponsor application management
- ✅ **Automated team notifications** for new applications
- ✅ Beautiful HTML email templates
- ✅ MongoDB with Mongoose ODM
- ✅ Full TypeScript support

## 📁 Project Structure

```
nacos-backend-template/
├── src/
│   ├── config/
│   │   └── database.ts       # MongoDB connection
│   ├── controllers/
│   │   ├── authController.ts        # Registration & OTP verification
│   │   ├── studentController.ts     # Student CRUD
│   │   └── collaboratorController.ts # Collaborator CRUD + notifications
│   ├── models/
│   │   ├── Student.ts        # Student schema (with OTP fields)
│   │   └── Collaborator.ts   # Collaborator schema (with status)
│   ├── routes/
│   │   ├── authRoutes.ts     # /api/auth/*
│   │   ├── studentRoutes.ts  # /api/students/*
│   │   └── collaboratorRoutes.ts # /api/collaborators/*
│   ├── services/
│   │   └── mailer.ts         # Brevo email service
│   ├── utils/
│   │   └── otp.ts            # OTP generation & verification
│   ├── scripts/
│   │   └── testConnection.ts # Database connection test
│   └── index.ts              # App entry point
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Brevo account (for emails)

### Installation

```bash
# Navigate to backend folder
cd nacos-backend-template

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### Configure Environment Variables

Edit `.env` with your settings:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/nacos_fudma_hub

# Server
PORT=5000
NODE_ENV=development

# Brevo Email Service
BREVO_API_KEY=your_brevo_api_key_here

# Email Configuration
EMAIL_SENDER_NAME=NACOS FUDMA Hub
EMAIL_SENDER_ADDRESS=noreply@nacosfudma.org

# Team Notification Email
TEAM_NOTIFICATION_EMAIL=team@nacosfudma.org
```

### Get Brevo API Key

1. Sign up at [Brevo.com](https://www.brevo.com)
2. Go to **Settings → API Keys** ([Direct Link](https://app.brevo.com/settings/keys/api))
3. Create a new API key and add it to your `.env` file
4. **Important:** Verify your sender email domain in Brevo for production

### Running the Server

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start

# Test database connection
npm run test:db
```

## 🔗 API Endpoints

### Authentication (Registration Flow)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register student & send OTP |
| POST | `/api/auth/verify` | Verify OTP & complete registration |
| POST | `/api/auth/resend-otp` | Resend OTP to email |

### Students

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students (filter by `department`, `isVerified`) |
| GET | `/api/students/:id` | Get student by ID |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |

### Collaborators

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/collaborators` | Get all collaborators (filter by `collaborationType`, `status`) |
| GET | `/api/collaborators/:id` | Get collaborator by ID |
| POST | `/api/collaborators` | Submit application (**sends team notification**) |
| PUT | `/api/collaborators/:id` | Update collaborator (including status) |
| DELETE | `/api/collaborators/:id` | Delete collaborator |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API status check |

## 📝 Example Requests

### Register a Student (Sends OTP)

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Abubakar Muhammad",
    "registrationNumber": "FUD/CS/22/0001",
    "email": "abubakar@student.fudma.edu.ng",
    "department": "Computer Science"
  }'
```

**Response:**
```json
{
  "status": "success",
  "message": "Registration initiated. Please check your email for the verification code.",
  "data": { "email": "abubakar@student.fudma.edu.ng" }
}
```

### Verify OTP

```bash
curl -X POST http://localhost:5000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{
    "email": "abubakar@student.fudma.edu.ng",
    "otp": "123456"
  }'
```

### Resend OTP

```bash
curl -X POST http://localhost:5000/api/auth/resend-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "abubakar@student.fudma.edu.ng"
  }'
```

### Submit Collaborator Application (Sends Team Notification)

```bash
curl -X POST http://localhost:5000/api/collaborators \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "TechNigeria Ltd",
    "contactPerson": "Ibrahim Hassan",
    "email": "ibrahim@technigeria.com",
    "collaborationType": "Tech"
  }'
```

## 📊 Data Schemas

### Student

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| name | String | ✅ | 2-100 characters |
| registrationNumber | String | ✅ | Unique, uppercase |
| email | String | ✅ | Unique, lowercase |
| department | Enum | ✅ | CS, Cyber Security, SE, IT |
| isVerified | Boolean | - | Default: false |
| otp | String | - | Hidden, auto-cleared after verification |
| otpExpiry | Date | - | Hidden, 10-minute window |

### Collaborator

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| companyName | String | ✅ | 2-150 characters |
| contactPerson | String | ✅ | 2-100 characters |
| email | String | ✅ | Unique, lowercase |
| collaborationType | Enum | ✅ | Tech, Sports, Events, Competitions |
| status | Enum | - | pending (default), approved, rejected |

## 📧 Email Templates

The system sends two types of professionally-styled HTML emails:

### 1. OTP Verification Email
- Sent to students during registration
- Contains a styled 6-digit verification code
- Shows expiration time (10 minutes)
- Mobile-responsive design

### 2. Team Notification Email
- Sent to the team when a new collaborator/sponsor applies
- Contains application details (company, contact, type)
- Includes submission timestamp
- Professional notification style

## 🔒 Security Features

- 🔐 **Cryptographically secure** OTP generation using `crypto.randomBytes`
- ⏱️ **10-minute OTP expiry** prevents replay attacks
- 🛡️ **Timing-safe comparison** prevents timing attacks
- 🔒 **OTP fields hidden** from API responses by default
- ✉️ **Email domain verification** recommended for production

## 🔧 Validation Rules

- **Departments**: Must be exactly one of: `Computer Science`, `Cyber Security`, `Software Engineering`, `Information Technology`
- **Collaboration Types**: Must be exactly one of: `Tech`, `Sports`, `Events`, `Competitions`
- **Emails**: Must be valid email format, automatically converted to lowercase
- **Registration Numbers**: Automatically converted to uppercase

---

Built for NACOS FUDMA 🎓
