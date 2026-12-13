(function () {
  function getApiBase() {
    return (window.CAREFLOW_API_BASE || '').replace(/\/$/, '');
  }

  function getToken() {
    return localStorage.getItem('careflow_token') || '';
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('careflow_user') || 'null');
    } catch {
      return null;
    }
  }

  function setSession(token, user) {
    localStorage.setItem('careflow_token', token);
    localStorage.setItem('careflow_user', JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem('careflow_token');
    localStorage.removeItem('careflow_user');
  }

  async function request(path, options = {}) {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${getApiBase()}${path}`, {
      ...options,
      headers
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && !path.startsWith('/api/auth/')) {
        clearSession();
        window.location.href = 'login.html';
      }
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  window.CareFlowApi = {
    getApiBase,
    getToken,
    getUser,
    setSession,
    clearSession,
    request
  };
})();
