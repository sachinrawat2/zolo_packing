import express from 'express';
import { createReturnRequest, updateReturnRequestStatus } from '../controllers/returnController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createReturnRequest);
router.put('/:id', protect, admin, updateReturnRequestStatus);

export default router;
