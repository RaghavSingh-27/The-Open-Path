import mongoose from 'mongoose';
import { DEFAULT_ACCESSIBILITY_PROFILE, USER_ROLES } from '../config/constants.js';

const accessibilityProfileSchema = new mongoose.Schema(
  {
    wheelchair: { type: Boolean, default: DEFAULT_ACCESSIBILITY_PROFILE.wheelchair },
    avoidStairs: { type: Boolean, default: DEFAULT_ACCESSIBILITY_PROFILE.avoidStairs },
    requireRamps: { type: Boolean, default: DEFAULT_ACCESSIBILITY_PROFILE.requireRamps },
    avoidSteep: { type: Boolean, default: DEFAULT_ACCESSIBILITY_PROFILE.avoidSteep },
    maxSlopePercent: {
      type: Number,
      default: DEFAULT_ACCESSIBILITY_PROFILE.maxSlopePercent,
      min: 1,
      max: 15,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: 'user',
    },
    profile: {
      type: accessibilityProfileSchema,
      default: () => ({ ...DEFAULT_ACCESSIBILITY_PROFILE }),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
