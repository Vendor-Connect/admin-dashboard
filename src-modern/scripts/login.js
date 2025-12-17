// login.js - Login form handler with remember-me and validation

const STORAGE_KEY_CREDENTIALS = 'loginCredentials';
const STORAGE_KEY_SESSION = 'userSession';
const SESSION_EXPIRY_DAYS = 30;

/**
 * Load saved credentials from localStorage if remember-me was checked
 */
function loadSavedCredentials() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY_CREDENTIALS));
    if (data && data.email && data.password && data.expiresAt) {
      const expiryTime = new Date(data.expiresAt).getTime();
      const now = new Date().getTime();
      if (expiryTime > now) {
        return { email: data.email, password: data.password, rememberMe: true };
      } else {
        localStorage.removeItem(STORAGE_KEY_CREDENTIALS);
      }
    }
  } catch (e) {
    console.debug('[login] Error loading credentials:', e);
  }
  return { email: '', password: '', rememberMe: false };
}

/**
 * Save credentials to localStorage if remember-me is checked
 */
function saveCredentials(email, password, rememberMe) {
  if (rememberMe) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + SESSION_EXPIRY_DAYS);
    const data = {
      email,
      password: btoa(password), // Simple base64 encoding (not crypto-secure; for demo only)
      expiresAt: expiryDate.toISOString()
    };
    localStorage.setItem(STORAGE_KEY_CREDENTIALS, JSON.stringify(data));
  } else {
    localStorage.removeItem(STORAGE_KEY_CREDENTIALS);
  }
}

/**
 * Create user session after successful login
 */
