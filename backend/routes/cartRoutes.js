import express from 'express';
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart } from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect); // All routes protected

router.route('/')
  .get(getCart)
  .post(addToCart)
  .delete(clearCart);

router.put('/update', updateCartItem);
router.post('/remove', removeFromCart);

export default router;
