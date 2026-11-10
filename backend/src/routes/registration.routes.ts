import { Router } from 'express';
import {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
  getEventRegistrations,
  deleteRegistration,
} from '../controllers/registration.controller.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

// User registration routes
router.post('/', authenticate, registerForEvent);
router.get('/my', authenticate, getMyRegistrations);
router.patch('/:id/cancel', authenticate, cancelRegistration);
router.delete('/:id', authenticate, deleteRegistration);

// Organizer route to inspect attendee list
router.get('/event/:eventId', authenticate, requireRole(['ORGANIZER', 'ADMIN']), getEventRegistrations);

export default router;
