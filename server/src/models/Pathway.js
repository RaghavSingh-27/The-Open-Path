import mongoose from 'mongoose';
import { PATHWAY_STATUSES } from '../config/constants.js';

const pathwaySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 140,
    },
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place',
      required: true,
      index: true,
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place',
      required: true,
      index: true,
    },
    bidirectional: {
      type: Boolean,
      default: true,
    },
    lengthM: {
      type: Number,
      required: true,
      min: 1,
    },
    geometry: {
      type: {
        type: String,
        enum: ['LineString'],
        default: 'LineString',
        required: true,
      },
      coordinates: {
        type: [[Number]], // Array of [longitude, latitude]
        required: true,
        validate: {
          validator(coords) {
            return Array.isArray(coords) && coords.length >= 2;
          },
          message: 'Pathway geometry must contain at least 2 [lng, lat] points.',
        },
      },
    },
    hasStairs: { type: Boolean, default: false },
    stairCount: { type: Number, default: 0, min: 0 },
    hasRamp: { type: Boolean, default: false },
    hasLift: { type: Boolean, default: false },
    slopePercent: { type: Number, default: 0, min: -45, max: 45 },
    widthM: { type: Number, default: 1.8, min: 0.3, max: 30 },
    surface: { type: String, default: 'paved_concrete', trim: true },
    type: { type: String, default: 'walkway', trim: true },
    status: {
      type: String,
      enum: PATHWAY_STATUSES,
      default: 'open',
      index: true,
    },
    activeBlockingReports: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Report',
      },
    ],
    isDemoData: {
      type: Boolean,
      default: false,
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

pathwaySchema.index({ from: 1, to: 1 });

export const Pathway = mongoose.model('Pathway', pathwaySchema);
