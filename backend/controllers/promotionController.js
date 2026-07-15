import { Promotion } from '../models/Promotion.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Create a promotion/coupon
// @route   POST /api/promotions
// @access  Private/Admin
export const createPromotion = async (req, res, next) => {
  try {
    const { code, discountType, discountAmount, description, validFrom, validUntil, usageLimit } = req.body;

    const promotionExists = await Promotion.findOne({ code });
    if (promotionExists) {
      return sendError(res, 'Promotion code already exists', 400);
    }

    const promotion = await Promotion.create({
      code,
      discountType,
      discountAmount: Number(discountAmount),
      description,
      validFrom: validFrom ? new Date(validFrom) : undefined,
      validUntil: new Date(validUntil),
      usageLimit: usageLimit ? Number(usageLimit) : undefined
    });

    return sendSuccess(res, 'Promotion created successfully', promotion, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Validate a promotion/coupon code
// @route   GET /api/promotions/validate/:code
// @access  Private
export const validatePromotion = async (req, res, next) => {
  try {
    const code = req.params.code.toUpperCase();
    const promotion = await Promotion.findOne({ code });

    if (!promotion) {
      return sendError(res, 'Invalid coupon code', 404);
    }

    const now = new Date();
    if (now < promotion.validFrom) {
      return sendError(res, 'Coupon is not active yet', 400);
    }

    if (now > promotion.validUntil) {
      return sendError(res, 'Coupon has expired', 400);
    }

    if (promotion.usageLimit && promotion.usedCount >= promotion.usageLimit) {
      return sendError(res, 'Coupon usage limit reached', 400);
    }

    return sendSuccess(res, 'Coupon applied successfully', {
      code: promotion.code,
      discountType: promotion.discountType,
      discountAmount: promotion.discountAmount,
      description: promotion.description
    });
  } catch (error) {
    next(error);
  }
};
