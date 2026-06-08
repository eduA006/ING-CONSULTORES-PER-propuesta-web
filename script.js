/**
 * ============================================================
 *  ING CONSULTORES PERÚ – script.js
 *  Vanilla JavaScript ES6+ | Interactive Features
 * ============================================================
 */

'use strict';

/* =====================================================================
   0. APPLY THEME EARLY – prevent flash of wrong theme
   ===================================================================== */
(function () {
  const saved = localStorage.getItem('ing-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved === 'dark' || (!saved && prefersDark)) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();

/* =====================================================================
   1. PARTICLE BACKGROUND (Hero Canvas)
   ===================================================================== */

class ParticleSystem {
  constructor(canvasId) {
    this.canvas  = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx     = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse   = { x: null, y: null };
    this.animFrame = null;
    this.init();
    this.bindEvents();
    this.animate();
  }

  init() {
    this.resize();
    this.particles = [];
    const count = Math.min(90, Math.floor((this.canvas.width * this.canvas.height) / 12000));
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle() {
    return {
      x:        Math.random() * this.canvas.width,
      y:        Math.random() * this.canvas.height,
      vx:       (Math.random() - 0.5) * 0.5,
      vy:       (Math.random() - 0.5) * 0.5,
      radius:   Math.random() * 2 + 0.8,
      alpha:    Math.random() * 0.5 + 0.1,
      color:    Math.random() > 0.5 ? '96,165,250' : '255,255,255',
    };
  }

  resize() {
    this.canvas.width  = this.canvas.offsetWidth;
    this.canvas.height = this.canvas.offsetHeight;
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.init();
    });
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });
    this.canvas.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  drawConnections() {
    const maxDist = 130;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i];
        const b = this.particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.18;
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.strokeStyle = `rgba(96,165,250,${opacity})`;
          this.ctx.lineWidth = 0.8;
          this.ctx.stroke();
        }
      }
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawConnections();

    this.particles.forEach(p => {
      // Mouse repulsion
      if (this.mouse.x !== null) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          const force = (100 - dist) / 100;
          p.vx += (dx / dist) * force * 0.3;
          p.vy += (dy / dist) * force * 0.3;
        }
      }

      // Damping
      p.vx *= 0.98;
      p.vy *= 0.98;

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Wrap edges
      if (p.x < 0) p.x = this.canvas.width;
      if (p.x > this.canvas.width) p.x = 0;
      if (p.y < 0) p.y = this.canvas.height;
      if (p.y > this.canvas.height) p.y = 0;

      // Draw particle
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      this.ctx.fill();
    });

    this.animFrame = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
  }
}

/* =====================================================================
   2. SCROLL PROGRESS BAR
   ===================================================================== */

function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const scrollTop    = window.scrollY;
    const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
    const pct          = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width    = `${Math.min(pct, 100)}%`;
  }, { passive: true });
}

/* =====================================================================
   3. NAVIGATION – scroll effects, active link, mobile menu
   ===================================================================== */

function initNavigation() {
  const nav          = document.getElementById('main-nav');
  const hamburger    = document.getElementById('hamburger-btn');
  const navLinks     = document.getElementById('nav-links');
  const allNavLinks  = navLinks ? navLinks.querySelectorAll('.nav-link') : [];
  const sections     = document.querySelectorAll('section[id]');

  // Scroll class
  const onScroll = () => {
    if (window.scrollY > 60) {
      nav.classList.add('nav-scrolled');
    } else {
      nav.classList.remove('nav-scrolled');
    }
    updateActiveLink();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // initial

  // Active link based on scroll position
  function updateActiveLink() {
    const scrollY = window.scrollY + 120;
    let current = '';
    sections.forEach(section => {
      if (scrollY >= section.offsetTop) {
        current = section.getAttribute('id');
      }
    });

    allNavLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href && href === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  // Mobile menu toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      navLinks.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    allNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && navLinks.classList.contains('open')) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = nav ? nav.offsetHeight + 8 : 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* =====================================================================
   4. SCROLL REVEAL ANIMATIONS (Intersection Observer)
   ===================================================================== */

function initScrollReveal() {
  const revealEls = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right, .reveal-timeline'
  );

  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold:  0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  revealEls.forEach(el => observer.observe(el));
}

/* =====================================================================
   5. ANIMATED COUNTERS (Intersection Observer)
   ===================================================================== */

function initCounters() {
  const statCards = document.querySelectorAll('.stat-card');
  if (!statCards.length) return;

  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  function animateCounter(el, target, suffix, duration = 2200) {
    const start    = performance.now();
    const isSmall  = target <= 20;

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOutCubic(progress);
      const current  = Math.floor(eased * target);
      el.textContent = current.toLocaleString('es-PE') + (progress >= 1 ? suffix : '');
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card   = entry.target;
        const numEl  = card.querySelector('.stat-number');
        if (!numEl || card.dataset.counted) return;

        card.dataset.counted = 'true';
        card.classList.add('counted');

        const target = parseInt(numEl.dataset.target, 10);
        const suffix = numEl.dataset.suffix || '';

        // Animate fill bars
        const fill = card.querySelector('.stat-bar-fill');
        if (fill) {
          const targetWidth = fill.style.width;
          fill.style.width = '0';
          requestAnimationFrame(() => {
            fill.style.transition = 'width 1.5s cubic-bezier(0.4,0,0.2,1) 0.3s';
            fill.style.width = targetWidth;
          });
        }

        animateCounter(numEl, target, suffix);
        statObserver.unobserve(card);
      }
    });
  }, { threshold: 0.4 });

  statCards.forEach(card => statObserver.observe(card));
}

