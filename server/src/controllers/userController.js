import * as userService from '../services/userService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMe = asyncHandler(async (req, res) => {
  const user = await userService.getCurrentUser(req.user._id);
  res.status(200).json({
    success: true,
    data: user,
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const updatedUser = await userService.updateAccessibilityProfile(req.user._id, req.body);
  res.status(200).json({
    success: true,
    data: updatedUser,
  });
});
