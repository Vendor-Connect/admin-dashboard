// signup.js - simple client-side signup handler (demo)

const SIGNUP_CREDENTIALS_KEY = 'loginCredentials';
const SIGNUP_EXPIRY_DAYS = 30;

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function showAlert(message, elId = 'signupAlert') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = message;
  el.style.display = 'block';
  el.style.color = '#059669';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}

function saveCredentials(email, password) {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + SIGNUP_EXPIRY_DAYS);
  const data = { email, password: btoa(password), expiresAt: expiryDate.toISOString() };
  localStorage.setItem(SIGNUP_CREDENTIALS_KEY, JSON.stringify(data));
}

function initSignup() {
  const form = document.getElementById('signupForm');
  if (!form) return;

  const email = document.getElementById('su-email');
  const pass = document.getElementById('su-password');
  const passConf = document.getElementById('su-password-confirm');

  // Google signup button (simulated)
  const btnGoogleSignup = document.getElementById('btnGoogleSignup');
  if (btnGoogleSignup) {
    btnGoogleSignup.addEventListener('click', async () => {
      const gEmail = prompt('Simulate Google sign-up: enter your Google email', 'user@gmail.com');
      if (!gEmail) return;
      if (!isValidEmail(gEmail)) {
        showAlert('Invalid email id for Google sign-up');
        return;
      }

      // Create demo account and log in
      try {
        // Show spinner and disable button
        const spinner = document.getElementById('googleSignupSpinner');
        btnGoogleSignup.disabled = true;
        if (spinner) spinner.style.display = 'inline-block';

        // use a random password placeholder
        const demoPass = Math.random().toString(36).slice(-10);
        saveCredentials(gEmail.trim(), demoPass);
        // create a session so user is logged in immediately
        const session = { email: gEmail.trim(), loginTime: new Date().toISOString(), expiresAt: new Date(Date.now() + 24*60*60*1000).toISOString() };
        localStorage.setItem('userSession', JSON.stringify(session));
        showAlert('Signed up with Google. Redirecting...');
        setTimeout(() => { window.location.href = './index.html'; }, 800);
      } catch (e) {
        console.error('[signup] Google sign-up error', e);
        showAlert('Google sign-up failed');
      } finally {
        btnGoogleSignup.disabled = false;
        const spinner = document.getElementById('googleSignupSpinner');
        if (spinner) spinner.style.display = 'none';
      }
    });
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();

    // clear previous feedback
    [email, pass, passConf].forEach(i => i.classList.remove('is-invalid'));
    [email, pass, passConf].forEach(i => { const f = i.parentElement.querySelector('.invalid-feedback'); if (f) f.textContent = ''; });

    let ok = true;
    if (!email.value || !isValidEmail(email.value.trim())) {
      email.classList.add('is-invalid');
      email.parentElement.querySelector('.invalid-feedback').textContent = 'Invalid email id';
      ok = false;
    }

    if (!pass.value || pass.value.length < 6) {
      pass.classList.add('is-invalid');
      pass.parentElement.querySelector('.invalid-feedback').textContent = 'Password must be at least 6 characters';
      ok = false;
    }

    if (pass.value !== passConf.value) {
      passConf.classList.add('is-invalid');
      passConf.parentElement.querySelector('.invalid-feedback').textContent = 'Passwords do not match';
      ok = false;
    }

    if (!ok) return;

    // Save credentials and redirect to login
    saveCredentials(email.value.trim(), pass.value);
    // Set prefill flag so login page auto-fills email
    try { localStorage.setItem('prefillEmail', email.value.trim()); } catch (e) { console.debug('prefill store failed', e); }
    showAlert('Account created, redirecting to login...');
    setTimeout(() => { window.location.href = './login-page.html'; }, 900);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSignup);
} else {
  initSignup();
}
