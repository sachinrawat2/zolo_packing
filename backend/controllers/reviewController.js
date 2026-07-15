import { Review } from '../models/Review.js';
import { Product } from '../models/Product.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Submit a review for a product
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    // Check if user already reviewed this product
    const alreadyReviewed = await Review.findOne({ productId, userId: req.user._id });
    if (alreadyReviewed) {
      return sendError(res, 'Product already reviewed by you', 400);
    }

    const review = await Review.create({
      productId,
      userId: req.user._id,
      rating: Number(rating),
      comment
    });

    // Update product rating and review count
    const reviews = await Review.find({ productId });
    product.reviews = reviews.length;
    product.rating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
    await product.save();

    return sendSuccess(res, 'Review submitted successfully', review, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 'Reviews fetched successfully', reviews);
  } catch (error) {
    next(error);
  }
};
