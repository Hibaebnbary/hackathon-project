import mongoose from 'mongoose';
import Scenario from '../models/Scenario.js';
import Assignment from '../models/Assignment.js';
import Attempt from '../models/Attempt.js';

function toObjectIdIfValid(id) {
  if (typeof id === 'string' && mongoose.Types.ObjectId.isValid(id)) {
    return new mongoose.Types.ObjectId(id);
  }
  return id;
}

/** Creates a new scenario document with level and category. */
export async function createScenario(scenarioData) {
  const scenario = new Scenario(scenarioData);
  const saved = await scenario.save();
  return saved.toObject();
}

/** Finds a scenario by ID. */
export async function findScenarioById(scenarioId) {
  if (!scenarioId) {
    return null;
  }
  return Scenario.findById(scenarioId).lean();
}

/** Retrieves recent scenario summaries for a user. */
export async function getRecentScenarioSummaries(userId, limit = 10) {
  if (!userId) {
    return [];
  }

  const objectUserId = toObjectIdIfValid(userId);
  const safeLimit = Math.max(1, Number(limit) || 10);

  const recentAssignments = await Assignment.find({ userId: objectUserId })
    .sort({ assignedAt: -1 })
    .limit(safeLimit)
    .populate({ path: 'scenarioId', select: 'summary' })
    .lean();

  const summaries = [];
  for (const item of recentAssignments) {
    const summary = item?.scenarioId?.summary;
    if (typeof summary === 'string' && summary.trim().length > 0) {
      summaries.push(summary);
    }
  }

  return summaries;
}

/** Finds an unseen fallback scenario for user, ageGroup, and level. */
export async function findUnseenFallbackScenario({ userId, ageGroup, level }) {
  if (!userId || !ageGroup || level === undefined || level === null) {
    return null;
  }

  const objectUserId = toObjectIdIfValid(userId);
  const seenScenarioIds = await Assignment.distinct('scenarioId', {
    userId: objectUserId,
  });

  const query = {
    ageGroup,
    level: Number(level),
  };

  if (seenScenarioIds.length > 0) {
    query._id = { $nin: seenScenarioIds };
  }

  return Scenario.findOne(query).lean();
}

/** Finds a previously missed scenario fallback for user, ageGroup, and level. */
export async function findWrongPastFallbackScenario({ userId, ageGroup, level }) {
  if (!userId || !ageGroup || level === undefined || level === null) {
    return null;
  }

  const objectUserId = toObjectIdIfValid(userId);
  const wrongAttempts = await Attempt.find({
    userId: objectUserId,
    isCorrect: false,
  })
    .select('assignmentId')
    .lean();

  if (wrongAttempts.length === 0) {
    return null;
  }

  const wrongAssignmentIds = wrongAttempts.map((a) => a.assignmentId);
  const wrongAssignments = await Assignment.find({
    _id: { $in: wrongAssignmentIds },
  })
    .select('scenarioId')
    .lean();

  const candidateScenarioIds = wrongAssignments.map((a) => a.scenarioId);
  if (candidateScenarioIds.length === 0) {
    return null;
  }

  return Scenario.findOne({
    _id: { $in: candidateScenarioIds },
    ageGroup,
    level: Number(level),
  }).lean();
}