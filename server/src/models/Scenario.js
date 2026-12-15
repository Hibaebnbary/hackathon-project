import mongoose from 'mongoose';

export const VALID_TOPICS = [
  'phishing',
  'impersonation',
  'privacy',
  'passwords',
  'permissions',
  'scams',
  'socialEngineering',
  'cyberbullying',
  'unsafeWebsites',
  'imageSharing',
  'unsafeContent',
];

const optionSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
    feedback: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const scenarioSchema = new mongoose.Schema(
  {
    ageGroup: {
      type: String,
      required: true,
      enum: ['8-10', '11-13', '14-16'],
    },
    difficulty: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
      enum: VALID_TOPICS,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    options: {
      type: [optionSchema],
      required: true,
      validate: {
        validator(options) {
          if (!Array.isArray(options) || options.length !== 3) {
            return false;
          }
          const hasCorrect = options.some((opt) => opt.isCorrect === true);
          const hasWrong = options.some((opt) => opt.isCorrect === false);
          return hasCorrect && hasWrong;
        },
        message:
          'Scenario must have exactly 3 options with at least one correct and one incorrect option',
      },
    },
  },
  { timestamps: true }
);

scenarioSchema.index({ ageGroup: 1, difficulty: 1, topic: 1 });

export default mongoose.model('Scenario', scenarioSchema);