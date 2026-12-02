import mongoose from 'mongoose';
import { PLACE_TYPES } from '../config/constants.js';

const placeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 20,
    },
    type: {
      type: String,
      enum: PLACE_TYPES,
      default: 'building',
    },
    isDemoCoordinate: {
      type: Boolean,
      default: false,
    },
    isVerifiedSurvey: {
      type: Boolean,
      default: false,
    },
    isSearchable: {
      type: Boolean,
      default: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        validate: {
          validator(coords) {
            return (
              Array.isArray(coords) &&
              coords.length === 2 &&
              coords[0] >= -180 &&
              coords[0] <= 180 &&
              coords[1] >= -90 &&
              coords[1] <= 90
            );
          },
          message: 'Location coordinates must be valid [longitude, latitude].',
        },
      },
    },
    accessibility: {
      stepFreeEntrance: { type: Boolean, default: true },
      hasLift: { type: Boolean, default: false },
      accessibleToilet: { type: Boolean, default: false },
      doorWidthCm: { type: Number, default: null, min: 40, max: 500 },
      notes: { type: String, default: '', maxlength: 300 },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

placeSchema.index({ location: '2dsphere' });
placeSchema.index({ isSearchable: 1, type: 1 });

export const Place = mongoose.model('Place', placeSchema);
