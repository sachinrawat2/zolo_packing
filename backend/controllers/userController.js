import { User } from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    return sendSuccess(res, 'User profile fetched successfully', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (req.body.name) user.name = req.body.name;
    if (req.body.email) {
      const emailExists = await User.findOne({ email: req.body.email });
      if (emailExists && emailExists._id.toString() !== user._id.toString()) {
        return sendError(res, 'Email address already in use by another account', 400);
      }
      user.email = req.body.email;
    }
    if (req.body.password) user.password = req.body.password; // Pre-save hook hashes it

    const updatedUser = await user.save();
    
    return sendSuccess(res, 'Profile updated successfully', {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user addresses
// @route   GET /api/users/addresses
// @access  Private
export const getAddresses = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    return sendSuccess(res, 'Addresses fetched successfully', user.addresses);
  } catch (error) {
    next(error);
  }
};

// @desc    Add shipping address
// @route   POST /api/users/addresses
// @access  Private
export const addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const newAddress = req.body;

    if (newAddress.isDefault) {
      // Set all other addresses default to false
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    } else if (user.addresses.length === 0) {
      // First address defaults to default
      newAddress.isDefault = true;
    }

    user.addresses.push(newAddress);
    await user.save();

    return sendSuccess(res, 'Address added successfully', user.addresses, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update shipping address
// @route   PUT /api/users/addresses/:addressId
// @access  Private
export const updateAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const { addressId } = req.params;
    const updateData = req.body;

    const address = user.addresses.id(addressId);
    if (!address) {
      return sendError(res, 'Address not found', 404);
    }

    if (updateData.isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    // Update fields
    Object.assign(address, updateData);

    await user.save();
    return sendSuccess(res, 'Address updated successfully', user.addresses);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete shipping address
// @route   DELETE /api/users/addresses/:addressId
// @access  Private
export const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const { addressId } = req.params;

    const address = user.addresses.id(addressId);
    if (!address) {
      return sendError(res, 'Address not found', 404);
    }

    const wasDefault = address.isDefault;
    // Remove subdocument
    user.addresses.pull(addressId);

    // If default was deleted, set first remaining as default
    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    return sendSuccess(res, 'Address deleted successfully', user.addresses);
  } catch (error) {
    next(error);
  }
};
