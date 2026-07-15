import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Cart } from '../models/Cart.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, totalAmount } = req.body;

    if (!items || items.length === 0) {
      return sendError(res, 'No order items provided', 400);
    }

    // 1. Verify stock availability first
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return sendError(res, `Product "${item.name}" not found`, 404);
      }
      if (product.stockCount < item.quantity) {
        return sendError(res, `Insufficient stock for product "${product.name}". Available: ${product.stockCount}`, 400);
      }
    }

    // 2. Deduct stock counts
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stockCount: -item.quantity }
      });
    }

    // 3. Create the order
    const order = await Order.create({
      userId: req.user._id,
      items,
      shippingAddress,
      totalAmount,
      paymentStatus: 'Pending', // Gateway integration point
      orderStatus: 'Pending'
    });

    // 4. Clear user's cart
    const cart = await Cart.findOne({ userId: req.user._id });
    if (cart) {
      cart.lines = [];
      await cart.save();
    }

    return sendSuccess(res, 'Order placed successfully', order, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email');

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Check if order belongs to user or user is admin
    if (order.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 'Not authorized to view this order', 403);
    }

    return sendSuccess(res, 'Order details fetched successfully', order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 'User orders fetched successfully', orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Check ownership
    if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 'Not authorized to cancel this order', 403);
    }

    // Orders can only be cancelled if Pending or Confirmed
    const allowedStatuses = ['Pending', 'Confirmed'];
    if (!allowedStatuses.includes(order.orderStatus)) {
      return sendError(res, `Cannot cancel order at "${order.orderStatus}" stage`, 400);
    }

    // Restore stock counts
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stockCount: item.quantity }
      });
    }

    order.orderStatus = 'Cancelled';
    order.trackingHistory.push({
      status: 'Cancelled',
      timestamp: new Date(),
      comment: `Order cancelled by ${req.user.role === 'admin' ? 'Admin' : 'Customer'}.`
    });

    await order.save();

    return sendSuccess(res, 'Order cancelled successfully', order);
  } catch (error) {
    next(error);
  }
};
