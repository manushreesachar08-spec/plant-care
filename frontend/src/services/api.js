const API_BASE = '/api';

/**
 * Helper to process JSON response and handle standardized error envelopes
 */
async function handleResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  const body = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    if (isJson && body.error) {
      const err = new Error(body.error.message || 'API request failed');
      err.code = body.error.code || 'UNKNOWN_ERROR';
      err.status = response.status;
      err.data = body.error;
      throw err;
    }
    const err = new Error(typeof body === 'string' ? body : 'API request failed');
    err.code = `HTTP_${response.status}`;
    err.status = response.status;
    throw err;
  }

  return isJson ? body.data : body;
}

export const api = {
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    return handleResponse(res);
  },

  async diagnoseLeaf(file, language = 'en') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language);

    const res = await fetch(`${API_BASE}/diagnose`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse(res);
  },

  async getScans({ search = '', status = '', healthy = null, sort = 'newest', page = 1, pageSize = 10 } = {}) {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status) params.append('status', status);
    if (healthy !== null && healthy !== undefined && healthy !== '') params.append('healthy', healthy);
    if (sort) params.append('sort', sort);
    if (page) params.append('page', page);
    if (pageSize) params.append('page_size', pageSize);

    const res = await fetch(`${API_BASE}/scans?${params.toString()}`);
    return handleResponse(res);
  },

  async getScan(id, language = 'en') {
    const params = new URLSearchParams();
    if (language) params.append('language', language);

    const res = await fetch(`${API_BASE}/scans/${id}?${params.toString()}`);
    return handleResponse(res);
  },

  async deleteScan(id) {
    const res = await fetch(`${API_BASE}/scans/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(res);
  },

  async getCareGuides(search = '', language = 'en') {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (language) params.append('language', language);

    const res = await fetch(`${API_BASE}/care-guide?${params.toString()}`);
    return handleResponse(res);
  },

  async getStats() {
    const res = await fetch(`${API_BASE}/stats`);
    return handleResponse(res);
  }
};
