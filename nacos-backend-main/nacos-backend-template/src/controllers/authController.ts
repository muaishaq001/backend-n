import { Request, Response } from 'express';
import Student from '../models/Student';
import { generateOTP, verifyOTP } from '../utils/otp';
import { sendOTPEmail } from '../services/mailer';

/**
 * Register a new student and send OTP for verification
 * Phase 3: Enhanced with department validation
 */
export const registerStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, registrationNumber, email, department } = req.body;

    // Validate required fields
    if (!name || !registrationNumber || !email || !department) {
      res.status(400).json({
        success: false,
        message: 'All fields are required: name, registrationNumber, email, and department'
      });
      return;
    }

    // Validate department - must be one of the four Faculty departments
    const validDepartments = [
      'Computer Science',
      'Cyber Security',
      'Software Engineering',
      'Information Technology'
    ];

    if (!validDepartments.includes(department)) {
      res.status(400).json({
        success: false,
        message: `Invalid department. Department must be exactly one of: ${validDepartments.join(', ')}`
      });
      return;
    }

    // Normalize inputs
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedRegNumber = registrationNumber.toUpperCase().trim();

    // Check if student already exists (verified)
    const existingStudent = await Student.findOne({
      $or: [
        { email: normalizedEmail, isVerified: true },
        { registrationNumber: normalizedRegNumber, isVerified: true }
      ]
    });

    if (existingStudent) {
      res.status(400).json({
        success: false,
        message: 'A student with this email or registration number already exists and is verified. Registration number and email must be unique.'
      });
      return;
    }

    // Check for unverified registration
    const unverifiedStudent = await Student.findOne({
      $or: [{ email: normalizedEmail }, { registrationNumber: normalizedRegNumber }]
    });

    if (unverifiedStudent) {
      // Student exists but not verified - resend OTP
      const { otp, otpExpiry } = generateOTP(10);
      
      unverifiedStudent.otp = otp;
      unverifiedStudent.otpExpiry = otpExpiry;
      unverifiedStudent.name = name.trim();
      unverifiedStudent.department = department;
      unverifiedStudent.registrationNumber = normalizedRegNumber;
      unverifiedStudent.email = normalizedEmail;
      await unverifiedStudent.save();

      const emailResult = await sendOTPEmail({
        to: normalizedEmail,
        name: name.trim(),
        otp,
        expiryMinutes: 10
      });

      if (!emailResult.success) {
        res.status(500).json({
          success: false,
          message: 'Failed to send verification email. Please try again.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Verification email resent. Please check your inbox for the OTP code.',
        data: { email: normalizedEmail }
      });
      return;
    }

    // Generate OTP
    const { otp, otpExpiry } = generateOTP(10);

    // Create new student
    const student = new Student({
      name: name.trim(),
      registrationNumber: normalizedRegNumber,
      email: normalizedEmail,
      department,
      otp,
      otpExpiry,
      isVerified: false
    });

    await student.save();

    // Send OTP email
    const emailResult = await sendOTPEmail({
      to: normalizedEmail,
      name: name.trim(),
      otp,
      expiryMinutes: 10
    });

    if (!emailResult.success) {
      // Rollback student creation if email fails
      await Student.findByIdAndDelete(student._id);
      res.status(500).json({
        success: false,
        message: 'Failed to send verification email. Please try again.'
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: 'Registration initiated. Please check your email for the verification code.',
      data: { email: normalizedEmail }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      res.status(400).json({
        success: false,
        message: `A student with this ${field} already exists. ${field === 'registrationNumber' ? 'Registration number' : 'Email'} must be unique.`
      });
      return;
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message);
      res.status(400).json({
        success: false,
        message: 'Validation error: ' + errors.join(', ')
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: error.message || 'An error occurred during registration'
    });
  }
};

/**
 * Verify OTP and complete registration
 * Phase 3: Enhanced registration logic with comprehensive validation
 */
export const verifyStudentOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, registrationNumber, email, department, otp } = req.body;

    // Validate required fields
    if (!name || !registrationNumber || !email || !department || !otp) {
      res.status(400).json({
        success: false,
        message: 'All fields are required: name, registrationNumber, email, department, and otp'
      });
      return;
    }

    // Validate department - must be one of the four Faculty departments
    const validDepartments = [
      'Computer Science',
      'Cyber Security',
      'Software Engineering',
      'Information Technology'
    ];

    if (!validDepartments.includes(department)) {
      res.status(400).json({
        success: false,
        message: `Invalid department. Department must be one of: ${validDepartments.join(', ')}`
      });
      return;
    }

    // Check for duplicate registration number
    const existingByRegNumber = await Student.findOne({
      registrationNumber: registrationNumber.toUpperCase().trim(),
      isVerified: true
    });

    if (existingByRegNumber) {
      res.status(400).json({
        success: false,
        message: 'A student with this registration number already exists. Registration number must be unique.'
      });
      return;
    }

    // Check for duplicate email (verified)
    const existingByEmail = await Student.findOne({
      email: email.toLowerCase().trim(),
      isVerified: true
    });

    if (existingByEmail) {
      res.status(400).json({
        success: false,
        message: 'A student with this email already exists. Email must be unique.'
      });
      return;
    }

    // Find student with OTP fields (looking for unverified registration)
    const student = await Student.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { registrationNumber: registrationNumber.toUpperCase().trim() }
      ]
    }).select('+otp +otpExpiry');

    if (!student) {
      res.status(404).json({
        success: false,
        message: 'Student registration not found. Please register first to receive an OTP.'
      });
      return;
    }

    if (student.isVerified) {
      res.status(400).json({
        success: false,
        message: 'This email or registration number has already been verified. Registration is complete.'
      });
      return;
    }

    // Verify OTP - handle expired and incorrect codes
    const verification = verifyOTP(student.otp, student.otpExpiry, otp);

    if (!verification.valid) {
      // Determine specific error type for better error messages
      let errorMessage = verification.message;
      
      if (verification.message.includes('expired')) {
        res.status(400).json({
          success: false,
          message: 'OTP has expired. Please request a new OTP using the resend OTP endpoint.',
          errorType: 'EXPIRED_OTP'
        });
        return;
      } else if (verification.message.includes('Invalid OTP')) {
        res.status(400).json({
          success: false,
          message: 'Incorrect OTP code. Please check your email and try again.',
          errorType: 'INVALID_OTP'
        });
        return;
      } else if (verification.message.includes('No OTP found')) {
        res.status(400).json({
          success: false,
          message: 'No OTP found for this registration. Please request a new OTP.',
          errorType: 'NO_OTP'
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: errorMessage,
        errorType: 'OTP_ERROR'
      });
      return;
    }

    // Validate that provided data matches stored registration data
    // Allow updates to name and department in case user wants to correct them
    const emailMatch = student.email.toLowerCase().trim() === email.toLowerCase().trim();
    const regNumberMatch = student.registrationNumber.toUpperCase().trim() === registrationNumber.toUpperCase().trim();

    if (!emailMatch && !regNumberMatch) {
      res.status(400).json({
        success: false,
        message: 'The email or registration number does not match the registered information. Please use the correct credentials.'
      });
      return;
    }

    // Update student information if provided (in case of corrections)
    student.name = name.trim();
    student.department = department;
    student.registrationNumber = registrationNumber.toUpperCase().trim();
    student.email = email.toLowerCase().trim();

    // Mark as verified and clear OTP
    student.isVerified = true;
    student.otp = undefined;
    student.otpExpiry = undefined;

    // Save student record
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Registration completed successfully! Your account has been verified.',
      data: {
        id: student._id,
        name: student.name,
        email: student.email,
        registrationNumber: student.registrationNumber,
        department: student.department,
        isVerified: student.isVerified
      }
    });
  } catch (error: any) {
    console.error('Registration verification error:', error);
    
    // Handle MongoDB duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      res.status(400).json({
        success: false,
        message: `A student with this ${field} already exists in the database.`,
        errorType: 'DUPLICATE_ERROR'
      });
      return;
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message);
      res.status(400).json({
        success: false,
        message: 'Validation error: ' + errors.join(', '),
        errorType: 'VALIDATION_ERROR'
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: error.message || 'An error occurred during registration verification',
      errorType: 'SERVER_ERROR'
    });
  }
};

/**
 * Resend OTP to student
 */
export const resendOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({
        success: false,
        message: 'Email is required'
      });
      return;
    }

    const student = await Student.findOne({ email });

    if (!student) {
      res.status(404).json({
        success: false,
        message: 'Student not found. Please register first.'
      });
      return;
    }

    if (student.isVerified) {
      res.status(400).json({
        success: false,
        message: 'Email already verified.'
      });
      return;
    }

    // Generate new OTP
    const { otp, otpExpiry } = generateOTP(10);

    student.otp = otp;
    student.otpExpiry = otpExpiry;
    await student.save();

    // Send OTP email
    const emailResult = await sendOTPEmail({
      to: email,
      name: student.name,
      otp,
      expiryMinutes: 10
    });

    if (!emailResult.success) {
      res.status(500).json({
        success: false,
        message: 'Failed to send verification email. Please try again.'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'New verification code sent. Please check your inbox.'
    });
  } catch (error: any) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'An error occurred while resending OTP'
    });
  }
};
