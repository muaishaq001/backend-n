import crypto from 'crypto';

export interface OTPData {
  otp: string;
  otpExpiry: Date;
}

/**
 * Generate a secure 6-digit numeric OTP
 * @param expiryMinutes - Number of minutes until OTP expires (default: 10)
 * @returns OTP string and expiry date
 */
export const generateOTP = (expiryMinutes: number = 10): OTPData => {
  // Generate cryptographically secure random bytes
  const randomBytes = crypto.randomBytes(4);
  
  // Convert to a number and get last 6 digits
  const randomNumber = randomBytes.readUInt32BE(0);
  const otp = String(randomNumber % 1000000).padStart(6, '0');
  
  // Calculate expiry time
  const otpExpiry = new Date();
  otpExpiry.setMinutes(otpExpiry.getMinutes() + expiryMinutes);
  
  return { otp, otpExpiry };
};

/**
 * Verify if an OTP is valid and not expired
 * @param storedOTP - The OTP stored in the database
 * @param storedExpiry - The expiry date stored in the database
 * @param submittedOTP - The OTP submitted by the user
 * @returns true if OTP is valid and not expired
 */
export const verifyOTP = (
  storedOTP: string | undefined,
  storedExpiry: Date | undefined,
  submittedOTP: string
): { valid: boolean; message: string } => {
  if (!storedOTP || !storedExpiry) {
    return { valid: false, message: 'No OTP found. Please request a new one.' };
  }
  
  // Check if OTP has expired
  if (new Date() > new Date(storedExpiry)) {
    return { valid: false, message: 'OTP has expired. Please request a new one.' };
  }
  
  // Use timing-safe comparison to prevent timing attacks
  const submittedBuffer = Buffer.from(submittedOTP.padStart(6, '0'));
  const storedBuffer = Buffer.from(storedOTP);
  
  if (submittedBuffer.length !== storedBuffer.length) {
    return { valid: false, message: 'Invalid OTP format.' };
  }
  
  const isValid = crypto.timingSafeEqual(submittedBuffer, storedBuffer);
  
  if (!isValid) {
    return { valid: false, message: 'Invalid OTP. Please try again.' };
  }
  
  return { valid: true, message: 'OTP verified successfully.' };
};
