import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
      required: true,
    },
    roundNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    scenarioNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

assignmentSchema.index(
  { userId: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);
assignmentSchema.index({ userId: 1, scenarioId: 1 });
assignmentSchema.index({ userId: 1, roundNumber: 1 });

assignmentSchema.index({ userId: 1, roundNumber: 1, scenarioNumber: 1 }, { unique: true });

export default mongoose.model('Assignment', assignmentSchema);