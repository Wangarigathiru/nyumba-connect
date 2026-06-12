/* ============================================================
   NYUMBA KE — Login Page JS
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const form     = document.getElementById('loginForm');
  const loginBtn = document.getElementById('loginBtn');
  const emailInput    = document.getElementById('email');
  const passwordInput = document.getElementById('password');

  // ---- Input real-time validation ----
  emailInput?.addEventListener('blur', () => {
    if (!Validate.required(emailInput.value)) {
      Validate.showError(emailInput, 'Email is required.');
    } else if (!Validate.email(emailInput.value)) {
      Validate.showError(emailInput, 'Enter a valid email address.');
    } else {
      Validate.clearError(emailInput);
    }
  });

  passwordInput?.addEventListener('blur', () => {
    if (!Validate.required(passwordInput.value)) {
      Validate.showError(passwordInput, 'Password is required.');
    } else if (!Validate.minLen(passwordInput.value, 6)) {
      Validate.showError(passwordInput, 'Password must be at least 6 characters.');
    } else {
      Validate.clearError(passwordInput);
    }
  });

  emailInput?.addEventListener('input', () => Validate.clearError(emailInput));
  passwordInput?.addEventListener('input', () => Validate.clearError(passwordInput));

  // ---- Form submit ----
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    Validate.clearAll(form);

    let valid = true;

    if (!Validate.required(emailInput.value)) {
      Validate.showError(emailInput, 'Email is required.'); valid = false;
    } else if (!Validate.email(emailInput.value)) {
      Validate.showError(emailInput, 'Enter a valid email address.'); valid = false;
    }

    if (!Validate.required(passwordInput.value)) {
      Validate.showError(passwordInput, 'Password is required.'); valid = false;
    } else if (!Validate.minLen(passwordInput.value, 6)) {
      Validate.showError(passwordInput, 'Password must be at least 6 characters.'); valid = false;
    }

    if (!valid) return;

    // Simulate loading
    loginBtn.disabled = true;
    const origText = loginBtn.innerHTML;
    loginBtn.innerHTML = `<span style="display:inline-block;width:18px;height:18px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.6s linear infinite;vertical-align:middle;margin-right:6px;"></span>Signing in…`;

    await new Promise(r => setTimeout(r, 1600));

    loginBtn.disabled = false;
    loginBtn.innerHTML = origText;

    // Demo: show success and redirect
    Toast.success('Welcome back to Nyumba KE! 🏠', 2800);
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1800);
  });

  // ---- Social login buttons ----
  document.getElementById('googleBtn')?.addEventListener('click', () => {
    Toast.info('Google login coming soon', 2500);
  });
  document.getElementById('facebookBtn')?.addEventListener('click', () => {
    Toast.info('Facebook login coming soon', 2500);
  });

  // ---- Forgot password modal ----
  const forgotBtn   = document.getElementById('forgotBtn');
  const forgotModal = document.getElementById('forgotModal');
  const forgotClose = document.getElementById('forgotClose');
  const forgotForm  = document.getElementById('forgotForm');
  const forgotEmailInput = document.getElementById('forgotEmail');

  forgotBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    forgotModal.classList.add('open');
    forgotModal.setAttribute('aria-hidden', 'false');
    forgotEmailInput?.focus();
  });

  forgotClose?.addEventListener('click', closeModal);

  forgotModal?.addEventListener('click', (e) => {
    if (e.target === forgotModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  function closeModal() {
    forgotModal.classList.remove('open');
    forgotModal.setAttribute('aria-hidden', 'true');
  }

  forgotForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = forgotEmailInput?.value;

    if (!Validate.email(email)) {
      Validate.showError(forgotEmailInput, 'Enter a valid email address.');
      return;
    }

    const btn = forgotForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<span style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.6s linear infinite;vertical-align:middle;margin-right:6px;"></span>Sending…';

    await new Promise(r => setTimeout(r, 1400));

    closeModal();
    Toast.success(`Reset link sent to ${email}`, 3500);
    btn.disabled = false;
    btn.innerHTML = 'Send Reset Link';
    forgotForm.reset();
  });

  // ---- Check for ?redirect param and pre-fill ----
  const params = new URLSearchParams(window.location.search);
  if (params.get('email')) emailInput.value = params.get('email');
});

// Spin animation for inline loaders
const spinStyle = document.createElement('style');
spinStyle.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
document.head.appendChild(spinStyle);
