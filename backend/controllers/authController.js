import crypto from 'crypto';
import { User } from '../models/User.js';
import { Cart } from '../models/Cart.js';
import { Wishlist } from '../models/Wishlist.js';
import { generateToken } from '../utils/auth.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendError(res, 'User already exists with this email address', 400);
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user' // Default to user, admin can be passed for dev testing
    });

    // Create Cart and Wishlist for user
    await Cart.create({ userId: user._id, lines: [] });
    await Wishlist.create({ userId: user._id, products: [] });

    const token = generateToken(user._id);

    return sendSuccess(res, 'Registration successful', {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    }, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return sendError(res, 'Invalid email or password', 401);
    }

    const token = generateToken(user._id);

    return sendSuccess(res, 'Login successful', {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Public
export const logout = async (req, res, next) => {
  try {
    // Frontends usually destroy token, backend returns success
    return sendSuccess(res, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password - get link
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return sendError(res, 'User not found with that email address', 404);
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set to resetPasswordToken field
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Set expire (1 hour)
    user.resetPasswordExpire = Date.now() + 3600000;

    await user.save();

    // Simulated email logs
    const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}`;
    console.log(`[EMAIL SIMULATOR] Reset Link sent to ${user.email}:\n${resetUrl}`);

    return sendSuccess(res, 'Password reset link sent (simulated via backend logs)', { resetUrl });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password/:resetToken
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { resetToken } = req.params;
    const { password } = req.body;

    // Hash token to compare
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return sendError(res, 'Invalid or expired password reset token', 400);
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return sendSuccess(res, 'Password reset successfully');
  } catch (error) {
    next(error);
  }
};
