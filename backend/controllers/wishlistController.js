import { Wishlist } from '../models/Wishlist.js';
import { Product } from '../models/Product.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
export const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user._id }).populate('products');
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user._id, products: [] });
    }
    return sendSuccess(res, 'Wishlist fetched successfully', wishlist);
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to wishlist
// @route   POST /api/wishlist
// @access  Private
export const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    let wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user._id, products: [] });
    }

    if (wishlist.products.includes(productId)) {
      return sendError(res, 'Product already in wishlist', 400);
    }

    wishlist.products.push(productId);
    await wishlist.save();

    return sendSuccess(res, 'Product added to wishlist', wishlist);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from wishlist
// @route   POST /api/wishlist/remove
// @access  Private
export const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;

    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      return sendError(res, 'Wishlist not found', 404);
    }

    wishlist.products = wishlist.products.filter(id => id.toString() !== productId);
    await wishlist.save();

    return sendSuccess(res, 'Product removed from wishlist', wishlist);
  } catch (error) {
    next(error);
  }
};
