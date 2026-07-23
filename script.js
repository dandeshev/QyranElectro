'use strict';

/**
 * Qyran Electro — landing page interactions
 * Author: Qyran Design
 *
 * Everything that touches phone / WhatsApp numbers reads from CONFIG below,
 * so the whole site can be repointed to a new number in one place.
 */
const CONFIG = {
  whatsappNumber: '777715555858', // used for the lead-form message (matches hero WhatsApp button)
  leadMessageTemplate: (name, phone) =>
    `Здравствуйте. Меня зовут ${name}. Мой телефон: ${phone}. Прошу связаться со мной по вопросу электромонтажных работ.`,
  modalIntervalHours: 24,
  modalStorageKey: 'qyranElectroModalLastShown',
};

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initHeader();
  initMobileNav();
  initRevealAnimations();
  initTimelineProgress();
  initCounters();
  initServiceFilters();
  initGallery();
  initTestimonials();
  initFaq();
  initFloatingActions();
  initLeadModal();
  initHeroParallax();
});

/* ---------------------------------------------------------------- */
/* Preloader                                                         */
/* ---------------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;
  const hide = () => preloader.classList.add('hidden');
  if (document.readyState === 'complete') {
    setTimeout(hide, 200);
  } else {
    window.addEventListener('load', () => setTimeout(hide, 200));
    setTimeout(hide, 1800); // safety net so the loader never blocks the page for long
  }
}

/* ---------------------------------------------------------------- */
/* Sticky header                                                     */
/* ---------------------------------------------------------------- */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;
  const toggle = () => header.classList.toggle('scrolled', window.scrollY > 24);
  toggle();
  window.addEventListener('scroll', toggle, { passive: true });
}

/* ---------------------------------------------------------------- */
/* Mobile navigation                                                  */
/* ---------------------------------------------------------------- */
function initMobileNav() {
  const burger = document.getElementById('burgerBtn');
  const nav = document.getElementById('mobileNav');
  if (!burger || !nav) return;

  const close = () => {
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
    nav.classList.remove('active');
    document.body.style.overflow = '';
  };
  const open = () => {
    burger.classList.add('active');
    burger.setAttribute('aria-expanded', 'true');
    nav.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  burger.addEventListener('click', () => {
    burger.classList.contains('active') ? close() : open();
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', close));
}

/* ---------------------------------------------------------------- */
/* Scroll reveal (Intersection Observer)                             */
/* ---------------------------------------------------------------- */
function initRevealAnimations() {
  const targets = document.querySelectorAll('.reveal, .reveal-stagger');
  if (!('IntersectionObserver' in window) || targets.length === 0) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  targets.forEach((el) => observer.observe(el));
}

/* ---------------------------------------------------------------- */
/* Timeline: connecting line fill + per-step reveal                  */
/* ---------------------------------------------------------------- */
function initTimelineProgress() {
  const timeline = document.getElementById('timeline');
  const progress = document.getElementById('timelineProgress');
  const items = document.querySelectorAll('.timeline-item');
  if (!timeline || !progress || items.length === 0) return;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.4 }
    );
    items.forEach((item) => io.observe(item));
  } else {
    items.forEach((item) => item.classList.add('is-visible'));
  }

  const updateProgress = () => {
    const rect = timeline.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const total = rect.height;
    const visible = Math.min(Math.max(viewportH * 0.65 - rect.top, 0), total);
    progress.style.height = `${(visible / total) * 100}%`;
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
}

/* ---------------------------------------------------------------- */
/* Animated counters                                                  */
/* ---------------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length === 0) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      const value = Math.round(target * eased);
      el.textContent = `${prefix}${value}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => io.observe(el));
}

/* ---------------------------------------------------------------- */
/* Services filter                                                    */
/* ---------------------------------------------------------------- */
function initServiceFilters() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.service-card');
  if (tabs.length === 0) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hide', !match);
      });
    });
  });
}

