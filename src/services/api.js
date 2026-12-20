import axios from 'axios';

export const PROD_API_URL = 'https://portfoliohwbackendupdate.onrender.com';
export const LOCAL_API_URL = 'http://localhost:3001';

const isLocalHost =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);

const DEFAULT_API_URL = (
  import.meta.env.VITE_API_URL || (isLocalHost ? LOCAL_API_URL : PROD_API_URL)
).replace(/\/+$/, '');

const STORAGE_API_KEY = 'portfolio_api_url';
const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';
export const AUTH_STATE_CHANGE_EVENT = 'auth-state-change';

function isStaleLocalUrlOnRemoteHost(url) {
  if (isLocalHost || !url) return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(url.trim());
}

export function getApiBaseUrl() {
  try {
    const saved = localStorage.getItem(STORAGE_API_KEY);
    if (saved && !isStaleLocalUrlOnRemoteHost(saved)) {
      return saved.replace(/\/+$/, '');
    }
    return DEFAULT_API_URL;
  } catch {
    return DEFAULT_API_URL;
  }
}

export function setApiBaseUrl(url) {
  const normalized = (url || DEFAULT_API_URL).trim().replace(/\/+$/, '');
  try {
    localStorage.setItem(STORAGE_API_KEY, normalized);
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return normalized;
}

export function resetApiBaseUrl() {
  try {
    localStorage.removeItem(STORAGE_API_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_API_URL;
}

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getAuthUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getAuthToken());
}

export function setAuthSession(token, user) {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user || null));
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(AUTH_STATE_CHANGE_EVENT));
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(AUTH_STATE_CHANGE_EVENT));
}

// Axios instance for our Express + MongoDB Backend API
export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach dynamic baseURL and JWT Bearer token to every outgoing backend request
apiClient.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function formatAxiosError(err) {
  const status = err?.response?.status;
  const data = err?.response?.data;
  const message =
    (Array.isArray(data?.errors) && data.errors.join(', ')) ||
    data?.message ||
    (err?.code === 'ECONNABORTED' ? 'სერვერის პასუხი დაგვიანდა (სცადეთ ხელახლა)' : err?.message) ||
    'ქსელის შეცდომა';
  const normalized = new Error(message);
  normalized.status = status;
  normalized.data = data;
  return normalized;
}

async function request(config) {
  try {
    const response = await apiClient.request(config);
    return { status: response.status, data: response.data };
  } catch (err) {
    const status = err?.response?.status;
    if (status === 401 && getAuthToken() && !String(config.url || '').includes('/auth/')) {
      clearAuthSession();
    }
    throw formatAxiosError(err);
  }
}

export const backendApi = {
  // Health & Seed (longer timeout so Render free tier can wake up cleanly)
  getHealth: () => request({ method: 'GET', url: '/api/health', timeout: 12000 }),
  seedDemo: (force = false) =>
    request({ method: 'POST', url: `/api/seed${force ? '?force=true' : ''}`, timeout: 12000 }),

  // Auth (Register / Login / Profile)
  register: (payload) => request({ method: 'POST', url: '/api/auth/register', data: payload }),
  login: (payload) => request({ method: 'POST', url: '/api/auth/login', data: payload }),
  getMe: () => request({ method: 'GET', url: '/api/auth/me' }),

  // Users CRUD
  getUsers: (search = '') =>
    request({
      method: 'GET',
      url: `/api/users${search ? `?search=${encodeURIComponent(search)}` : ''}`
    }),
  createUser: (payload) => request({ method: 'POST', url: '/api/users', data: payload }),
  updateUser: (id, payload, method = 'PATCH') =>
    request({ method, url: `/api/users/${id}`, data: payload }),
  deleteUser: (id) => request({ method: 'DELETE', url: `/api/users/${id}` }),

  // Projects CRUD
  getProjects: (search = '') =>
    request({
      method: 'GET',
      url: `/api/projects${search ? `?search=${encodeURIComponent(search)}` : ''}`
    }),
  createProject: (payload) => request({ method: 'POST', url: '/api/projects', data: payload }),
  updateProject: (id, payload, method = 'PATCH') =>
    request({ method, url: `/api/projects/${id}`, data: payload }),
  deleteProject: (id) => request({ method: 'DELETE', url: `/api/projects/${id}` }),

  // Skills CRUD
  getSkills: (search = '') =>
    request({
      method: 'GET',
      url: `/api/skills${search ? `?search=${encodeURIComponent(search)}` : ''}`
    }),
  createSkill: (payload) => request({ method: 'POST', url: '/api/skills', data: payload }),
  updateSkill: (id, payload, method = 'PATCH') =>
    request({ method, url: `/api/skills/${id}`, data: payload }),
  deleteSkill: (id) => request({ method: 'DELETE', url: `/api/skills/${id}` }),

  // Gemini AI (@google/genai)
  generateDescription: (payload) =>
    request({ method: 'POST', url: '/api/ai/generate-description', data: payload, timeout: 25000 }),
  askAi: (payload) =>
    request({ method: 'POST', url: '/api/ai/chat', data: payload, timeout: 30000 })
};
