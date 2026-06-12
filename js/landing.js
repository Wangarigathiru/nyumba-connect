/* ============================================================
   NYUMBA KE — Landing Page JS
   ============================================================ */

const PROPERTIES = [
  {
    id: 1, type: 'rent', featured: true,
    title: '2 Bed Apartment', location: 'Westlands, Nairobi',
    price: 45000, period: '/mo', beds: 2, baths: 2, sqft: 880,
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=500&q=80',
    badge: 'featured', badgeText: '⭐ Featured'
  },
  {
    id: 2, type: 'sale',
    title: '4 Bed Townhouse', location: 'Karen, Nairobi',
    price: 18500000, beds: 4, baths: 3, sqft: 2200,
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=500&q=80',
    badge: 'sale', badgeText: 'For Sale'
  },
  {
    id: 3, type: 'rent',
    title: 'Studio Apartment', location: 'Kilimani, Nairobi',
    price: 22000, period: '/mo', beds: 'Studio', baths: 1, sqft: 420,
    image: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=500&q=80',
    badge: 'rent', badgeText: 'For Rent'
  },
  {
    id: 4, type: 'rent', featured: true,
    title: '3 Bed Apartment', location: 'Lavington, Nairobi',
    price: 75000, period: '/mo', beds: 3, baths: 2, sqft: 1350,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500&q=80',
    badge: 'featured', badgeText: '⭐ Featured'
  },
  {
    id: 5, type: 'sale',
    title: '5 Bed Villa', location: 'Runda, Nairobi',
    price: 65000000, beds: 5, baths: 4, sqft: 4800,
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=500&q=80',
    badge: 'sale', badgeText: 'For Sale'
  },
  {
    id: 6, type: 'rent',
    title: '1 Bed Apartment', location: 'South B, Nairobi',
    price: 18000, period: '/mo', beds: 1, baths: 1, sqft: 560,
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500&q=80',
    badge: 'rent', badgeText: 'For Rent'
  },
];

function formatPrice(property) {
  const n = property.price;
  if (n >= 1_000_000) return `KES ${(n/1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `KES ${(n/1_000).toFixed(0)}K`;
  return `KES ${n.toLocaleString()}`;
}

function renderCard(p) {
  const card = document.createElement('article');
  card.className = 'property-card reveal';
  card.setAttribute('data-type', p.type);
  card.setAttribute('data-featured', p.featured ? 'true' : 'false');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `${p.title} in ${p.location}`);

  card.innerHTML = `
    <div class="property-card-img">
      <img src="${p.image}" alt="${p.title} in ${p.location}" loading="lazy" />
      <span class="property-card-badge ${p.badge}">${p.badgeText || p.badge}</span>
      <button class="property-card-save" aria-label="Save to wishlist">🤍</button>
    </div>
    <div class="property-card-body">
      <div class="property-card-price">${formatPrice(p)}${p.period || ''}</div>
      <div class="property-card-title">${p.title}</div>
      <div class="property-card-loc">📍 ${p.location}</div>
      <div class="property-card-meta">
        <span title="Bedrooms">🛏 ${p.beds} bed${p.beds !== 1 ? 's' : ''}</span>
        <span title="Bathrooms">🚿 ${p.baths} bath${p.baths !== 1 ? 's' : ''}</span>
        <span title="Size">📐 ${p.sqft.toLocaleString()} sqft</span>
      </div>
    </div>
  `;

  // Save button
  card.querySelector('.property-card-save').addEventListener('click', e => {
    e.stopPropagation();
    const btn = e.currentTarget;
    btn.classList.toggle('saved');
    btn.innerHTML = btn.classList.contains('saved') ? '❤️' : '🤍';
    Toast.success(btn.classList.contains('saved') ? 'Added to wishlist' : 'Removed from wishlist', 2200);
  });

  // Click to open (could link to detail page)
  card.addEventListener('click', () => {
    Toast.info(`Viewing ${p.title} in ${p.location}`, 2500);
  });

  card.addEventListener('keydown', e => {
    if (e.key === 'Enter') card.click();
  });

  return card;
}

function renderGrid(filter = 'all') {
  const grid = document.getElementById('propertyGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const filtered = PROPERTIES.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'featured') return p.featured;
    return p.type === filter;
  });

  filtered.forEach((p, i) => {
    const card = renderCard(p);
    card.style.transitionDelay = `${i * 0.07}s`;
    grid.appendChild(card);
  });

  // Re-trigger scroll reveal for new cards
  setTimeout(() => initScrollReveal(), 50);
}

function initFilterButtons() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGrid(btn.dataset.filter || 'all');
    });
  });
}

function initSearchTabs() {
  document.querySelectorAll('.search-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
}

function initSearchBtn() {
  const btn = document.getElementById('searchBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const loc = document.getElementById('location-search')?.value;
    const type = document.getElementById('property-type')?.value;
    const budget = document.getElementById('budget')?.value;
    if (!loc && !type && !budget) {
      Toast.info('Enter a location or filter to search', 2500);
      return;
    }
    // Animate button
    btn.disabled = true;
    btn.innerHTML = `<span style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.5);border-top-color:#fff;border-radius:50%;animation:spin 0.6s linear infinite;"></span> Searching…`;
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg> Search`;
      Toast.info(`Showing results for ${loc || 'all areas'}`, 2800);
      // Scroll to listings
      document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 1200);
  });
}

function initHeroTags() {
  document.querySelectorAll('.hero-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      const area = tag.dataset.area;
      const input = document.getElementById('location-search');
      if (input) { input.value = area; input.focus(); }
    });
  });
}

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal:not(.visible)');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  els.forEach(el => io.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  renderGrid('all');
  initFilterButtons();
  initSearchTabs();
  initSearchBtn();
  initHeroTags();
  initSearchAutocomplete('location-search');
  initScrollReveal();

  // Animate hero elements in sequence
  const heroEls = document.querySelectorAll('.hero .reveal');
  heroEls.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 200 + i * 120);
  });
});
