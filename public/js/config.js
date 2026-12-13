// For split deployment (e.g., frontend on Netlify/Vercel/GitHub Pages and backend on Render),
// set window.CAREFLOW_API_BASE to your Render backend URL, e.g. 'https://careflow-ehr.onrender.com'.
// When served directly by Express (local or Render single-service), leave empty to use same-origin.
window.CAREFLOW_API_BASE = localStorage.getItem('careflow_api_base') || '';
