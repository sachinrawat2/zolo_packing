import express from 'express';
import { createOrder, getOrderById, getMyOrders, cancelOrder } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validator.js';
import { createOrderSchema } from '../validations/schemas.js';

const router = express.Router();

router.use(protect); // All routes protected

router.route('/')
  .post(validateBody(createOrderSchema), createOrder);

router.get('/myorders', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);

export default router;
