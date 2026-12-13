(function () {
  if (window.CareFlowApi.getToken()) {
    window.location.href = 'index.html';
    return;
  }

  const tabSignIn = document.getElementById('tabSignIn');
  const tabRegister = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const authTitle = document.getElementById('authTitle');
  const authAlert = document.getElementById('authAlert');

  function showError(msg) {
    authAlert.textContent = msg;
    authAlert.classList.remove('d-none');
  }

  function clearError() {
    authAlert.classList.add('d-none');
    authAlert.textContent = '';
  }

  tabSignIn.addEventListener('click', () => {
    clearError();
    tabSignIn.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.classList.remove('d-none');
    registerForm.classList.add('d-none');
    authTitle.textContent = 'Patient Sign In';
  });

  tabRegister.addEventListener('click', () => {
    clearError();
    tabRegister.classList.add('active');
    tabSignIn.classList.remove('active');
    registerForm.classList.remove('d-none');
    loginForm.classList.add('d-none');
    authTitle.textContent = 'Create Patient Account';
  });

  document.querySelectorAll('.demo-fill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('loginEmail').value = btn.dataset.email;
      document.getElementById('loginPassword').value = 'MediScan2026!';
      clearError();
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const submitBtn = document.getElementById('loginSubmitBtn');
    submitBtn.disabled = true;
    try {
      const data = await window.CareFlowApi.request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('loginEmail').value.trim(),
          password: document.getElementById('loginPassword').value
        })
      });
      window.CareFlowApi.setSession(data.token, data.user);
      window.location.href = 'index.html';
    } catch (err) {
      showError(err.message);
    } finally {
      submitBtn.disabled = false;
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    const submitBtn = document.getElementById('regSubmitBtn');
    submitBtn.disabled = true;
    try {
      const data = await window.CareFlowApi.request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          full_name: document.getElementById('regName').value.trim(),
          email: document.getElementById('regEmail').value.trim(),
          preferred_language: document.getElementById('regLang').value,
          password: document.getElementById('regPassword').value
        })
      });
      window.CareFlowApi.setSession(data.token, data.user);
      window.location.href = 'index.html';
    } catch (err) {
      showError(err.message);
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
