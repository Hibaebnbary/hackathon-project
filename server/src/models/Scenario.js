import mongoose from 'mongoose';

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
      },
      message: {
        type: String,
        required: true,
        trim: true,
      },
    },
    options: {
      type: [optionSchema],
      required: true,
      validate: {
        validator(arr) {
          if (!Array.isArray(arr) || arr.length !== 3) {
            return false;
          }
          const hasCorrect = arr.some((opt) => opt.isCorrect === true);
          const hasWrong = arr.some((opt) => opt.isCorrect === false);
          return hasCorrect && hasWrong;
        },
        message:
          'A scenario must have exactly 3 options with at least one correct and one wrong option.',
      },
    },
  },
  { timestamps: true }
);

scenarioSchema.index({ ageGroup: 1, level: 1, category: 1 });

export default mongoose.model('Scenario', scenarioSchema);