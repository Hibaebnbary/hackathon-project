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
    level: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
    },
    category: {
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
  sender: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: (v) => typeof v === 'string' && v.trim().length > 0,
      message: 'sender must be a non-empty string',
    },
  },
  message: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: (v) => typeof v === 'string' && v.trim().length > 0,
      message: 'message must be a non-empty string',
    },
  },
},
    options: {
      type: [optionSchema],
      required: true,
      validate: [
        {
          validator(options) {
          if (!Array.isArray(options) || options.length !== 3) {
            return false;
          }
          const hasCorrect = options.some((opt) => opt.isCorrect === true);
          const hasWrong = options.some((opt) => opt.isCorrect === false);
          return hasCorrect && hasWrong;
        },
        message: 'Scenario must have exactly 3 options with at least one correct and one incorrect option',
        },
        {
          validator: (options) => {
        if (!Array.isArray(options)) return true;
        const ids = options.map((o) => o?.id).filter((id) => typeof id === 'string' && id.trim().length > 0);
        return new Set(ids).size === ids.length;
      },
      message: 'Scenario options must have unique ids',
        },
      ],
  },
    },
  { timestamps: true }
);

scenarioSchema.index({ ageGroup: 1, level: 1, category: 1 });

export default mongoose.model('Scenario', scenarioSchema);