import User from '../models/User.js';

/** Creates a new user record in MongoDB. */
export async function createUser({ username, ageGroup }) {
  const normalizedUsername = typeof username === 'string' ? username.trim() : '';
  const user = new User({
    username: normalizedUsername,
    usernameLower: normalizedUsername.toLowerCase(),
    ageGroup,
  });
  return user.save();
}

/** Finds a user by username. */
export async function findUserByUsername(username) {
  if (typeof username !== 'string' || !username.trim()) {
    return null;
  }
  const normalizedLower = username.trim().toLowerCase();
  return User.findOne({ usernameLower: normalizedLower }).lean();
}

/** Finds a user by MongoDB ObjectId. */
export async function findUserById(userId) {
  if (!userId) {
    return null;
  }
  return User.findById(userId).lean();
}
/** Updates user progress safely inside an optional session and guards against stale state. */
export async function updateUserProgress(userId, nextState = {}, expectedTotalAnswered = null, session = null) {
  const filter = { _id: userId };
  if (typeof expectedTotalAnswered === 'number') {
    filter.totalAnswered = expectedTotalAnswered;
  }

  const opts = { returnDocument: 'after', ...(session ? { session } : {}) };
  const updated = await User.findOneAndUpdate(filter, { $set: nextState }, opts).lean();

  if (!updated) {
    const exists = await User.exists({ _id: userId }).session(session);
    if (exists && typeof expectedTotalAnswered === 'number') {
      const err = new Error('User state changed concurrently');
      err.code = 'STALE_USER_STATE';
      throw err;
    }
    const err = new Error('User not found');
    err.code = 'USER_NOT_FOUND';
    throw err;
  }

  return updated;
}