function createSession(email) {
  const session = {
    email,
    loginTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
  };
  localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Simple password strength estimate (returns score 0..4)
 */
function passwordStrength(password) {
  let score = 0;
  if (!password) return score;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

/**
 * Show alert message
 */
function showAlert(message, type = 'danger') {
  const alertEl = document.getElementById('loginAlert');
  if (!alertEl) return;
  alertEl.textContent = message;
  alertEl.setAttribute('role', 'alert');
  alertEl.setAttribute('aria-live', 'polite');
  alertEl.className = `alert alert-${type} show`;
  setTimeout(() => alertEl.classList.remove('show'), 4000);
}

/**
 * Initialize login form
 */
function initLoginForm() {
  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const rememberMeCheckbox = document.getElementById('rememberMe');
  const btnText = document.getElementById('btnText');

  if (!form) return;

  // Load saved credentials if available
  const saved = loadSavedCredentials();
  if (saved.email) {
    emailInput.value = saved.email;
    passwordInput.value = atob(saved.password);
    rememberMeCheckbox.checked = saved.rememberMe;
  }

  // Form submission handler
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const rememberMe = rememberMeCheckbox.checked;

    // Validation
    let isValid = true;
    const emailFeedback = emailInput.parentElement.querySelector('.invalid-feedback');
    const passwordFeedback = passwordInput.parentElement.querySelector('.invalid-feedback');

    if (!email) {
      emailInput.classList.add('is-invalid');
      if (emailFeedback) emailFeedback.textContent = 'Email address is required';
      isValid = false;
    } else if (!isValidEmail(email)) {
      emailInput.classList.add('is-invalid');
      if (emailFeedback) emailFeedback.textContent = 'Please enter a valid email address (e.g., user@example.com)';
      isValid = false;
    } else {
      emailInput.classList.remove('is-invalid');
      if (emailFeedback) emailFeedback.textContent = '';
    }

    if (!password) {
      passwordInput.classList.add('is-invalid');
      if (passwordFeedback) passwordFeedback.textContent = 'Password is required';
      isValid = false;
    } else if (password.length < 6) {
      passwordInput.classList.add('is-invalid');
      if (passwordFeedback) passwordFeedback.textContent = 'Password must be at least 6 characters long';
      isValid = false;
    } else {
      passwordInput.classList.remove('is-invalid');
      if (passwordFeedback) passwordFeedback.textContent = '';
    }

    if (!isValid) {
      showAlert('Please correct the errors in the form before submitting', 'danger');
      return;
    }

    // Simulate login with credential validation
    try {
      btnText.textContent = 'Signing in...';
      const spinner = document.getElementById('btnSpinner');
      if (spinner) spinner.style.display = 'inline-block';
      form.querySelector('.btn-login').disabled = true;

      // Simulate API call with 1s delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Valid credentials for demo (in production, verify against your backend)
      const validCredentials = [
        { email: 'admin@gmail.com', password: 'admin123' },
        { email: 'akshay@gmail.com', password: 'akshay123' },
        { email: 'user@gmail.com', password: 'user123' },
        { email: 'demo@gmail.com', password: 'demo123' }
      ];

      // Check if credentials are valid
      const isValidCredential = validCredentials.some(cred => 
        cred.email.toLowerCase() === email.toLowerCase() && cred.password === password
      );

      if (!isValidCredential) {
        // Show specific error message for wrong credentials
        const isEmailExists = validCredentials.some(cred => 
          cred.email.toLowerCase() === email.toLowerCase()
        );
        
        if (!isEmailExists) {
          showAlert('Wrong email id. Please check your email address and try again.', 'danger');
        } else {
          showAlert('Wrong password. Please check your password and try again.', 'danger');
        }
        
        btnText.textContent = 'Sign In';
        const spinner = document.getElementById('btnSpinner');
        if (spinner) spinner.style.display = 'none';
        form.querySelector('.btn-login').disabled = false;
        return;
      }

      // Login successful
      saveCredentials(email, password, rememberMe);
      createSession(email);
      
      showAlert('Login successful! Redirecting...', 'success');
      
      // Redirect to dashboard after 1s
      setTimeout(() => {
        window.location.href = './index.html';
      }, 1000);
    } catch (error) {
      console.error('[login] Error:', error);
      const errorMessage = error.message || 'An unexpected error occurred during login';
      showAlert(`Login failed: ${errorMessage}. Please check your credentials and try again.`, 'danger');
      btnText.textContent = 'Sign In';
      const spinner = document.getElementById('btnSpinner');
      if (spinner) spinner.style.display = 'none';
      form.querySelector('.btn-login').disabled = false;
    }
  });

  // Clear validation on input
  [emailInput, passwordInput].forEach(input => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
    });
  });

  // Password strength feedback
  const strengthEl = document.getElementById('passwordStrength');
  if (passwordInput && strengthEl) {
    passwordInput.addEventListener('input', () => {
      const score = passwordStrength(passwordInput.value);
      let text = '';
      let color = '#6b7280';
      if (score === 0) { text = ''; }
      else if (score === 1) { text = 'Weak'; color = '#ef4444'; }
      else if (score === 2) { text = 'Fair'; color = '#f59e0b'; }
      else if (score === 3) { text = 'Good'; color = '#10b981'; }
      else if (score >= 4) { text = 'Strong'; color = '#059669'; }
      strengthEl.textContent = text ? `Strength: ${text}` : '';
      strengthEl.style.color = color;
    });
  }

  // Password show/hide toggle
  const pwToggle = document.querySelector('.password-toggle');
  if (pwToggle) {
    pwToggle.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type');
      if (type === 'password') {
        passwordInput.setAttribute('type', 'text');
        pwToggle.innerHTML = '<i class="bi bi-eye-slash"></i>';
        pwToggle.setAttribute('aria-label', 'Hide password');
      } else {
        passwordInput.setAttribute('type', 'password');
        pwToggle.innerHTML = '<i class="bi bi-eye"></i>';
        pwToggle.setAttribute('aria-label', 'Show password');
      }
    });
  }

  // Google sign-in (demo / simulated)
  const btnGoogle = document.getElementById('btnGoogle');
  if (btnGoogle) {
    btnGoogle.addEventListener('click', async () => {
      // For demo purposes, prompt for an email to simulate Google auth
      const gEmail = prompt('Simulate Google sign-in: enter your Google email', 'user@gmail.com');
      if (!gEmail) return;
      if (!isValidEmail(gEmail)) {
        showAlert('Invalid email address for Google sign-in. Please enter a valid email.', 'danger');
        return;
      }

      try {
        btnGoogle.disabled = true;
        const orig = btnGoogle.innerHTML;
        btnGoogle.innerHTML = 'Signing in...';
        await new Promise(r => setTimeout(r, 800));
        createSession(gEmail);
        showAlert('Signed in with Google. Redirecting...', 'success');
        setTimeout(() => { window.location.href = './index.html'; }, 800);
      } catch (err) {
        console.error('[login] Google sign-in error', err);
        const errorMsg = err.message || 'Unknown error';
        showAlert(`Google sign-in failed: ${errorMsg}`, 'danger');
      } finally {
        btnGoogle.disabled = false;
        btnGoogle.innerHTML = '<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google"> Sign in with Google';
      }
    });
  }

  // Prefill after signup (if set)
  try {
    const prefill = localStorage.getItem('prefillEmail');
    if (prefill) {
      emailInput.value = prefill;
      passwordInput.focus();
      localStorage.removeItem('prefillEmail');
    }
  } catch (e) {
    console.debug('[login] prefill check failed', e);
  }
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLoginForm);
} else {
  initLoginForm();
}
