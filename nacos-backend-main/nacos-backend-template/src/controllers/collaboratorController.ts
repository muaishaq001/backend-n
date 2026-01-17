import { Request, Response } from 'express';
import { Collaborator, ICollaborator, CollaborationType, ApplicationStatus } from '../models/Collaborator';
import { sendCollaboratorNotification } from '../services/mailer';

// Get all collaborators
export const getAllCollaborators = async (req: Request, res: Response): Promise<void> => {
  try {
    const { collaborationType, status, page = 1, limit = 10 } = req.query;
    
    const query: any = {};
    if (collaborationType && Object.values(CollaborationType).includes(collaborationType as CollaborationType)) {
      query.collaborationType = collaborationType;
    }
    if (status && Object.values(ApplicationStatus).includes(status as ApplicationStatus)) {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const [collaborators, total] = await Promise.all([
      Collaborator.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      Collaborator.countDocuments(query)
    ]);

    res.status(200).json({
      status: 'success',
      data: collaborators,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalCollaborators: total,
        hasMore: skip + collaborators.length < total
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch collaborators',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get collaborator by ID
export const getCollaboratorById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const collaborator = await Collaborator.findById(id);

    if (!collaborator) {
      res.status(404).json({
        status: 'error',
        message: 'Collaborator not found'
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: collaborator
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch collaborator',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Create new collaborator application and send team notification
 * Phase 4: Collaborator & Sponsorship Portal
 */
export const createCollaborator = async (req: Request, res: Response): Promise<void> => {
  try {
    const { companyName, contactPerson, email, collaborationType } = req.body;

    // Validate required fields
    if (!companyName || !contactPerson || !email || !collaborationType) {
      res.status(400).json({
        status: 'error',
        message: 'All fields are required: companyName, contactPerson, email, and collaborationType (category)'
      });
      return;
    }

    // Normalize inputs
    const normalizedCompanyName = companyName.trim();
    const normalizedContactPerson = contactPerson.trim();
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedCategory = collaborationType.trim();

    // Validate company name length
    if (normalizedCompanyName.length < 2) {
      res.status(400).json({
        status: 'error',
        message: 'Company name must be at least 2 characters long'
      });
      return;
    }

    if (normalizedCompanyName.length > 150) {
      res.status(400).json({
        status: 'error',
        message: 'Company name cannot exceed 150 characters'
      });
      return;
    }

    // Validate contact person name length
    if (normalizedContactPerson.length < 2) {
      res.status(400).json({
        status: 'error',
        message: 'Contact person name must be at least 2 characters long'
      });
      return;
    }

    if (normalizedContactPerson.length > 100) {
      res.status(400).json({
        status: 'error',
        message: 'Contact person name cannot exceed 100 characters'
      });
      return;
    }

    // Validate email format
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(normalizedEmail)) {
      res.status(400).json({
        status: 'error',
        message: 'Please enter a valid email address'
      });
      return;
    }

    // Validate collaboration type (category) - must be one of: Tech, Sports, Events, Competitions
    const validCategories = Object.values(CollaborationType);
    if (!validCategories.includes(normalizedCategory as CollaborationType)) {
      res.status(400).json({
        status: 'error',
        message: `Invalid collaboration category. Category must be exactly one of: ${validCategories.join(', ')}`
      });
      return;
    }

    // Check for duplicate email
    const existingCollaborator = await Collaborator.findOne({
      email: normalizedEmail
    });

    if (existingCollaborator) {
      res.status(400).json({
        status: 'error',
        message: 'An application with this email address already exists. Please use a different email or contact us if you need to update your application.'
      });
      return;
    }

    // Create and save collaborator application to MongoDB
    const collaborator = await Collaborator.create({
      companyName: normalizedCompanyName,
      contactPerson: normalizedContactPerson,
      email: normalizedEmail,
      collaborationType: normalizedCategory as CollaborationType,
      status: ApplicationStatus.PENDING
    });

    // Trigger automated email notification to NACOS admin team using Brevo service
    let emailSent = false;
    let emailError: string | undefined;

    try {
      const emailResult = await sendCollaboratorNotification({
        companyName: normalizedCompanyName,
        contactPerson: normalizedContactPerson,
        email: normalizedEmail,
        collaborationType: normalizedCategory
      });

      if (emailResult.success) {
        emailSent = true;
        console.log(`✅ Team notification email sent successfully for application from ${normalizedCompanyName}`);
      } else {
        emailError = emailResult.error || 'Unknown error';
        console.error(`❌ Failed to send team notification email: ${emailError}`);
      }
    } catch (emailErr: any) {
      emailError = emailErr.message || 'Failed to send notification email';
      console.error('❌ Error sending team notification email:', emailErr);
    }

    // Return confirmation response to the sender
    res.status(201).json({
      status: 'success',
      message: 'Your collaboration/sponsorship application has been submitted successfully! Our NACOS admin team will review your application and contact you soon.',
      data: {
        id: collaborator._id,
        companyName: collaborator.companyName,
        contactPerson: collaborator.contactPerson,
        email: collaborator.email,
        category: collaborator.collaborationType,
        status: collaborator.status,
        submittedAt: collaborator.createdAt
      },
      notification: {
        emailSent: emailSent,
        message: emailSent 
          ? 'Admin team has been notified of your application.' 
          : 'Application saved, but admin notification email failed. Our team will still review your application.'
      }
    });
  } catch (error: any) {
    console.error('Error creating collaborator application:', error);

    // Handle duplicate key errors (MongoDB unique constraint violations)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      res.status(400).json({
        status: 'error',
        message: `A collaboration application with this ${field} already exists. ${field === 'email' ? 'Email' : 'Company name'} must be unique.`
      });
      return;
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message);
      res.status(400).json({
        status: 'error',
        message: 'Validation error: ' + errors.join(', ')
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to submit collaboration application. Please try again later.',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update collaborator
export const updateCollaborator = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Validate collaboration type if being updated
    if (updates.collaborationType && !Object.values(CollaborationType).includes(updates.collaborationType)) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid collaboration type. Must be: Tech, Sports, Events, or Competitions'
      });
      return;
    }

    // Validate status if being updated
    if (updates.status && !Object.values(ApplicationStatus).includes(updates.status)) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid status. Must be: pending, approved, or rejected'
      });
      return;
    }

    const collaborator = await Collaborator.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!collaborator) {
      res.status(404).json({
        status: 'error',
        message: 'Collaborator not found'
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Collaborator updated successfully',
      data: collaborator
    });
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      res.status(400).json({
        status: 'error',
        message: `A collaborator with this ${field} already exists`
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to update collaborator',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete collaborator
export const deleteCollaborator = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const collaborator = await Collaborator.findByIdAndDelete(id);

    if (!collaborator) {
      res.status(404).json({
        status: 'error',
        message: 'Collaborator not found'
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Collaborator deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete collaborator',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
