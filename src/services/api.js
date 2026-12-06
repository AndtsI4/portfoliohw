const DEFAULT_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const STORAGE_KEY = 'portfolio_api_url';

export function getApiBaseUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved || DEFAULT_API_URL).replace(/\/+$/, '');
  } catch {
    return DEFAULT_API_URL.replace(/\/+$/, '');
  }
}

export function setApiBaseUrl(url) {
  const normalized = (url || DEFAULT_API_URL).trim().replace(/\/+$/, '');
  try {
    localStorage.setItem(STORAGE_KEY, normalized);
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return normalized;
}

async function requestJson(path, options = {}, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${getApiBaseUrl()}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      signal: controller.signal,
      ...options
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg =
        (Array.isArray(data.errors) && data.errors.join(', ')) ||
        data.message ||
        `HTTP Error ${res.status}`;
      const error = new Error(errMsg);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return { status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

export const backendApi = {
  getHealth: () => requestJson('/api/health', {}, 2500),
  seedDemo: (force = false) =>
    requestJson(`/api/seed${force ? '?force=true' : ''}`, { method: 'POST' }, 6000),

  // Users
  getUsers: (search = '') =>
    requestJson(`/api/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createUser: (payload) =>
    requestJson('/api/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id, payload, method = 'PATCH') =>
    requestJson(`/api/users/${id}`, { method, body: JSON.stringify(payload) }),
  deleteUser: (id) =>
    requestJson(`/api/users/${id}`, { method: 'DELETE' }),

  // Projects
  getProjects: (search = '') =>
    requestJson(`/api/projects${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createProject: (payload) =>
    requestJson('/api/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id, payload, method = 'PATCH') =>
    requestJson(`/api/projects/${id}`, { method, body: JSON.stringify(payload) }),
  deleteProject: (id) =>
    requestJson(`/api/projects/${id}`, { method: 'DELETE' }),

  // Skills
  getSkills: (search = '') =>
    requestJson(`/api/skills${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createSkill: (payload) =>
    requestJson('/api/skills', { method: 'POST', body: JSON.stringify(payload) }),
  updateSkill: (id, payload, method = 'PATCH') =>
    requestJson(`/api/skills/${id}`, { method, body: JSON.stringify(payload) }),
  deleteSkill: (id) =>
    requestJson(`/api/skills/${id}`, { method: 'DELETE' })
};
