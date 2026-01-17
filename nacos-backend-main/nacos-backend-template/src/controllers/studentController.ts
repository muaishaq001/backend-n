import { Request, Response } from 'express';
import { Student, IStudent, Department } from '../models/Student';

// Get all students
export const getAllStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const { department, page = 1, limit = 10 } = req.query;
    
    const query: any = {};
    if (department && Object.values(Department).includes(department as Department)) {
      query.department = department;
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const [students, total] = await Promise.all([
      Student.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      Student.countDocuments(query)
    ]);

    res.status(200).json({
      status: 'success',
      data: students,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalStudents: total,
        hasMore: skip + students.length < total
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch students',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Get student by ID
export const getStudentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id);

    if (!student) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      data: student
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch student',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Create new student
export const createStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, registrationNumber, email, department } = req.body;

    // Validate department
    if (!Object.values(Department).includes(department)) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid department. Must be: Computer Science, Cyber Security, Software Engineering, or Information Technology'
      });
      return;
    }

    const student = await Student.create({
      name,
      registrationNumber,
      email,
      department
    });

    res.status(201).json({
      status: 'success',
      message: 'Student created successfully',
      data: student
    });
  } catch (error: any) {
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      res.status(400).json({
        status: 'error',
        message: `A student with this ${field} already exists`
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to create student',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Update student
export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Validate department if being updated
    if (updates.department && !Object.values(Department).includes(updates.department)) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid department. Must be: Computer Science, Cyber Security, Software Engineering, or Information Technology'
      });
      return;
    }

    const student = await Student.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!student) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Student updated successfully',
      data: student
    });
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      res.status(400).json({
        status: 'error',
        message: `A student with this ${field} already exists`
      });
      return;
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to update student',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Delete student
export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
      return;
    }

    res.status(200).json({
      status: 'success',
      message: 'Student deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete student',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
