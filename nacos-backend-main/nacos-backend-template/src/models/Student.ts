import mongoose, { Document, Schema } from 'mongoose';

// Department enum - restricted to specified options
export enum Department {
  COMPUTER_SCIENCE = 'Computer Science',
  CYBER_SECURITY = 'Cyber Security',
  SOFTWARE_ENGINEERING = 'Software Engineering',
  INFORMATION_TECHNOLOGY = 'Information Technology'
}

// Student interface
export interface IStudent extends Document {
  name: string;
  registrationNumber: string;
  email: string;
  department: Department;
  isVerified: boolean;
  otp?: string;
  otpExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Student schema
const StudentSchema: Schema = new Schema<IStudent>(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: {
        values: Object.values(Department),
        message: 'Department must be one of: Computer Science, Cyber Security, Software Engineering, or Information Technology'
      }
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    otp: {
      type: String,
      select: false // Hidden from queries by default
    },
    otpExpiry: {
      type: Date,
      select: false // Hidden from queries by default
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Create indexes
StudentSchema.index({ registrationNumber: 1 });
StudentSchema.index({ email: 1 });
StudentSchema.index({ department: 1 });
StudentSchema.index({ isVerified: 1 });

export const Student = mongoose.model<IStudent>('Student', StudentSchema);
