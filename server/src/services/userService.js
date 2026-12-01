import { DEFAULT_ACCESSIBILITY_PROFILE } from '../config/constants.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.');
  }
  return user.toJSON();
}

export async function updateAccessibilityProfile(userId, profileUpdates) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'USER_NOT_FOUND', 'User account not found.');
  }

  const current = user.profile?.toObject ? user.profile.toObject() : user.profile || {};
  user.profile = {
    ...DEFAULT_ACCESSIBILITY_PROFILE,
    ...current,
    ...profileUpdates,
  };

  await user.save();
  return user.toJSON();
}
