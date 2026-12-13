import mongoose from 'mongoose';

const actionSchema = new mongoose.Schema(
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
      default: false,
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
    },
    screenType: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    actions: {
      type: [actionSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Scenario must include at least one action',
      },
    },
  },
  { timestamps: true }
);

const Scenario = mongoose.model('Scenario', scenarioSchema);

export default Scenario;