/* =====================================================================
   6. SERVICE CARD TOGGLE (Expandable Details)
   ===================================================================== */

function initServiceCards() {
  const cards = document.querySelectorAll('.service-card');

  cards.forEach(card => {
    const toggle  = card.querySelector('.service-toggle');
    const details = card.querySelector('.service-details');
    const text    = toggle ? toggle.querySelector('.toggle-text') : null;

    if (!toggle || !details) return;

    const openCard = () => {
      details.classList.add('expanded');
      toggle.classList.add('active');
      toggle.setAttribute('aria-expanded', 'true');
      if (text) text.textContent = 'Ver menos';
    };

    const closeCard = () => {
      details.classList.remove('expanded');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      if (text) text.textContent = 'Ver más';
    };

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = details.classList.contains('expanded');
      if (isExpanded) closeCard(); else openCard();
    });

    // Keyboard accessibility
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle.click();
      }
    });
  });
}

/* =====================================================================
   7. INTERACTIVE PERU MAP
   ===================================================================== */

const LOCATION_DATA = {
  talara: {
    name:    'Talara',
    type:    'Sede Norte',
    services: [
      'Cursos Profesionales',
      'Diplomados Especializados',
      'Capacitación Corporativa',
      'Consultoría Empresarial',
      'Seguridad y Salud Ocupacional',
    ],
    contact: [
      { label: 'Dirección', value: 'Av. Principal — Talara, Piura' },
      { label: 'Teléfono',  value: '+51 XXX XXX XXX' },
      { label: 'Horario',   value: 'Lun–Vie 8:00 AM – 6:00 PM' },
    ],
  },
  piura: {
    name:    'Piura',
    type:    'Sede Principal',
    services: [
      'Cursos Profesionales',
      'Cursos Virtuales',
      'Diplomados Especializados',
      'Recursos Humanos',
      'Psicología Organizacional',
      'Consultoría Empresarial',
    ],
    contact: [
      { label: 'Dirección', value: 'Centro Empresarial — Piura' },
      { label: 'Teléfono',  value: '+51 XXX XXX XXX' },
      { label: 'Email',     value: 'piura@ingconsultoresperu.com' },
      { label: 'Horario',   value: 'Lun–Vie 8:00 AM – 7:00 PM' },
    ],
  },
  enace: {
    name:    'Enace',
    type:    'Sede Piura',
    services: [
      'Cursos Profesionales',
      'Cursos Virtuales',
      'Diplomados Especializados',
      'Recursos Humanos',
      'Capacitación In-House',
    ],
    contact: [
      { label: 'Dirección', value: 'Urb. Enace — Piura' },
      { label: 'Teléfono',  value: '+51 XXX XXX XXX' },
      { label: 'Horario',   value: 'Lun–Vie 8:00 AM – 6:00 PM' },
    ],
  },
};

