import mongoose from 'mongoose';

import Attempt from '../models/Attempt.js';
import Assignment from '../models/Assignment.js';
import User from '../models/User.js';

/** Atomically records an attempt, closes the assignment, updates user progress, and handles rollback/ROLLBACK_FAILED. */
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

  const assignment = await Assignment.findById(assignmentId).lean();
  if (!assignment) {
    const err = new Error('Assignment not found');
    err.code = 'ASSIGNMENT_NOT_FOUND';
    throw err;
  }

  if (String(assignment.userId) !== String(userId)) {
    const err = new Error('Assignment does not belong to this user');
    err.code = 'ASSIGNMENT_FORBIDDEN';
    throw err;
  }

  if (assignment.status !== 'pending') {
    const err = new Error('Assignment is not pending');
    err.code = 'ASSIGNMENT_NOT_PENDING';
    throw err;
  }

  const currentUser = await User.findById(userId).lean();
  if (!currentUser) {
    const err = new Error('User not found');
    err.code = 'USER_NOT_FOUND';
    throw err;
  }

  let savedAttempt;
  try {
    const attemptDoc = new Attempt({
      assignmentId,
      userId,
      category,
      selectedOptionId,
      isCorrect: Boolean(isCorrect),
      points: Number(pointsEarned ?? (isCorrect ? 10 : 0)),
      answeredAt: new Date(),
    });
    savedAttempt = (await attemptDoc.save()).toObject();
  } catch (err) {
    if (err?.code === 11000) {
      const dupErr = new Error('Attempt already submitted for this assignment');
      dupErr.code = 'DUPLICATE_ATTEMPT';
      throw dupErr;
    }
    throw err;
  }

  const updatedAssignment = await Assignment.findOneAndUpdate(
    { _id: assignmentId, userId, status: 'pending' },
    {
      $set: {
        status: 'completed',
        completedAt: new Date(),
      },
    },
    { returnDocument: 'after' }
  ).lean();

  if (!updatedAssignment) {
try {
  await Attempt.deleteOne({ _id: savedAttempt._id });
} catch (cleanupErr) {
  const failErr = new Error('Assignment already completed and attempt cleanup failed');
  failErr.code = 'ROLLBACK_FAILED';
  failErr.cause = cleanupErr;
  throw failErr;
}
const err = new Error('Assignment already completed');
err.code = 'ASSIGNMENT_ALREADY_COMPLETED';
throw err;
}

let updatedUser;
try {
updatedUser = await updateUserProgress(userId, updatedUserState, currentUser.totalAnswered);
} catch (userErr) {
let rollbackFailed = false;
try {
  await Assignment.updateOne(
    { _id: assignmentId, userId },
    { $set: { status: 'pending', completedAt: null } }
  );
  await Attempt.deleteOne({ _id: savedAttempt._id });
} catch (cleanupErr) {
  rollbackFailed = true;
  userErr.rollbackFailed = true;
  userErr.cleanupError = cleanupErr;
}
if (rollbackFailed) {
  const partialErr = new Error('Progress update failed and rollback also failed; partial state may exist');
  partialErr.code = 'ROLLBACK_FAILED';
  partialErr.cause = userErr;
  throw partialErr;
}
throw userErr;
}

  return {
    attempt: savedAttempt,
    assignment: updatedAssignment,
    user: updatedUser,
  };
}

/** Aggregates correct and wrong attempt counts per category for a user. */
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
