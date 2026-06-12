/* ============================================================
   NYUMBA KE — Register Page JS
   ============================================================ */

let currentStep = 1;
const TOTAL_STEPS = 4;
let selectedUserType = 'renter';
let resendInterval = null;

// ---- Step management ----
function goToStep(n) {
  if (n < 1 || n > TOTAL_STEPS) return;

  // Hide current, show target
  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(`step${n}`);
  if (target) { target.classList.add('active'); }

  // Update progress indicator
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const pstep = document.getElementById(`pstep${i}`);
    const conn  = document.getElementById(`conn${i}`);
    if (!pstep) continue;
    pstep.classList.remove('active', 'done');
    if (i < n) { pstep.classList.add('done'); pstep.querySelector('.progress-step-circle').innerHTML = '✓'; }
    else if (i === n) { pstep.classList.add('active'); pstep.querySelector('.progress-step-circle').textContent = i; }
    else { pstep.querySelector('.progress-step-circle').textContent = i; }
    if (conn) conn.classList.toggle('done', i < n);
  }

  currentStep = n;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---- Step 1: Account type ----
function initStep1() {
  const cards = document.querySelectorAll('.user-type-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) { radio.checked = true; selectedUserType = radio.value; }
      updateTypeExtras();
    });
    // Auto-select first
    const radio = card.querySelector('input[type="radio"]');
    if (radio?.checked) { card.classList.add('selected'); selectedUserType = radio.value; }
  });

  document.getElementById('step1Next')?.addEventListener('click', () => {
    goToStep(2);
    updateAgentFields();
  });
}

function updateTypeExtras() {
  document.getElementById('landlordExtra').style.display = selectedUserType === 'landlord' ? 'block' : 'none';
  document.getElementById('agentExtra').style.display    = selectedUserType === 'agent'    ? 'block' : 'none';
}

function updateAgentFields() {
  const licenceGroup = document.getElementById('agentLicence');
  if (licenceGroup) licenceGroup.style.display = selectedUserType === 'agent' ? 'block' : 'none';
}

// ---- Step 2: Personal details ----
function initStep2() {
  document.getElementById('step2Back')?.addEventListener('click', () => goToStep(1));
  document.getElementById('step2Next')?.addEventListener('click', () => {
    if (!validateStep2()) return;
    goToStep(3);
  });

  // Auto-format phone
  const phone = document.getElementById('phone');
  phone?.addEventListener('input', () => {
    let v = phone.value.replace(/\D/g, '');
    if (v.startsWith('254')) v = '0' + v.slice(3);
    phone.value = v;
  });
}

function validateStep2() {
  let valid = true;
  const firstName = document.getElementById('firstName');
  const lastName  = document.getElementById('lastName');
  const email     = document.getElementById('regEmail');
  const phone     = document.getElementById('phone');

  if (!Validate.minLen(firstName.value, 2)) {
    Validate.showError(firstName, 'First name must be at least 2 characters.'); valid = false;
  } else Validate.clearError(firstName);

  if (!Validate.minLen(lastName.value, 2)) {
    Validate.showError(lastName, 'Last name must be at least 2 characters.'); valid = false;
  } else Validate.clearError(lastName);

  if (!Validate.email(email.value)) {
    Validate.showError(email, 'Enter a valid email address.'); valid = false;
  } else Validate.clearError(email);

  if (!Validate.phone(phone.value)) {
    Validate.showError(phone, 'Enter a valid Kenyan phone number (e.g. 0712 345 678).'); valid = false;
  } else Validate.clearError(phone);

  if (selectedUserType === 'agent') {
    const licence = document.getElementById('licenceNo');
    if (!Validate.minLen(licence.value, 5)) {
      Validate.showError(licence, 'Enter your RESK licence number.'); valid = false;
    } else Validate.clearError(licence);
  }

  return valid;
}

// ---- Step 3: Password ----
function initStep3() {
  document.getElementById('step3Back')?.addEventListener('click', () => goToStep(2));

  const pwInput = document.getElementById('newPassword');
  const cfInput = document.getElementById('confirmPassword');

  pwInput?.addEventListener('input', () => {
    updateStrengthMeter(pwInput.value);
    updatePasswordRules(pwInput.value);
  });

  document.getElementById('step3Next')?.addEventListener('click', async () => {
    if (!validateStep3()) return;
    const email = document.getElementById('regEmail')?.value;
    document.getElementById('verifyEmail').textContent = email;

    // Show loading on button
    const btn = document.getElementById('step3Next');
    btn.disabled = true;
    btn.innerHTML = `<span style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.6s linear infinite;vertical-align:middle;margin-right:6px;"></span>Creating…`;

    await new Promise(r => setTimeout(r, 1600));
    btn.disabled = false;
    btn.innerHTML = 'Create Account →';

    goToStep(4);
    startResendTimer(60);
    initOtp();
    Toast.success('Account created! Check your email for the verification code.', 4000);
  });
}

function validateStep3() {
  let valid = true;
  const pw  = document.getElementById('newPassword');
  const cpw = document.getElementById('confirmPassword');
  const agree = document.getElementById('agreeTerms');

  if (!Validate.minLen(pw.value, 8)) {
    Validate.showError(pw, 'Password must be at least 8 characters.'); valid = false;
  } else if (!checkPasswordRules(pw.value)) {
    Validate.showError(pw, 'Password must include an uppercase letter and a number.'); valid = false;
  } else Validate.clearError(pw);

  if (pw.value !== cpw.value) {
    Validate.showError(cpw, 'Passwords do not match.'); valid = false;
  } else Validate.clearError(cpw);

  if (!agree.checked) {
    Toast.error('Please agree to the Terms of Service to continue.', 3000);
    valid = false;
  }

  return valid;
}

