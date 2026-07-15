import express from 'express';
import { getProfile, updateProfile, getAddresses, addAddress, updateAddress, deleteAddress } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validator.js';
import { profileUpdateSchema, addressSchema } from '../validations/schemas.js';

const router = express.Router();

router.use(protect); // All routes in this file are protected

router.route('/profile')
  .get(getProfile)
  .put(validateBody(profileUpdateSchema), updateProfile);

router.route('/addresses')
  .get(getAddresses)
  .post(validateBody(addressSchema), addAddress);

router.route('/addresses/:addressId')
  .put(validateBody(addressSchema), updateAddress)
  .delete(deleteAddress);

export default router;
