import mongoose from 'mongoose';
import { VOTE_TYPES } from '../config/constants.js';

const voteSchema = new mongoose.Schema(
  {
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: VOTE_TYPES,
      required: true,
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

voteSchema.index({ report: 1, user: 1 }, { unique: true });

export const Vote = mongoose.model('Vote', voteSchema);
