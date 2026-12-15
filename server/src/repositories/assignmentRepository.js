import Assignment from '../models/Assignment.js';

export async function getPendingAssignmentByUser(userId) {
  if (!userId) {
    return null;
  }
  return Assignment.findOne({ userId, status: 'pending' }).lean();
}

export async function createAssignment({
  userId,
  scenarioId,
  roundNumber,
  scenarioNumber,
}) {
  const assignment = new Assignment({
    userId,
    scenarioId,
    roundNumber,
    scenarioNumber,
    status: 'pending',
    assignedAt: new Date(),
    completedAt: null,
  });
  return assignment.save();
}

export async function findAssignmentById(assignmentId) {
  if (!assignmentId) {
    return null;
  }
  return Assignment.findById(assignmentId).lean();
}