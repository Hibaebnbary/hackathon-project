import mongoose from 'mongoose';
import { VALID_TOPICS } from './Scenario.js';

const attemptSchema = new mongoose.Schema(
  {
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: VALID_TOPICS,
    },
    selectedOptionId: {
      type: String,
      required: true,
      trim: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
    points: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    answeredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: true }
);

attemptSchema.index({ userId: 1, category: 1, isCorrect: 1 });

export default mongoose.model('Attempt', attemptSchema);