function initInteractiveMap() {
  const markers        = document.querySelectorAll('.map-marker');
  const mobileButtons  = document.querySelectorAll('.mobile-loc-btn');
  const defaultPanel   = document.getElementById('location-default');
  const detailPanel    = document.getElementById('location-detail');
  const closeBtn       = document.getElementById('location-close-btn');

  const locName     = document.getElementById('loc-name');
  const locType     = document.getElementById('loc-type');
  const locServices = document.getElementById('loc-services');
  const locContact  = document.getElementById('loc-contact');

  let activeMarker = null;

  function showLocation(locationKey) {
    const data = LOCATION_DATA[locationKey];
    if (!data) return;

    // Update text content
    locName.textContent = data.name;
    locType.textContent = data.type;

    // Services list
    locServices.innerHTML = data.services
      .map(s => `<div class="loc-service-item">${s}</div>`)
      .join('');

    // Contact details
    locContact.innerHTML = data.contact
      .map(c => `
        <div class="loc-contact-item">
          <span class="loc-contact-label">${c.label}:</span>
          <span>${c.value}</span>
        </div>
      `).join('');

    // Toggle panels
    defaultPanel.classList.add('hidden');
    detailPanel.classList.remove('hidden');

    // Highlight active marker on SVG
    document.querySelectorAll('.map-marker').forEach(m => {
      m.style.filter = m.dataset.location === locationKey ? 'drop-shadow(0 0 8px #60A5FA)' : '';
    });

    // Highlight active mobile button
    mobileButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.location === locationKey);
    });
  }

  function hideLocation() {
    defaultPanel.classList.remove('hidden');
    detailPanel.classList.add('hidden');
    document.querySelectorAll('.map-marker').forEach(m => { m.style.filter = ''; });
    mobileButtons.forEach(btn => btn.classList.remove('active'));
  }

  // SVG Map Markers
  markers.forEach(marker => {
    marker.addEventListener('click', () => showLocation(marker.dataset.location));
    marker.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showLocation(marker.dataset.location);
      }
    });
  });

  // Mobile Buttons
  mobileButtons.forEach(btn => {
    btn.addEventListener('click', () => showLocation(btn.dataset.location));
  });

  // Close Button
  if (closeBtn) {
    closeBtn.addEventListener('click', hideLocation);
  }
}

/* =====================================================================
   8. TESTIMONIALS SLIDER
   ===================================================================== */

