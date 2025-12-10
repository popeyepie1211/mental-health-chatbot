import { getToken } from './auth';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'An API error occurred');
  }
  
  if (response.status === 204) return null;
  return response.json();
};

const apiClient = {
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password) => request('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  getProfile: () => request('/api/auth/profile'),
  getConversationList: () => request('/api/conversations'),
  getConversationMessages: (conversationId) => request(`/api/conversations/${conversationId}`),
  sendMessage: (message, conversationId) => request('/api/conversations/chat', { method: 'POST', body: JSON.stringify({ message, conversationId }) }),
};

export default apiClient;