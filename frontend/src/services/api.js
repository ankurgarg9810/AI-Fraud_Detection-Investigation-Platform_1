const API_BASE = '/api';

const TOKEN_KEY = 'fraudshield_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Auth
  async getDemoAccounts() {
    return request('/auth/demo-accounts');
  },

  async login(identifier, password) {
    return request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
  },

  async demoLogin(userId) {
    return request('/auth/demo-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
  },

  async getMe() {
    return request('/auth/me');
  },

  async logout() {
    return request('/auth/logout', { method: 'POST' });
  },

  // Dashboard
  async getDashboard() {
    return request('/dashboard');
  },

  // Transactions
  async getTransactions(params = {}) {
    const query = new URLSearchParams(params).toString();
    return request(`/transactions?${query}`);
  },

  async getTransactionById(id) {
    return request(`/transactions/${id}`);
  },

  async createTransaction(data) {
    return request('/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },

  // Predict
  async predictFraud(data) {
    return request('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },

  async getModelMetrics() {
    return request('/predict/metrics');
  },

  // Investigations
  async getInvestigations(params = {}) {
    const query = new URLSearchParams(params).toString();
    return request(`/investigations?${query}`);
  },

  async getInvestigationById(id) {
    return request(`/investigations/${id}`);
  },

  async createInvestigation(data) {
    return request('/investigations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },

  async updateInvestigation(id, data) {
    return request(`/investigations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  },

  async addInvestigationNote(id, noteData) {
    return request(`/investigations/${id}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noteData)
    });
  },

  // Forensics, Test Cases & Audit Logs
  async getTestCases() {
    return request('/forensics/test-cases');
  },

  async runTestCases(payload = {}) {
    return request('/forensics/test-cases/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  },

  async getEntityNetwork(params = {}) {
    const query = new URLSearchParams(params).toString();
    return request(`/forensics/network?${query}`);
  },

  async getAuditLogs(params = {}) {
    const query = new URLSearchParams(params).toString();
    return request(`/forensics/audit-logs?${query}`);
  }
};
