import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

const updateUserSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  role: z.enum(['USER', 'ORGANIZER', 'ADMIN']).optional(),
});

// Admin: Get all users
export const getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            events: true,
            registrations: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// Get user by ID (Self or Admin)
export const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { id } = req.params;

    if (req.user.userId !== id && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: Access denied', 403);
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            events: true,
            registrations: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

// Update user (Self or Admin)
export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { id } = req.params;

    if (req.user.userId !== id && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: You can only edit your own profile', 403);
    }

    const validatedData = updateUserSchema.parse(req.body);

    const dataToUpdate: any = {};
    if (validatedData.fullName) dataToUpdate.fullName = validatedData.fullName;
    if (validatedData.email) {
      const emailLower = validatedData.email.toLowerCase();
      // Check if email already taken
      const existing = await prisma.user.findUnique({ where: { email: emailLower } });
      if (existing && existing.id !== id) {
        throw new AppError('Email is already in use by another account', 409);
      }
      dataToUpdate.email = emailLower;
    }
    if (validatedData.password) {
      dataToUpdate.passwordHash = await bcrypt.hash(validatedData.password, 10);
    }
    // Only admin can change role
    if (validatedData.role && req.user.role === 'ADMIN') {
      dataToUpdate.role = validatedData.role;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        updatedAt: true,
      },
    });

    res.status(200).json({
      success: true,
      message: 'User profile updated successfully',
      data: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};

// Delete user (Self or Admin)
export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { id } = req.params;

    if (req.user.userId !== id && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: You can only delete your own account', 403);
    }

    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      throw new AppError('User not found', 404);
    }

    // Prisma schema has onDelete: Cascade on user foreign keys
    await prisma.user.delete({ where: { id } });

    res.status(200).json({
      success: true,
      message: 'User account deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
