import mongoose, { Document, Schema } from 'mongoose';

// Collaboration type enum - restricted to specified options
export enum CollaborationType {
  TECH = 'Tech',
  SPORTS = 'Sports',
  EVENTS = 'Events',
  COMPETITIONS = 'Competitions'
}

// Application status enum
export enum ApplicationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

// Collaborator interface
export interface ICollaborator extends Document {
  companyName: string;
  contactPerson: string;
  email: string;
  collaborationType: CollaborationType;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

// Collaborator schema
const CollaboratorSchema: Schema = new Schema<ICollaborator>(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
      maxlength: [150, 'Company name cannot exceed 150 characters']
    },
    contactPerson: {
      type: String,
      required: [true, 'Contact person name is required'],
      trim: true,
      minlength: [2, 'Contact person name must be at least 2 characters'],
      maxlength: [100, 'Contact person name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    collaborationType: {
      type: String,
      required: [true, 'Collaboration type is required'],
      enum: {
        values: Object.values(CollaborationType),
        message: 'Collaboration type must be one of: Tech, Sports, Events, or Competitions'
      }
    },
    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.PENDING
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Create indexes
CollaboratorSchema.index({ companyName: 1 });
CollaboratorSchema.index({ email: 1 });
CollaboratorSchema.index({ collaborationType: 1 });
CollaboratorSchema.index({ status: 1 });

export const Collaborator = mongoose.model<ICollaborator>('Collaborator', CollaboratorSchema);
