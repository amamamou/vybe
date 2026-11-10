import { Router } from 'express';
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getOrganizerEvents,
} from '../controllers/event.controller.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// Protected routes (Organizers and Admins)
router.get('/organizer/events', authenticate, requireRole(['ORGANIZER', 'ADMIN']), getOrganizerEvents);
router.post('/', authenticate, requireRole(['ORGANIZER', 'ADMIN']), createEvent);
router.put('/:id', authenticate, requireRole(['ORGANIZER', 'ADMIN']), updateEvent);
router.delete('/:id', authenticate, requireRole(['ORGANIZER', 'ADMIN']), deleteEvent);

// Public routes
router.get('/', getAllEvents);
router.get('/:id', optionalAuthenticate, getEventById);

export default router;
