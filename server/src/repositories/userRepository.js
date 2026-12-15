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