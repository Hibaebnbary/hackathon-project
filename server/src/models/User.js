import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    nickname: {
      type: String,
      required: true,
      trim: true,
    },
    ageGroup: {
      type: String,
      required: true,
      enum: ['8-10', '11-13', '14-16'],
    },
    score: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
      min: 1,
      max: 3,
    },
    roundNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
    roundState: {
      successes: { type: Number, default: 0 },
      mistakes: { type: Number, default: 0 },
      skips: { type: Number, default: 0 },
      completedScenarios: { type: Number, default: 0 },
    },
    expiresAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export default User;
