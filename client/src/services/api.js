import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error responses
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message =
      err.response?.data?.message || err.message || 'Something went wrong';
    const errorCode = err.response?.data?.errorCode || 'UNKNOWN';
    return Promise.reject({ message, errorCode, status: err.response?.status });
  }
);

// Auth
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  changeUserRole: (userId, role) =>
    api.patch(`/auth/users/${userId}/role`, { role }),
  changeUserStatus: (userId, status) =>
    api.patch(`/auth/users/${userId}/status`, { status }),
  listPending: () => api.get('/auth/pending'),
  approveUser: (userId) => api.patch(`/auth/users/${userId}/approve`),
  rejectUser: (userId) => api.delete(`/auth/users/${userId}/reject`),
};

// Forums
export const forumApi = {
  list: (params) => api.get('/forums', { params }),
  getById: (id) => api.get(`/forums/${id}`),
  create: (data) => api.post('/forums', data),
  update: (id, data) => api.put(`/forums/${id}`, data),
  remove: (id) => api.delete(`/forums/${id}`),
};

// Posts
export const postApi = {
  list: (params) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  create: (data) => api.post('/posts', data),
  edit: (id, data) => api.put(`/posts/${id}`, data),
  softDelete: (id) => api.delete(`/posts/${id}`),
  restore: (id) => api.patch(`/posts/${id}/restore`),
};

// Answers
export const answerApi = {
  create: (data) => api.post('/answers', data),
  edit: (id, data) => api.put(`/answers/${id}`, data),
  softDelete: (id) => api.delete(`/answers/${id}`),
  restore: (id) => api.patch(`/answers/${id}/restore`),
  verify: (id, category) => api.patch(`/answers/${id}/verify`, { category }),
  unverify: (id) => api.patch(`/answers/${id}/unverify`),
};

// Votes
export const voteApi = {
  cast: (answerId) => api.post(`/votes/${answerId}`),
  remove: (answerId) => api.delete(`/votes/${answerId}`),
  check: (answerId) => api.get(`/votes/${answerId}/check`),
};

// Archive
export const archiveApi = {
  list: (params) => api.get('/archive', { params }),
  getById: (id) => api.get(`/archive/${id}`),
};

// Phase 2 – AI
export const aiApi = {
  findSimilar: (data) => api.post('/ai/similar', data),
  summarize: (postId) => api.post(`/ai/summarize/${postId}`),
  semanticSearch: (params) => api.get('/ai/search', { params }),
};

// Phase 3 – Notifications
export const notificationApi = {
  list: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

// Phase 3 – Reports
export const reportApi = {
  create: (data) => api.post('/reports', data),
  list: (params) => api.get('/reports', { params }),
  getById: (id) => api.get(`/reports/${id}`),
  resolve: (id, resolution) => api.patch(`/reports/${id}/resolve`, { resolution }),
  dismiss: (id) => api.patch(`/reports/${id}/dismiss`),
};

// Phase 3 – Admin
export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getLogs: (params) => api.get('/admin/logs', { params }),
  listUsers: (params) => api.get('/admin/users', { params }),
  // Aliases used by admin pages (delegate to correct endpoints)
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (userId, { action, role, status, ...rest }) => {
    if (action === 'changeRole' && role) return api.patch(`/auth/users/${userId}/role`, { role });
    if (action === 'suspend') return api.patch(`/auth/users/${userId}/status`, { status: 'suspended' });
    if (action === 'ban') return api.patch(`/auth/users/${userId}/status`, { status: 'banned' });
    if (action === 'reactivate') return api.patch(`/auth/users/${userId}/status`, { status: 'active' });
    return api.patch(`/auth/users/${userId}/status`, { status: action });
  },
  getPendingUsers: () => api.get('/auth/pending'),
  approveUser: (userId, { action } = {}) => {
    if (action === 'reject') return api.delete(`/auth/users/${userId}/reject`);
    return api.patch(`/auth/users/${userId}/approve`);
  },
  getReports: (params) => api.get('/reports', { params }),
  resolveReport: (reportId, { action } = {}) => {
    if (action === 'dismiss') return api.patch(`/reports/${reportId}/dismiss`);
    return api.patch(`/reports/${reportId}/resolve`, { resolution: action });
  },
};

// Phase 3 – Profiles
export const profileApi = {
  getStats: (userId) => api.get(`/profiles/${userId}/stats`),
  getPosts: (userId, params) => api.get(`/profiles/${userId}/posts`, { params }),
  getAnswers: (userId, params) => api.get(`/profiles/${userId}/answers`, { params }),
};

// Phase 3 – Search
export const searchApi = {
  search: (params) => api.get('/search', { params }),
};

export default api;
