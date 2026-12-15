import Scenario from '../models/Scenario.js';
import Assignment from '../models/Assignment.js';
import Attempt from '../models/Attempt.js';

export async function createScenario(scenarioData) {
  const scenario = new Scenario(scenarioData);
  return scenario.save();
}

export async function findScenarioById(scenarioId) {
  if (!scenarioId) {
    return null;
  }
  return Scenario.findById(scenarioId).lean();
}

export async function getRecentScenarioSummaries(userId, limit = 10) {
  if (!userId) {
    return [];
  }

  const recentAssignments = await Assignment.find({ userId })
    .sort({ assignedAt: -1 })
    .limit(limit)
    .populate('scenarioId', 'summary')
    .lean();

  if (!recentAssignments.length) {
    return [];
  }

  return recentAssignments
    .map((item) => item.scenarioId?.summary)
    .filter((summary) => typeof summary === 'string' && summary.trim().length > 0);
}

export async function findUnseenFallbackScenario({ userId, ageGroup, level }) {
  const seenScenarioIds = await Assignment.distinct('scenarioId', { userId });

  return Scenario.findOne({
    ageGroup,
    level,
    _id: { $nin: seenScenarioIds },
  })
    .sort({ createdAt: -1 })
    .lean();
}

export async function findWrongPastFallbackScenario({ userId, ageGroup, level }) {
  const wrongAttempts = await Attempt.find({ userId, isCorrect: false })
    .sort({ answeredAt: -1 })
    .populate('assignmentId', 'scenarioId')
    .lean();

  if (!wrongAttempts.length) {
    return null;
  }

  const candidateScenarioIds = [];
  const seen = new Set();

  for (const attempt of wrongAttempts) {
    const scenarioId = attempt.assignmentId?.scenarioId;
    if (scenarioId) {
      const idStr = scenarioId.toString();
      if (!seen.has(idStr)) {
        seen.add(idStr);
        candidateScenarioIds.push(scenarioId);
      }
    }
  }

  if (!candidateScenarioIds.length) {
    return null;
  }

  const matchingScenarios = await Scenario.find({
    _id: { $in: candidateScenarioIds },
    ageGroup,
    level,
  }).lean();

  if (!matchingScenarios.length) {
    return null;
  }

  const byId = new Map(matchingScenarios.map((s) => [s._id.toString(), s]));
  for (const id of candidateScenarioIds) {
    const found = byId.get(id.toString());
    if (found) {
      return found;
    }
  }

  return null;
}