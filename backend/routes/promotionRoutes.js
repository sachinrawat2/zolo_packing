import express from 'express';
import { createPromotion, validatePromotion } from '../controllers/promotionController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, admin, createPromotion);
router.get('/validate/:code', protect, validatePromotion);

export default router;
