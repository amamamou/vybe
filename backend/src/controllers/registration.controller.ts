import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { RegistrationStatus, EventStatus } from '@prisma/client';

export const registerForEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { eventId } = req.body;
    if (!eventId) {
      throw new AppError('Event ID is required', 400);
    }

    const userId = req.user.userId;

    // Use Prisma transaction to prevent race conditions and ensure consistency
    const result = await prisma.$transaction(async (tx) => {
      // 1. Fetch event with current confirmed registrations
      const event = await tx.event.findUnique({
        where: { id: eventId },
        include: {
          _count: {
            select: {
              registrations: {
                where: { status: RegistrationStatus.CONFIRMED },
              },
            },
          },
        },
      });

      if (!event) {
        throw new AppError('Event not found', 404);
      }

      if (event.status !== EventStatus.PUBLISHED) {
        throw new AppError('Cannot register for an event that is not active or published', 400);
      }

      // Check capacity
      if (event._count.registrations >= event.capacity) {
        throw new AppError('This event is already at full capacity', 409);
      }

      // Check if user has an existing registration
      const existingRegistration = await tx.registration.findUnique({
        where: {
          userId_eventId: {
            userId,
            eventId,
          },
        },
      });

      if (existingRegistration) {
        if (existingRegistration.status === RegistrationStatus.CONFIRMED) {
          throw new AppError('You are already registered for this event', 409);
        } else {
          // Reactivate previously cancelled registration
          const reactivated = await tx.registration.update({
            where: { id: existingRegistration.id },
            data: {
              status: RegistrationStatus.CONFIRMED,
              registrationDate: new Date(),
            },
            include: {
              event: true,
            },
          });
          return reactivated;
        }
      }

      // Create new registration
      const newRegistration = await tx.registration.create({
        data: {
          userId,
          eventId,
          status: RegistrationStatus.CONFIRMED,
        },
        include: {
          event: true,
        },
      });

      return newRegistration;
    });

    res.status(201).json({
      success: true,
      message: 'Successfully registered for event!',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const getMyRegistrations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const registrations = await prisma.registration.findMany({
      where: {
        userId: req.user.userId,
      },
      orderBy: { registrationDate: 'desc' },
      include: {
        event: {
          include: {
            organizer: {
              select: {
                id: true,
                fullName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (err) {
    next(err);
  }
};

export const cancelRegistration = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { id } = req.params;

    const registration = await prisma.registration.findUnique({
      where: { id },
      include: { event: true },
    });

    if (!registration) {
      throw new AppError('Registration not found', 404);
    }

    if (registration.userId !== req.user.userId && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: You can only cancel your own registrations', 403);
    }

    if (registration.status === RegistrationStatus.CANCELLED) {
      throw new AppError('This registration is already cancelled', 400);
    }

    const updated = await prisma.registration.update({
      where: { id },
      data: { status: RegistrationStatus.CANCELLED },
    });

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const getEventRegistrations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { eventId } = req.params;

    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    // RBAC: Only event owner organizer or ADMIN can view attendee details
    if (event.organizerId !== req.user.userId && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: You can only view attendees for your own events', 403);
    }

    const attendees = await prisma.registration.findMany({
      where: {
        eventId,
        status: RegistrationStatus.CONFIRMED,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { registrationDate: 'asc' },
    });

    res.status(200).json({
      success: true,
      count: attendees.length,
      data: attendees,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteRegistration = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { id } = req.params;

    const registration = await prisma.registration.findUnique({ where: { id } });
    if (!registration) {
      throw new AppError('Registration not found', 404);
    }

    if (registration.userId !== req.user.userId && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: Access denied', 403);
    }

    await prisma.registration.delete({ where: { id } });

    res.status(200).json({
      success: true,
      message: 'Registration permanently deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};
