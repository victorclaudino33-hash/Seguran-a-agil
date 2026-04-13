/* =============================================
   AEGIS SECURITY — JAVASCRIPT
   Módulos: Header, Menu, Scroll Animations,
            Slider, Formulário, WhatsApp Float
   ============================================= */

'use strict';

/* ---- DOM READY ---- */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initScrollAnimations();
  initSlider();
  initContactForm();
  initSmoothScroll();
  initCounterAnimations();
});

/* ============================================
   HEADER — Scroll color change
   ============================================ */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run once on load
}

/* ============================================
   MOBILE MENU — Hamburger toggle
   ============================================ */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');
  if (!hamburger || !navMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu when a nav link is clicked
  navMenu.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      hamburger.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
      navMenu.classList.remove('open');
      hamburger.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

/* ============================================
   SCROLL ANIMATIONS — IntersectionObserver
   ============================================ */
function initScrollAnimations() {
  const targets = document.querySelectorAll('[data-animate]');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger delay based on sibling index
          const siblings = entry.target.parentElement
            ? [...entry.target.parentElement.querySelectorAll('[data-animate]')]
            : [];
          const index = siblings.indexOf(entry.target);
          const delay = index * 80;

          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);

          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  targets.forEach(el => observer.observe(el));
}

/* ============================================
   COUNTER ANIMATIONS — Authority numbers
   ============================================ */
function initCounterAnimations() {
  const numbers = document.querySelectorAll('.authority__number');
  if (!numbers.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  numbers.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  // Extract the numeric part, keeping suffix em tag
  const fullText   = el.innerHTML;
  const suffix     = fullText.match(/<em>(.*?)<\/em>/)?.[0] || '';
  const suffixText = fullText.match(/<em>(.*?)<\/em>/)?.[1] || '';
  const rawNum     = parseInt(fullText.replace(/<[^>]+>/g, '').trim(), 10);

  if (isNaN(rawNum)) return;

  const duration = 1500;
  const start    = performance.now();

  const tick = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current  = Math.round(ease * rawNum);

    el.innerHTML = `${current}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.innerHTML = `${rawNum}${suffix}`;
    }
  };

  requestAnimationFrame(tick);
}

/* ============================================
   SLIDER — Portfolio carousel
   ============================================ */
function initSlider() {
  const track     = document.getElementById('sliderTrack');
  const prevBtn   = document.getElementById('sliderPrev');
  const nextBtn   = document.getElementById('sliderNext');
  const dotsEl    = document.getElementById('sliderDots');

  if (!track || !prevBtn || !nextBtn) return;

  const cards      = track.querySelectorAll('.portfolio__card');
  const total      = cards.length;
  let current      = 0;
  let autoInterval = null;

  // Calculate visible cards based on viewport
  function getVisibleCount() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function getMaxIndex() {
    return Math.max(0, total - getVisibleCount());
  }

  // Build dots
  function buildDots() {
    if (!dotsEl) return;
    dotsEl.innerHTML = '';
    const max = getMaxIndex();
    for (let i = 0; i <= max; i++) {
      const dot = document.createElement('button');
      dot.className = `portfolio__dot${i === current ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(dot);
    }
  }

  function updateDots() {
    if (!dotsEl) return;
    dotsEl.querySelectorAll('.portfolio__dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  // Move to a specific slide
  function goTo(index) {
    const max = getMaxIndex();
    current = Math.max(0, Math.min(index, max));

    const cardWidth  = cards[0].getBoundingClientRect().width;
    const gap        = 24;
    const offset     = current * (cardWidth + gap);

    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  // Navigation buttons
  prevBtn.addEventListener('click', () => {
    goTo(current - 1);
    resetAuto();
  });

  nextBtn.addEventListener('click', () => {
    goTo(current + 1 > getMaxIndex() ? 0 : current + 1);
    resetAuto();
  });

  // Auto-play
  function startAuto() {
    autoInterval = setInterval(() => {
      goTo(current + 1 > getMaxIndex() ? 0 : current + 1);
    }, 4500);
  }

  function resetAuto() {
    clearInterval(autoInterval);
    startAuto();
  }

  // Touch / swipe support
  let touchStartX = 0;
  let touchEndX   = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        goTo(current + 1 > getMaxIndex() ? 0 : current + 1);
      } else {
        goTo(current - 1);
      }
      resetAuto();
    }
  }, { passive: true });

  // Rebuild on resize
  window.addEventListener('resize', () => {
    buildDots();
    goTo(0);
  });

  // Initialize
  buildDots();
  goTo(0);
  startAuto();

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(autoInterval));
  track.addEventListener('mouseleave', startAuto);
}

/* ============================================
   CONTACT FORM — Validation & Submit
   ============================================ */
function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    const name    = form.querySelector('#name');
    const phone   = form.querySelector('#phone');
    const service = form.querySelector('#service');
    let valid     = true;

    [name, phone, service].forEach(field => {
      if (!field) return;
      if (!field.value.trim()) {
        highlightError(field);
        valid = false;
      } else {
        clearError(field);
      }
    });

    if (!valid) return;

    // Phone format validation
    const phoneRaw = phone.value.replace(/\D/g, '');
    if (phoneRaw.length < 10) {
      highlightError(phone);
      return;
    }

    // Simulate form submission
    const submitBtn = form.querySelector('.contact__submit');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    setTimeout(() => {
      form.reset();
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Enviar Solicitação <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

      if (success) {
        success.classList.add('show');
        setTimeout(() => success.classList.remove('show'), 6000);
      }
    }, 1200);
  });

  // Phone mask
  const phoneInput = form.querySelector('#phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (value.length > 6) {
        value = `(${value.slice(0,2)}) ${value.slice(2,7)}-${value.slice(7)}`;
      } else if (value.length > 2) {
        value = `(${value.slice(0,2)}) ${value.slice(2)}`;
      } else if (value.length > 0) {
        value = `(${value}`;
      }
      e.target.value = value;
    });
  }

  // Clear error on focus
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('focus', () => clearError(field));
  });
}

function highlightError(field) {
  field.style.borderColor = '#c8102e';
  field.style.boxShadow   = '0 0 0 3px rgba(200,16,46,0.15)';
}

function clearError(field) {
  field.style.borderColor = '';
  field.style.boxShadow   = '';
}

/* ============================================
   SMOOTH SCROLL — Anchor links
   ============================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const headerHeight = document.getElementById('header')?.offsetHeight || 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ============================================
   ACTIVE NAV LINK — Highlight on scroll
   ============================================ */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav__link');

  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(link => {
            const href = link.getAttribute('href')?.replace('#', '');
            link.style.color = href === entry.target.id
              ? '#c8102e'
              : '';
          });
        }
      });
    },
    {
      threshold: 0.4,
      rootMargin: '-80px 0px -40% 0px',
    }
  );

  sections.forEach(section => observer.observe(section));
})();
