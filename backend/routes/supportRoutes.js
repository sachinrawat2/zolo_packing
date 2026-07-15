import express from 'express';
import { createTicket, getTickets, replyToTicket } from '../controllers/supportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // All routes protected

router.route('/')
  .post(createTicket)
  .get(getTickets);

router.post('/:id/reply', replyToTicket);

export default router;
