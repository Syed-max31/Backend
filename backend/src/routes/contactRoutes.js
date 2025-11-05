import express from 'express';
import {
  submitContact,
  getAllContacts,
  getContactById,
  replyToContact,
  deleteContact
} from '../controllers/contactController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route - Submit contact form
router.post('/', submitContact);

// Admin routes - Manage contact messages
router.get('/', protect, admin, getAllContacts);
router.get('/:id', protect, admin, getContactById);
router.put('/:id/reply', protect, admin, replyToContact);
router.delete('/:id', protect, admin, deleteContact);

export default router;
