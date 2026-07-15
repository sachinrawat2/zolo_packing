import { Return } from '../models/Return.js';
import { Order } from '../models/Order.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Submit a return request for an order
// @route   POST /api/returns
// @access  Private
export const createReturnRequest = async (req, res, next) => {
  try {
    const { orderId, items } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Verify order belongs to requesting user
    if (order.userId.toString() !== req.user._id.toString()) {
      return sendError(res, 'Not authorized to request return for this order', 403);
    }

    // Check if return request already exists for this order
    const returnExists = await Return.findOne({ orderId });
    if (returnExists) {
      return sendError(res, 'Return request already submitted for this order', 400);
    }

    const returnRequest = await Return.create({
      orderId,
      userId: req.user._id,
      items,
      status: 'Requested'
    });

    return sendSuccess(res, 'Return request submitted successfully', returnRequest, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update return request status (approve/reject/complete)
// @route   PUT /api/returns/:id
// @access  Private/Admin
export const updateReturnRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['Requested', 'Approved', 'Rejected', 'Completed'].includes(status)) {
      return sendError(res, 'Invalid return status value', 400);
    }

    const returnRequest = await Return.findById(req.params.id);
    if (!returnRequest) {
      return sendError(res, 'Return request not found', 404);
    }

    returnRequest.status = status;
    await returnRequest.save();

    return sendSuccess(res, `Return request status updated to ${status}`, returnRequest);
  } catch (error) {
    next(error);
  }
};
