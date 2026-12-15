import mongoose from 'mongoose';
import Attempt from '../models/Attempt.js';
import Assignment from '../models/Assignment.js';
import User from '../models/User.js';

export async function submitAttemptAndUpdateProgress({
  assignmentId,
  userId,
  category,
  selectedOptionId,
  isCorrect,
  pointsEarned,
  updatedUserState,
}) {
  if (!assignmentId || !userId) {
    throw new Error('assignmentId and userId are required');
  }

  const existingAttempt = await Attempt.findOne({ assignmentId }).lean();
  if (existingAttempt) {
    const err = new Error('Attempt already submitted for this assignment');
    err.code = 'DUPLICATE_ATTEMPT';
    throw err;
  }

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) {
    const err = new Error('Assignment not found');
    err.code = 'ASSIGNMENT_NOT_FOUND';
    throw err;
  }

  if (assignment.status !== 'pending') {
    const err = new Error('Assignment is not pending');
    err.code = 'ASSIGNMENT_NOT_PENDING';
    throw err;
  }

  const attemptDoc = new Attempt({
    assignmentId,
    userId,
    category,
    selectedOptionId,
    isCorrect: Boolean(isCorrect),
    points: Number(pointsEarned ?? (isCorrect ? 10 : 0)),
    answeredAt: new Date(),
  });

  const savedAttempt = await attemptDoc.save();

  const updatedAssignment = await Assignment.findOneAndUpdate(
    { _id: assignmentId, status: 'pending' },
    {
      $set: {
        status: 'completed',
        completedAt: new Date(),
      },
    },
    { new: true }
  ).lean();

  if (!updatedAssignment) {
    const err = new Error('Assignment already completed');
    err.code = 'ASSIGNMENT_ALREADY_COMPLETED';
    throw err;
  }

  const setFields = {};
  if (updatedUserState && typeof updatedUserState === 'object') {
    const allowedFields = [
      'level',
      'totalScore',
      'roundNumber',
      'completedInRound',
      'correctInRound',
      'wrongInRound',
      'totalAnswered',
      'totalCorrect',
      'totalWrong',
    ];
    for (const key of allowedFields) {
      if (updatedUserState[key] !== undefined) {
        setFields[key] = updatedUserState[key];
      }
    }
  }

  const updatedUser = await User.findOneAndUpdate(
    { _id: userId },
    Object.keys(setFields).length > 0 ? { $set: setFields } : {},
    { new: true }
  ).lean();

  return {
    attempt: savedAttempt.toObject(),
    assignment: updatedAssignment,
    user: updatedUser,
  };
}

export async function getCategoryStatsByUser(userId) {
  if (!userId) {
    return [];
  }

  const objectUserId =
    typeof userId === 'string' && mongoose.Types.ObjectId.isValid(userId)
      ? new mongoose.Types.ObjectId(userId)
      : userId;

  const rows = await Attempt.aggregate([
    { $match: { userId: objectUserId } },
    {
      $group: {
        _id: '$category',
        correctCount: {
          $sum: { $cond: [{ $eq: ['$isCorrect', true] }, 1, 0] },
        },
        wrongCount: {
          $sum: { $cond: [{ $eq: ['$isCorrect', false] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        category: '$_id',
        correctCount: 1,
        wrongCount: 1,
      },
    },
    { $sort: { category: 1 } },
  ]);

  return rows;
}