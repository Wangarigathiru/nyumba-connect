/* ============================================================
   NYUMBA KE — Shared JavaScript
   ============================================================ */

// ---- Toast Notification System ----
const Toast = (() => {
  let container;
  function getContainer() {
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }
  function show(message, type = 'info', duration = 3800) {
    const c = getContainer();
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span class="toast-icon"></span><span>${message}</span>`;
    c.appendChild(t);
    requestAnimationFrame(() => { requestAnimationFrame(() => { t.classList.add('show'); }); });
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 400);
    }, duration);
  }
  return { show, success: (m,d) => show(m,'success',d), error: (m,d) => show(m,'error',d), info: (m,d) => show(m,'info',d) };
})();

// ---- Mobile Menu ----
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hamburger || !mobileMenu) return;
  hamburger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ---- Scroll Reveal ----
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// ---- Sticky Nav Shadow ----
function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.style.boxShadow = window.scrollY > 10 ? '0 4px 24px rgba(0,0,0,0.08)' : '0 1px 0 #E8EDF5';
  }, { passive: true });
}

// ---- Save / Wishlist toggle ----
function initSaveButtons() {
  document.querySelectorAll('.property-card-save').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.classList.toggle('saved');
      const saved = btn.classList.contains('saved');
      btn.innerHTML = saved ? '❤️' : '🤍';
      Toast.success(saved ? 'Saved to wishlist' : 'Removed from wishlist', 2200);
    });
  });
}

// ---- Tab switching ----
function initTabs() {
  document.querySelectorAll('.tabs').forEach(tabs => {
    tabs.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabs.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const container = tabs.closest('[data-tabs-container]') || document;
        container.querySelectorAll('.tab-panel').forEach(p => {
          p.style.display = p.id === target ? 'block' : 'none';
        });
      });
    });
  });
}

// ---- Smooth counter animation ----
function animateCounter(el, from, to, duration = 1800) {
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + (to - from) * eased).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target, 0, parseInt(e.target.dataset.count));
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => io.observe(c));
}

// ---- Form validation helpers ----
const Validate = {
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  phone: v => /^(\+?254|0)[17]\d{8}$/.test(v.replace(/\s/g,'')),
  minLen: (v, n) => v.trim().length >= n,
  required: v => v.trim().length > 0,
  showError(input, msg) {
    input.classList.add('error');
    const err = input.closest('.form-group')?.querySelector('.field-error');
    if (err) { err.textContent = msg; err.classList.add('visible'); }
  },
  clearError(input) {
    input.classList.remove('error');
    const err = input.closest('.form-group')?.querySelector('.field-error');
    if (err) err.classList.remove('visible');
  },
  clearAll(form) { form.querySelectorAll('input, select, textarea').forEach(i => Validate.clearError(i)); }
};

// ---- Toggle password visibility ----
function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.innerHTML = isText ? '👁️' : '🙈';
    });
  });
}

// ---- Preloader ----
function initPreloader() {
  const pl = document.getElementById('preloader');
  if (!pl) return;
  window.addEventListener('load', () => {
    pl.style.opacity = '0';
    setTimeout(() => pl.remove(), 400);
  });
}

// ---- Number formatting ----
function formatKES(n) {
  if (n >= 1_000_000) return `KES ${(n/1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `KES ${(n/1_000).toFixed(0)}K`;
  return `KES ${n.toLocaleString()}`;
}

// ---- Lazy image loading ----
function initLazyImages() {
  const imgs = document.querySelectorAll('img[data-src]');
  if (!imgs.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.src = e.target.dataset.src;
        e.target.removeAttribute('data-src');
        io.unobserve(e.target);
      }
    });
  });
  imgs.forEach(i => io.observe(i));
}

// ---- Search bar autocomplete (mock data) ----
const NAIROBI_AREAS = [
  'Westlands', 'Kilimani', 'Kileleshwa', 'Lavington', 'Karen',
  'Runda', 'Muthaiga', 'Parklands', 'Upperhill', 'CBD',
  'South B', 'South C', 'Langata', 'Embakasi', 'Kasarani',
  'Ruaka', 'Kahawa West', 'Githurai', 'Thika Road', 'Ngong Road',
  'Mombasa Road', 'Rongai', 'Kitengela', 'Syokimau', 'Mlolongo'
];

function initSearchAutocomplete(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  let dropdown;
  input.addEventListener('input', () => {
    const val = input.value.toLowerCase();
    if (dropdown) dropdown.remove();
    if (!val) return;
    const matches = NAIROBI_AREAS.filter(a => a.toLowerCase().includes(val));
    if (!matches.length) return;
    dropdown = document.createElement('div');
    dropdown.className = 'autocomplete-dropdown';
    dropdown.style.cssText = `position:absolute;top:100%;left:0;right:0;background:#fff;border:1.5px solid #E8EDF5;border-top:none;border-radius:0 0 12px 12px;box-shadow:0 8px 24px rgba(0,0,0,0.1);z-index:50;overflow:hidden;`;
    matches.slice(0,6).forEach(area => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:10px 14px;cursor:pointer;font-size:0.9rem;display:flex;align-items:center;gap:8px;';
      item.innerHTML = `📍 ${area}, Nairobi`;
      item.addEventListener('mouseenter', () => item.style.background = '#F0F5FF');
      item.addEventListener('mouseleave', () => item.style.background = '');
      item.addEventListener('click', () => { input.value = area; dropdown.remove(); dropdown = null; });
      dropdown.appendChild(item);
    });
    const wrap = input.closest('.input-wrap') || input.parentElement;
    wrap.style.position = 'relative';
    wrap.appendChild(dropdown);
  });
  document.addEventListener('click', e => {
    if (dropdown && !dropdown.contains(e.target) && e.target !== input) {
      dropdown.remove(); dropdown = null;
    }
  });
}

// ---- Init all on DOM ready ----
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initMobileMenu();
  initNavScroll();
  initScrollReveal();
  initCounters();
  initTabs();
  initSaveButtons();
  initPasswordToggles();
  initLazyImages();
});

window.Toast = Toast;
window.Validate = Validate;
window.formatKES = formatKES;
window.initSearchAutocomplete = initSearchAutocomplete;
