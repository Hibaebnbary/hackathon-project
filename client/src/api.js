import * as mockApi from './mockApi.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || '/api'
).replace(/\/+$/, '');

async function request(path, { method = 'GET', body } = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    const error = new Error('Network error');
    error.code = 'NETWORK_ERROR';
    throw error;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || data === null) {
    const error = new Error(data?.message || 'Request failed');
    error.code = data?.error || 'INTERNAL_ERROR';
    error.status = response.status;
    throw error;
  }

  return data;
}

export function registerUser(username, ageGroup) {
  if (USE_MOCK) return mockApi.registerUser(username, ageGroup);

  return request('/users/register', {
    method: 'POST',
    body: { username, ageGroup },
  });
}

export function loginUser(username) {
  if (USE_MOCK) return mockApi.loginUser(username);

  return request('/users/login', {
    method: 'POST',
    body: { username },
  });
}

export function getNextScenario(userId) {
  if (USE_MOCK) return mockApi.getNextScenario(userId);

  return request('/scenarios/next', {
    method: 'POST',
    body: { userId },
  });
}

export function submitAnswer(userId, assignmentId, optionId) {
  if (USE_MOCK) {
    return mockApi.submitAnswer(userId, assignmentId, optionId);
  }

  return request('/attempts', {
    method: 'POST',
    body: { userId, assignmentId, optionId },
  });
}

export function getProgress(userId) {
  if (USE_MOCK) return mockApi.getProgress(userId);

  return request(`/users/${encodeURIComponent(userId)}/progress`);
}
export function updateUsername(userId, newUsername) {
  if (USE_MOCK) {
    return mockApi.updateUsername(userId, newUsername);
  }

  const error = new Error('Username update is not available');
  error.code = 'FEATURE_UNAVAILABLE';
  throw error;
}