function initTestimonialsSlider() {
  const slides       = document.querySelectorAll('.testimonial-slide');
  const dotsContainer = document.getElementById('testimonial-dots');
  const prevBtn      = document.getElementById('testimonial-prev-btn');
  const nextBtn      = document.getElementById('testimonial-next-btn');

  if (!slides.length) return;

  let current    = 0;
  let autoTimer  = null;
  const INTERVAL = 5000;

  // Create dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = `testimonial-dot${i === 0 ? ' active' : ''}`;
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Ir al testimonio ${i + 1}`);
    dot.setAttribute('aria-selected', String(i === 0));
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.testimonial-dot');

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');

    current = (index + slides.length) % slides.length;

    slides[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');

    resetTimer();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    autoTimer = setInterval(next, INTERVAL);
  }

  function resetTimer() {
    clearInterval(autoTimer);
    startTimer();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); });

  // Keyboard navigation on slider
  const slider = document.getElementById('testimonials-slider');
  if (slider) {
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    });
  }

  // Pause on hover
  const wrapper = document.querySelector('.testimonials-slider-wrapper');
  if (wrapper) {
    wrapper.addEventListener('mouseenter', () => clearInterval(autoTimer));
    wrapper.addEventListener('mouseleave', startTimer);
  }

  // Touch swipe support
  let touchStartX = 0;
  if (slider) {
    slider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? next() : prev();
      }
    }, { passive: true });
  }

  startTimer();
}

/* =====================================================================
   9. PARTNERSHIPS CAROUSEL (Infinite Scroll)
   ===================================================================== */

function initCarousel() {
  const track = document.getElementById('carousel-track');
  if (!track) return;
  // The CSS animation handles infinite scroll via transform.
  // JavaScript just ensures the animation is running correctly.
  // On hover, CSS pauses the animation via animation-play-state.
}

/* =====================================================================
   10. TIMELINE ANIMATION (Intersection Observer)
   ===================================================================== */

function initTimeline() {
  const timelineItems = document.querySelectorAll('.timeline-item');
  const lineFill      = document.getElementById('timeline-line-fill');

  if (!timelineItems.length) return;

  let revealedCount = 0;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealedCount++;

        // Animate the progress line proportionally
        if (lineFill) {
          const progress = (revealedCount / timelineItems.length) * 100;
          lineFill.style.height = `${progress}%`;
        }

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold:  0.3,
    rootMargin: '0px 0px -60px 0px',
  });

  timelineItems.forEach(item => observer.observe(item));
}

/* =====================================================================
   11. CONTACT FORM VALIDATION
   ===================================================================== */

function initContactForm() {
  const form       = document.getElementById('contact-form');
  const submitBtn  = document.getElementById('contact-submit-btn');
  const submitText = document.getElementById('submit-text');
  const successMsg = document.getElementById('form-success');

  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('contact-name'),    error: document.getElementById('error-name'),    validate: (v) => v.trim().length >= 2 ? '' : 'Por favor ingresa tu nombre completo.' },
    email:   { el: document.getElementById('contact-email'),   error: document.getElementById('error-email'),   validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Ingresa un correo electrónico válido.' },
    service: { el: document.getElementById('contact-service'), error: document.getElementById('error-service'), validate: (v) => v ? '' : 'Selecciona un servicio de interés.' },
    message: { el: document.getElementById('contact-message'), error: document.getElementById('error-message'), validate: (v) => v.trim().length >= 10 ? '' : 'El mensaje debe tener al menos 10 caracteres.' },
  };

  // Live validation
  Object.values(fields).forEach(({ el, error, validate }) => {
    if (!el) return;
    el.addEventListener('blur', () => {
      const msg = validate(el.value);
      error.textContent = msg;
      el.style.borderColor = msg ? '#EF4444' : (el.value ? '#10B981' : '');
    });
    el.addEventListener('input', () => {
      if (error.textContent) {
        const msg = validate(el.value);
        error.textContent = msg;
        el.style.borderColor = msg ? '#EF4444' : '';
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Validate all fields
    let isValid = true;
    Object.values(fields).forEach(({ el, error, validate }) => {
      if (!el) return;
      const msg = validate(el.value);
      error.textContent = msg;
      el.style.borderColor = msg ? '#EF4444' : '#10B981';
      if (msg) isValid = false;
    });

    if (!isValid) return;

    // Simulate form submission
    submitBtn.disabled = true;
    if (submitText) submitText.textContent = 'Enviando…';

    setTimeout(() => {
      form.style.display = 'none';
      if (successMsg) {
        successMsg.classList.remove('hidden');
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 1500);
  });
}

/* =====================================================================
   12. BACK TO TOP BUTTON
   ===================================================================== */

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* =====================================================================
   13. FOOTER YEAR
   ===================================================================== */

function initFooterYear() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* =====================================================================
   14. HERO ENTRANCE ANIMATIONS
   ===================================================================== */

function initHeroAnimations() {
  const heroEls = document.querySelectorAll('.hero-section .reveal-up');
  heroEls.forEach((el, i) => {
    el.style.transitionDelay = `${0.2 + i * 0.15}s`;
    // Trigger after a brief delay so CSS transition fires
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.add('revealed');
      });
    });
  });
}

/* =====================================================================
   15. WHY SECTION – Animated Checkmarks
   ===================================================================== */

function initWhySection() {
  const whyCards = document.querySelectorAll('.why-card');
  if (!whyCards.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('revealed');
          // Animate the checkmark icon
          const check = entry.target.querySelector('.why-check');
          if (check) {
            check.style.transform = 'scale(0)';
            check.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
            setTimeout(() => {
              check.style.transform = 'scale(1)';
            }, 50);
          }
        }, i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  whyCards.forEach(card => observer.observe(card));
}

/* =====================================================================
   16. COLLAGE CARDS – Staggered entrance
   ===================================================================== */

function initCollageCards() {
  const cards = document.querySelectorAll('.collage-card');
  const badge = document.querySelector('.collage-center-badge');

  const allEls = [...cards, badge].filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        allEls.forEach((el, i) => {
          setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = el.style.transform
              ? el.style.transform.replace('scale(0.8)', 'scale(1)')
              : 'scale(1)';
          }, i * 120);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  // Initial state
  allEls.forEach(el => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const collage = document.querySelector('.image-collage');
  if (collage) observer.observe(collage);
}

/* =====================================================================
   17. STAT BARS – initial animation
   ===================================================================== */

function initStatBars() {
  // stat-bar-fill widths are animated in the counter logic above
  // This just ensures initial state is reset to 0
  document.querySelectorAll('.stat-bar-fill').forEach(fill => {
    const targetW = fill.style.width;
    fill.dataset.targetWidth = targetW;
    fill.style.width = '0';
  });
}

/* =====================================================================
   18. SMOOTH NAV LINK ACTIVE HIGHLIGHTS
   ===================================================================== */

function initNavHighlight() {
  const sections   = document.querySelectorAll('section[id]');
  const navLinks   = document.querySelectorAll('.nav-link');

  const observerOpts = {
    rootMargin: '-30% 0px -60% 0px',
    threshold:  0,
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, observerOpts);

  sections.forEach(section => sectionObserver.observe(section));
}

/* =====================================================================
   19. CARD HOVER 3D TILT EFFECT
   ===================================================================== */

function initCardTilt() {
  const cards = document.querySelectorAll('.service-card, .stat-card, .why-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width / 2;
      const cy     = rect.height / 2;
      const rotX   = ((y - cy) / cy) * -4;
      const rotY   = ((x - cx) / cx) * 4;
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* =====================================================================
   20. KEYBOARD TRAP – Mobile Menu Accessibility
   ===================================================================== */

function initKeyboardTrap() {
  const nav       = document.getElementById('main-nav');
  const hamburger = document.getElementById('hamburger-btn');
  const navLinks  = document.getElementById('nav-links');

  if (!nav || !hamburger || !navLinks) return;

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      hamburger.focus();
    }
  });
}

/* =====================================================================
   21. SCROLL-TRIGGERED PARTNER SECTION
   ===================================================================== */

function initPartnerReveal() {
  const section = document.querySelector('.partnerships-section');
  if (!section) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const track = document.getElementById('carousel-track');
        if (track) {
          track.style.animationPlayState = 'running';
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  observer.observe(section);
}

/* =====================================================================
   22. PERFORMANCE – Passive Event Listeners & Lazy Loading
   ===================================================================== */

function initPerformanceOptimizations() {
  // Intersection Observer for lazy-load images (if any)
  if ('loading' in HTMLImageElement.prototype) {
    document.querySelectorAll('img').forEach(img => {
      img.loading = 'lazy';
    });
  }
}

/* =====================================================================
   23. DARK / LIGHT THEME TOGGLE
   ===================================================================== */

function initThemeToggle() {
  const btn   = document.getElementById('theme-toggle-btn');
  const html  = document.documentElement;
  const KEY   = 'ing-theme';

  if (!btn) return;

  // Sync initial aria-label to match current theme
  function syncLabel() {
    const isDark = html.getAttribute('data-theme') === 'dark';
    btn.setAttribute(
      'aria-label',
      isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
    );
    btn.setAttribute('title', isDark ? 'Tema claro' : 'Tema oscuro');
  }

  syncLabel();

  btn.addEventListener('click', () => {
    const isDark = html.getAttribute('data-theme') === 'dark';

    if (isDark) {
      // Switch to light
      html.removeAttribute('data-theme');
      localStorage.setItem(KEY, 'light');
    } else {
      // Switch to dark
      html.setAttribute('data-theme', 'dark');
      localStorage.setItem(KEY, 'dark');
    }

    syncLabel();

    // Brief scale animation on click
    btn.style.transform = 'rotate(360deg) scale(1.15)';
    btn.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
    setTimeout(() => {
      btn.style.transform = '';
      btn.style.transition = '';
    }, 500);
  });

  // Respect system-level theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(KEY)) {
      // Only auto-switch if user hasn't manually set a preference
      if (e.matches) {
        html.setAttribute('data-theme', 'dark');
      } else {
        html.removeAttribute('data-theme');
      }
      syncLabel();
    }
  });
}

/* =====================================================================
   INIT – Orchestrate all features on DOMContentLoaded
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Core UI
  initScrollProgress();
  initNavigation();
  initNavHighlight();
  initFooterYear();
  initBackToTop();
  initThemeToggle();

  // Hero
  initHeroAnimations();
  new ParticleSystem('particle-canvas');

  // Scroll Reveals
  initScrollReveal();
  initTimeline();

  // Interactive Sections
  initServiceCards();
  initInteractiveMap();
  initWhySection();
  initCollageCards();

  // Data & Animations
  initCounters();
  initStatBars();

  // Sliders & Carousels
  initTestimonialsSlider();
  initCarousel();
  initPartnerReveal();

  // Effects
  initCardTilt();

  // Forms
  initContactForm();

  // Accessibility
  initKeyboardTrap();
  initPerformanceOptimizations();

  console.log('%cING CONSULTORES PERÚ', 'font-size:18px;font-weight:bold;color:#1D4ED8;');
  console.log('%cSitio web cargado correctamente ✓', 'color:#60A5FA;font-size:12px;');
});

/* =====================================================================
   WINDOW EVENTS – Handle resize gracefully
   ===================================================================== */

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Re-initialize timeline line height
    const lineFill = document.getElementById('timeline-line-fill');
    if (lineFill && parseFloat(lineFill.style.height) > 0) {
      // Keep current state
    }
  }, 250);
}, { passive: true });
