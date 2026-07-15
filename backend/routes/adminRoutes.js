import express from 'express';
import {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  updateOrderPayment,
  getAllUsers,
  updateUserRole,
  getSalesAnalytics
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, admin); // All routes require admin role verification

router.get('/dashboard', getDashboardStats);
router.get('/sales-analytics', getSalesAnalytics);

router.route('/orders')
  .get(getAllOrders);

router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/payment', updateOrderPayment);

router.route('/users')
  .get(getAllUsers);

router.put('/users/:id/role', updateUserRole);

export default router;
