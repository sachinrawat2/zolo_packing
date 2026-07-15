import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id }).populate('lines.productId');
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, lines: [] });
    }
    return sendSuccess(res, 'Cart fetched successfully', cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res, next) => {
  try {
    const { productId, color, size, material, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = await Cart.create({ userId: req.user._id, lines: [] });
    }

    // Check if line with same options exists
    const lineIndex = cart.lines.findIndex(line => 
      line.productId.toString() === productId &&
      line.color === color &&
      line.size === size &&
      line.material === material
    );

    if (lineIndex > -1) {
      // Item already in cart, increment quantity
      cart.lines[lineIndex].quantity += Number(quantity);
    } else {
      // Add new cart line
      cart.lines.push({
        productId,
        name: product.name,
        image: product.image,
        emoji: product.emoji,
        accent: product.accent,
        price: product.price,
        color,
        size,
        material,
        quantity: Number(quantity)
      });
    }

    await cart.save();
    return sendSuccess(res, 'Item added to cart', cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
// @access  Private
export const updateCartItem = async (req, res, next) => {
  try {
    const { productId, color, size, material, quantity } = req.body;

    if (quantity <= 0) {
      return sendError(res, 'Quantity must be at least 1', 400);
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return sendError(res, 'Cart not found', 404);
    }

    const lineIndex = cart.lines.findIndex(line => 
      line.productId.toString() === productId &&
      line.color === color &&
      line.size === size &&
      line.material === material
    );

    if (lineIndex === -1) {
      return sendError(res, 'Item not found in cart', 404);
    }

    cart.lines[lineIndex].quantity = Number(quantity);
    await cart.save();

    return sendSuccess(res, 'Cart item quantity updated', cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   POST /api/cart/remove
// @access  Private
export const removeFromCart = async (req, res, next) => {
  try {
    const { productId, color, size, material } = req.body;

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return sendError(res, 'Cart not found', 404);
    }

    cart.lines = cart.lines.filter(line => !(
      line.productId.toString() === productId &&
      line.color === color &&
      line.size === size &&
      line.material === material
    ));

    await cart.save();
    return sendSuccess(res, 'Item removed from cart', cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (cart) {
      cart.lines = [];
      await cart.save();
    }
    return sendSuccess(res, 'Cart cleared successfully', cart);
  } catch (error) {
    next(error);
  }
};
