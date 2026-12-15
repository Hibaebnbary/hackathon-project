import mongoose from 'mongoose';
import Attempt from '../models/Attempt.js';
import Assignment from '../models/Assignment.js';
import User from '../models/User.js';

export async function submitAttemptAndUpdateProgress({
  assignmentId,
  userId,
  topic,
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
      topic,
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
    await Attempt.deleteOne({ _id: savedAttempt._id });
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
    { _id: userId, totalAnswered: currentUser.totalAnswered },
    Object.keys(setFields).length > 0 ? { $set: setFields } : {},
    { returnDocument: 'after' }
  ).lean();

  if (!updatedUser) {
    await Attempt.deleteOne({ _id: savedAttempt._id });
    await Assignment.findOneAndUpdate(
      { _id: assignmentId, userId, status: 'completed' },
      { $set: { status: 'pending' }, $unset: { completedAt: '' } }
    );
    const err = new Error('User state changed concurrently, please retry');
    err.code = 'STALE_USER_STATE';
    throw err;
  }

  return {
    attempt: savedAttempt,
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
        _id: '$topic',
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
        topic: '$_id',
        correctCount: 1,
        wrongCount: 1,
      },
    },
    { $sort: { topic: 1 } },
  ]);

  return rows;
}
