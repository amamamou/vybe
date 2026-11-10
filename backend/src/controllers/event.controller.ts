import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { EventStatus, Prisma } from '@prisma/client';

const eventSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(2, 'Category is required'),
  location: z.string().min(2, 'Location is required'),
  eventDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid date format (must be ISO string)',
  }),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format must be HH:MM'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Format must be HH:MM'),
  price: z.number().min(0, 'Price must be non-negative').optional().default(0),
  capacity: z.number().int().min(1, 'Capacity must be at least 1'),
  coverImage: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED']).optional().default('PUBLISHED'),
});

export const createEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const validatedData = eventSchema.parse(req.body);

    const event = await prisma.event.create({
      data: {
        organizerId: req.user.userId,
        title: validatedData.title,
        description: validatedData.description,
        category: validatedData.category,
        location: validatedData.location,
        eventDate: new Date(validatedData.eventDate),
        startTime: validatedData.startTime,
        endTime: validatedData.endTime,
        price: validatedData.price,
        capacity: validatedData.capacity,
        coverImage: validatedData.coverImage || null,
        status: validatedData.status as EventStatus,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, category, location, startDate, endDate, status } = req.query;

    const where: Prisma.EventWhereInput = {};

    // Filter by status (default to PUBLISHED for public exploration unless specified)
    if (status) {
      where.status = status as EventStatus;
    } else {
      where.status = EventStatus.PUBLISHED;
    }

    // Search keyword in title or description
    if (search && typeof search === 'string' && search.trim() !== '') {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { description: { contains: search.trim(), mode: 'insensitive' } },
        { location: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    // Category filter
    if (category && typeof category === 'string' && category.trim() !== '' && category !== 'All') {
      where.category = { equals: category.trim(), mode: 'insensitive' };
    }

    // Location filter
    if (location && typeof location === 'string' && location.trim() !== '') {
      where.location = { contains: location.trim(), mode: 'insensitive' };
    }

    // Date range filter
    if (startDate || endDate) {
      where.eventDate = {};
      if (startDate && typeof startDate === 'string') {
        where.eventDate.gte = new Date(startDate);
      }
      if (endDate && typeof endDate === 'string') {
        where.eventDate.lte = new Date(endDate);
      }
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: { eventDate: 'asc' },
      include: {
        organizer: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        _count: {
          select: {
            registrations: {
              where: { status: 'CONFIRMED' },
            },
          },
        },
      },
    });

    // Compute remaining capacity for each event
    const transformedEvents = events.map((event) => {
      const confirmedCount = event._count.registrations;
      return {
        ...event,
        registeredCount: confirmedCount,
        availableSeats: Math.max(0, event.capacity - confirmedCount),
        isFull: confirmedCount >= event.capacity,
      };
    });

    res.status(200).json({
      success: true,
      count: transformedEvents.length,
      data: transformedEvents,
    });
  } catch (err) {
    next(err);
  }
};

export const getEventById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        organizer: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        _count: {
          select: {
            registrations: {
              where: { status: 'CONFIRMED' },
            },
          },
        },
      },
    });

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    // Check if the current user is registered
    let isUserRegistered = false;
    if (req.user) {
      const registration = await prisma.registration.findUnique({
        where: {
          userId_eventId: {
            userId: req.user.userId,
            eventId: id,
          },
        },
      });
      if (registration && registration.status === 'CONFIRMED') {
        isUserRegistered = true;
      }
    }

    const confirmedCount = event._count.registrations;

    res.status(200).json({
      success: true,
      data: {
        ...event,
        registeredCount: confirmedCount,
        availableSeats: Math.max(0, event.capacity - confirmedCount),
        isFull: confirmedCount >= event.capacity,
        isUserRegistered,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const updateEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { id } = req.params;
    const existingEvent = await prisma.event.findUnique({ where: { id } });

    if (!existingEvent) {
      throw new AppError('Event not found', 404);
    }

    // RBAC: Only event owner organizer or ADMIN can update
    if (existingEvent.organizerId !== req.user.userId && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: You can only edit your own events', 403);
    }

    const updateSchema = eventSchema.partial();
    const validatedData = updateSchema.parse(req.body);

    const updatePayload: Prisma.EventUpdateInput = {};
    if (validatedData.title !== undefined) updatePayload.title = validatedData.title;
    if (validatedData.description !== undefined) updatePayload.description = validatedData.description;
    if (validatedData.category !== undefined) updatePayload.category = validatedData.category;
    if (validatedData.location !== undefined) updatePayload.location = validatedData.location;
    if (validatedData.eventDate !== undefined) updatePayload.eventDate = new Date(validatedData.eventDate);
    if (validatedData.startTime !== undefined) updatePayload.startTime = validatedData.startTime;
    if (validatedData.endTime !== undefined) updatePayload.endTime = validatedData.endTime;
    if (validatedData.price !== undefined) updatePayload.price = validatedData.price;
    if (validatedData.capacity !== undefined) updatePayload.capacity = validatedData.capacity;
    if (validatedData.coverImage !== undefined) updatePayload.coverImage = validatedData.coverImage || null;
    if (validatedData.status !== undefined) updatePayload.status = validatedData.status as EventStatus;

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: updatePayload,
    });

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: updatedEvent,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteEvent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const { id } = req.params;
    const existingEvent = await prisma.event.findUnique({ where: { id } });

    if (!existingEvent) {
      throw new AppError('Event not found', 404);
    }

    // RBAC: Only event owner organizer or ADMIN can delete
    if (existingEvent.organizerId !== req.user.userId && req.user.role !== 'ADMIN') {
      throw new AppError('Forbidden: You can only delete your own events', 403);
    }

    await prisma.event.delete({ where: { id } });

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

export const getOrganizerEvents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const events = await prisma.event.findMany({
      where: { organizerId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            registrations: {
              where: { status: 'CONFIRMED' },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events.map((event) => ({
        ...event,
        registeredCount: event._count.registrations,
        availableSeats: Math.max(0, event.capacity - event._count.registrations),
      })),
    });
  } catch (err) {
    next(err);
  }
};