/* ---------------------------------------------------------------- */
/* Gallery lightbox                                                   */
/* ---------------------------------------------------------------- */
function initGallery() {
  const items = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  if (items.length === 0 || !lightbox || !img) return;

  let currentIndex = 0;

  const show = (index) => {
    currentIndex = (index + items.length) % items.length;
    const source = items[currentIndex].querySelector('img');
    img.src = source.src;
    img.alt = source.alt;
  };
  const open = (index) => {
    show(index);
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  };

  items.forEach((item, index) => item.addEventListener('click', () => open(index)));
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => show(currentIndex - 1));
  nextBtn.addEventListener('click', () => show(currentIndex + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(currentIndex - 1);
    if (e.key === 'ArrowRight') show(currentIndex + 1);
  });
}

/* ---------------------------------------------------------------- */
/* Testimonials carousel                                              */
/* ---------------------------------------------------------------- */
function initTestimonials() {
  const track = document.getElementById('testimonialSlides');
  const slides = track ? Array.from(track.children) : [];
  const dotsWrap = document.getElementById('testDots');
  const prevBtn = document.getElementById('testPrev');
  const nextBtn = document.getElementById('testNext');
  if (!track || slides.length === 0) return;

  let index = 0;
  let autoplayTimer = null;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Отзыв ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function render() {
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
  }
  function goTo(i) {
    index = (i + slides.length) % slides.length;
    render();
    restartAutoplay();
  }

  prevBtn.addEventListener('click', () => goTo(index - 1));
  nextBtn.addEventListener('click', () => goTo(index + 1));

  function restartAutoplay() {
    clearInterval(autoplayTimer);
    autoplayTimer = setInterval(() => goTo(index + 1), 6500);
  }

  const wrap = track.closest('.testimonial-wrap');
  wrap.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
  wrap.addEventListener('mouseleave', restartAutoplay);

  // basic touch swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) goTo(index + (delta < 0 ? 1 : -1));
  }, { passive: true });

  render();
  restartAutoplay();
}

/* ---------------------------------------------------------------- */
/* FAQ accordion                                                      */
/* ---------------------------------------------------------------- */
function initFaq() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach((item) => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      items.forEach((other) => {
        other.classList.remove('active');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add('active');
        question.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });
}

/* ---------------------------------------------------------------- */
/* Floating actions: back-to-top visibility                          */
/* ---------------------------------------------------------------- */
function initFloatingActions() {
  const toTop = document.getElementById('toTop');
  if (!toTop) return;
  const toggle = () => toTop.classList.toggle('show', window.scrollY > 700);
  toggle();
  window.addEventListener('scroll', toggle, { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------------------------------------------------------------- */
/* Hero parallax (subtle)                                             */
/* ---------------------------------------------------------------- */
function initHeroParallax() {
  const media = document.querySelector('.hero-media img');
  const hero = document.getElementById('hero');
  if (!media || !hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('scroll', () => {
    const rect = hero.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const offset = window.scrollY * 0.12;
    media.style.transform = `translateY(${offset}px) scale(1.08)`;
  }, { passive: true });
}

/* ---------------------------------------------------------------- */
/* Lead modal: shows once per 24h, opens WhatsApp on submit          */
/* ---------------------------------------------------------------- */
function initLeadModal() {
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalClose');
  const form = document.getElementById('leadForm');
  if (!overlay || !form) return;

  const open = () => {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  const shouldShowModal = () => {
    try {
      const last = localStorage.getItem(CONFIG.modalStorageKey);
      if (!last) return true;
      const hoursPassed = (Date.now() - parseInt(last, 10)) / (1000 * 60 * 60);
      return hoursPassed >= CONFIG.modalIntervalHours;
    } catch (e) {
      return false; // localStorage unavailable — fail silently, don't force the popup
    }
  };
  const markShown = () => {
    try { localStorage.setItem(CONFIG.modalStorageKey, Date.now().toString()); } catch (e) { /* no-op */ }
  };

  if (shouldShowModal()) {
    setTimeout(() => { open(); markShown(); }, 4000);
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) close();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    if (!name || !phone) return;

    const message = CONFIG.leadMessageTemplate(name, phone);
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
    close();
    form.reset();
  });
}
