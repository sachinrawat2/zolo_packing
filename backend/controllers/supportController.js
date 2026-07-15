import { Support } from '../models/Support.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Create a support ticket
// @route   POST /api/support
// @access  Private
export const createTicket = async (req, res, next) => {
  try {
    const { subject, message } = req.body;

    const ticket = await Support.create({
      userId: req.user._id,
      subject,
      message,
      status: 'Open'
    });

    return sendSuccess(res, 'Support ticket created successfully', ticket, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get tickets (all for admin, user-specific for customers)
// @route   GET /api/support
// @access  Private
export const getTickets = async (req, res, next) => {
  try {
    let tickets;
    if (req.user.role === 'admin') {
      tickets = await Support.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });
    } else {
      tickets = await Support.find({ userId: req.user._id })
        .sort({ createdAt: -1 });
    }

    return sendSuccess(res, 'Support tickets fetched successfully', tickets);
  } catch (error) {
    next(error);
  }
};

// @desc    Reply to a support ticket
// @route   POST /api/support/:id/reply
// @access  Private
export const replyToTicket = async (req, res, next) => {
  try {
    const { message } = req.body;
    const ticket = await Support.findById(req.params.id);

    if (!ticket) {
      return sendError(res, 'Ticket not found', 404);
    }

    // Verify requesting user owns ticket or is an admin
    if (req.user.role !== 'admin' && ticket.userId.toString() !== req.user._id.toString()) {
      return sendError(res, 'Not authorized to reply to this ticket', 403);
    }

    ticket.replies.push({
      senderId: req.user._id,
      message
    });
    
    // Automatically reopen ticket if customer replies
    if (req.user.role !== 'admin') {
      ticket.status = 'Open';
    }

    await ticket.save();
    return sendSuccess(res, 'Reply added successfully', ticket);
  } catch (error) {
    next(error);
  }
};
