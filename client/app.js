const API_BASE = 'http://localhost:5000/api/auth';
const output = document.getElementById('output');
const setOutput = (value) => {
  output.textContent = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
};

const getAccessToken = () => localStorage.getItem('accessToken');
const setAccessToken = (token) => localStorage.setItem('accessToken', token);

const request = async (path, options = {}) => {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  return response.json();
};

const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const twoFactorCard = document.getElementById('two-factor-card');
const twoFactorForm = document.getElementById('two-factor-form');
const logoutButton = document.getElementById('logout-button');
const refreshButton = document.getElementById('refresh-button');
const usersButton = document.getElementById('users-button');

let pendingTwoFactorUserId = null;

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const result = await request('/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  if (result.accessToken) {
    setAccessToken(result.accessToken);
  }
  setOutput(result);
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const result = await request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (result.requiresTwoFactor) {
    pendingTwoFactorUserId = result.userId;
    twoFactorCard.style.display = 'block';
    setOutput(result);
    return;
  }

  if (result.accessToken) {
    setAccessToken(result.accessToken);
  }
  setOutput(result);
});

twoFactorForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const code = document.getElementById('two-factor-code').value.trim();
  if (!pendingTwoFactorUserId) {
    return setOutput({ message: 'No two-factor flow in progress' });
  }

  const result = await request('/login-2fa', {
    method: 'POST',
    body: JSON.stringify({ userId: pendingTwoFactorUserId, code }),
  });

  if (result.accessToken) {
    setAccessToken(result.accessToken);
    pendingTwoFactorUserId = null;
    twoFactorCard.style.display = 'none';
    document.getElementById('two-factor-code').value = '';
  }

  setOutput(result);
});

logoutButton.addEventListener('click', async () => {
  const result = await request('/logout', { method: 'POST' });
  localStorage.removeItem('accessToken');
  setOutput(result);
});

refreshButton.addEventListener('click', async () => {
  const result = await request('/refresh', { method: 'GET' });
  if (result.accessToken) {
    setAccessToken(result.accessToken);
  }
  setOutput(result);
});

usersButton.addEventListener('click', async () => {
  const token = getAccessToken();
  if (!token) {
    return setOutput({ message: 'Access token missing. Please log in first.' });
  }
  const result = await request('/users', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  setOutput(result);
});

const otpForm = document.getElementById('otp-form');
const sendOtpButton = document.getElementById('send-otp-button');
const verifyOtpButton = document.getElementById('verify-otp-button');

sendOtpButton.addEventListener('click', async () => {
  const email = document.getElementById('otp-email').value.trim();
  if (!email) {
    return setOutput({ message: 'Please enter email' });
  }

  const result = await request('/send-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  setOutput(result);
});

otpForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('otp-email').value.trim();
  const code = document.getElementById('otp-code').value.trim();

  if (!email || !code) {
    return setOutput({ message: 'Please enter email and OTP code' });
  }

  const result = await request('/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
  setOutput(result);
});
