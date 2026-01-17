import { Router } from 'express';
import {
  registerStudent,
  verifyStudentOTP,
  resendOTP
} from '../controllers/authController';

const router = Router();

// POST /api/auth/register - Register new student (sends OTP)
router.post('/register', registerStudent);

// POST /api/auth/verify - Verify OTP and complete registration
router.post('/verify', verifyStudentOTP);

// POST /api/auth/resend-otp - Resend OTP to student
router.post('/resend-otp', resendOTP);

export default router;
