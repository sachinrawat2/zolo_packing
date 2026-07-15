import express from 'express';
import {
  getAllProducts,
  getProductBySlug,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllCategories,
  createCategory
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { validateBody } from '../middleware/validator.js';
import { productSchema } from '../validations/schemas.js';

const router = express.Router();

router.get('/categories', getAllCategories);
router.post('/categories', protect, admin, createCategory);

router.route('/')
  .get(getAllProducts)
  .post(protect, admin, upload.single('image'), validateBody(productSchema), createProduct);

router.get('/slug/:slug', getProductBySlug);

router.route('/:id')
  .get(getProductById)
  .put(protect, admin, upload.single('image'), updateProduct)
  .delete(protect, admin, deleteProduct);

export default router;
