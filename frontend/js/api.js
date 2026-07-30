// api.js
// Small helper wrapper around fetch() so every page can talk to the backend
// the same way, and JWT tokens get attached automatically when needed.

const API_BASE_URL = 'http://localhost:5000/api';

const api = {
  async request(method, endpoint, body, auth = false) {
    const headers = { 'Content-Type': 'application/json' };

    if (auth) {
      const token = localStorage.getItem('token');
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong. Please try again.');
    }
    return data;
  },

  get(endpoint, auth = false) {
    return this.request('GET', endpoint, null, auth);
  },
  post(endpoint, body, auth = false) {
    return this.request('POST', endpoint, body, auth);
  },
  put(endpoint, body, auth = false) {
    return this.request('PUT', endpoint, body, auth);
  },
  delete(endpoint, auth = false) {
    return this.request('DELETE', endpoint, null, auth);
  },
};