function checkPasswordRules(v) {
  return v.length >= 8 && /[A-Z]/.test(v) && /[0-9]/.test(v);
}

function updatePasswordRules(v) {
  const rules = {
    'rule-length': v.length >= 8,
    'rule-upper':  /[A-Z]/.test(v),
    'rule-number': /[0-9]/.test(v),
  };
  const labels = {
    'rule-length': '✗ At least 8 characters',
    'rule-upper':  '✗ One uppercase letter',
    'rule-number': '✗ One number',
  };
  const passLabels = {
    'rule-length': '✓ At least 8 characters',
    'rule-upper':  '✓ One uppercase letter',
    'rule-number': '✓ One number',
  };
  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('pass', rules[id]);
    el.textContent = rules[id] ? passLabels[id] : labels[id];
  });
}

function updateStrengthMeter(v) {
  const fill = document.getElementById('strengthFill');
  const text = document.getElementById('strengthText');
  if (!fill || !text) return;

  let score = 0;
  if (v.length >= 8) score++;
  if (v.length >= 12) score++;
  if (/[A-Z]/.test(v)) score++;
  if (/[0-9]/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;

  const levels = [
    { pct: '0%',   color: 'transparent', label: 'Enter a password' },
    { pct: '20%',  color: '#DC2626',     label: 'Very weak' },
    { pct: '40%',  color: '#F97316',     label: 'Weak' },
    { pct: '60%',  color: '#F59E0B',     label: 'Fair' },
    { pct: '80%',  color: '#16A34A',     label: 'Strong' },
    { pct: '100%', color: '#15803D',     label: 'Very strong' },
  ];
  const level = levels[Math.min(score, 5)];
  fill.style.width = level.pct;
  fill.style.background = level.color;
  text.textContent = level.label;
  text.style.color = level.color;
}

// ---- Step 4: OTP ----
function initOtp() {
  const boxes = document.querySelectorAll('.otp-box');
  boxes.forEach((box, i) => {
    box.addEventListener('input', () => {
      box.classList.toggle('filled', box.value.length > 0);
      if (box.value.length === 1 && i < boxes.length - 1) {
        boxes[i + 1].focus();
      }
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && i > 0) {
        boxes[i - 1].focus();
      }
    });
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
      pasted.split('').slice(0, boxes.length - i).forEach((ch, j) => {
        if (boxes[i + j]) { boxes[i + j].value = ch; boxes[i + j].classList.add('filled'); }
      });
      const next = Math.min(i + pasted.length, boxes.length - 1);
      boxes[next].focus();
    });
  });

  // Auto-focus first box
  boxes[0]?.focus();

  document.getElementById('verifyBtn')?.addEventListener('click', async () => {
    const code = [...boxes].map(b => b.value).join('');
    if (code.length < 6) {
      boxes.forEach(b => { if (!b.value) b.classList.add('error'); });
      Toast.error('Enter all 6 digits of your verification code.', 3000);
      return;
    }

    boxes.forEach(b => b.classList.remove('error'));
    const btn = document.getElementById('verifyBtn');
    btn.disabled = true;
    btn.innerHTML = `<span style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:#fff;border-radius:50%;animation:spin 0.6s linear infinite;vertical-align:middle;margin-right:6px;"></span>Verifying…`;

    await new Promise(r => setTimeout(r, 1500));

    // Demo: always succeed with any 6-digit code
    if (code === '000000') {
      Toast.error('Invalid code. Please try again.', 3000);
      boxes.forEach(b => b.classList.add('error'));
      btn.disabled = false;
      btn.innerHTML = 'Verify & Activate';
    } else {
      Toast.success('Account verified! Welcome to Nyumba KE 🏠', 3500);
      setTimeout(() => { window.location.href = 'index.html'; }, 2000);
    }
  });
}

function startResendTimer(seconds) {
  const resendBtn   = document.getElementById('resendBtn');
  const timerWrap   = document.getElementById('resendTimer');
  const timerCount  = document.getElementById('timerCount');
  if (!resendBtn || !timerWrap || !timerCount) return;

  resendBtn.disabled = true;
  timerWrap.style.display = 'inline';
  timerCount.textContent = seconds;

  let remaining = seconds;
  resendInterval = setInterval(() => {
    remaining--;
    timerCount.textContent = remaining;
    if (remaining <= 0) {
      clearInterval(resendInterval);
      resendBtn.disabled = false;
      timerWrap.style.display = 'none';
    }
  }, 1000);
}

document.getElementById('resendBtn')?.addEventListener('click', () => {
  clearInterval(resendInterval);
  Toast.info('Verification code resent!', 2500);
  startResendTimer(60);
  document.querySelectorAll('.otp-box').forEach(b => { b.value = ''; b.classList.remove('filled', 'error'); });
  document.querySelector('.otp-box')?.focus();
});

// ---- Social login on register ----
function initSocialRegister() {
  // (Could add Google OAuth here)
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  initStep1();
  initStep2();
  initStep3();

  // Check URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('type') === 'landlord') {
    document.querySelector('[value="landlord"]')?.closest('.user-type-card')?.click();
  }
  if (params.get('type') === 'agent') {
    document.querySelector('[value="agent"]')?.closest('.user-type-card')?.click();
  }
});

// Spin keyframe
const spinStyle = document.createElement('style');
spinStyle.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
document.head.appendChild(spinStyle);
