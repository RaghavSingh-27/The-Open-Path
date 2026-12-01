import mongoose from 'mongoose';
import { REPORT_CATEGORIES, REPORT_STATUSES } from '../config/constants.js';

const timelineEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true },
    actor: { type: String, default: 'System', trim: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    pathwayId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pathway',
      default: null,
      index: true,
    },
    pathwayName: {
      type: String,
      default: null,
      trim: true,
    },
    placeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place',
      default: null,
    },
    placeName: {
      type: String,
      default: null,
      trim: true,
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
          message: 'Report location must be valid [longitude, latitude].',
        },
      },
    },
    category: {
      type: String,
      enum: REPORT_CATEGORIES,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    photoPath: {
      type: String,
      default: null,
    },
    photoUrl: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'pending',
      index: true,
    },
    confirmCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    disputeCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    adminNote: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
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

reportSchema.index({ location: '2dsphere' });
reportSchema.index({ status: 1, createdAt: -1 });

export const Report = mongoose.model('Report', reportSchema);
