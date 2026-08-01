/**
 * DESH BIDESH TOUR AND TRAVELS — MAIN JAVASCRIPT
 * Pure Vanilla JS + GSAP 3 + ScrollTrigger + SplitText + Lenis
 * No frameworks, no npm — CDN only
 */

'use strict';

/* ============================================================
   1. LENIS SMOOTH SCROLL
   ============================================================ */
let lenis;

function initLenis() {
  try {
    if (typeof Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothTouch: false,
      touchMultiplier: 2,
    });

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  } catch (e) {
    // Lenis unavailable — native scroll is fine
  }
}


/* ============================================================
   2. PRELOADER
   ============================================================ */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  document.body.classList.add('preloader-active');

  let dismissed = false;

  const hidePreloader = () => {
    if (dismissed) return;
    dismissed = true;

    preloader.classList.add('preloader--hidden');
    document.body.classList.remove('preloader-active');

    setTimeout(() => {
      preloader.style.display = 'none';
      animateHero();
    }, 650);
  };

  // Show preloader for at least 1.8s, then hide on load
  const scheduleHide = () => setTimeout(hidePreloader, 1800);

  if (document.readyState === 'complete') {
    scheduleHide();
  } else {
    window.addEventListener('load', scheduleHide);
  }

  // Absolute safety net — always hide after 4 seconds no matter what
  setTimeout(hidePreloader, 4000);
}


/* ============================================================
   3. HERO ANIMATIONS (GSAP + SplitText)
   ============================================================ */
function animateHero() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Ornament expands
  tl.to('.hero__ornament', { opacity: 1, duration: 0 }, 0);
  tl.from('.hero__ornament-line', { scaleX: 0, duration: 0.8, stagger: 0.12, ease: 'power2.out' }, 0);
  tl.from('.hero__ornament-diamond', { opacity: 0, scale: 0, duration: 0.4 }, 0.5);

  // Eyebrow
  tl.to('.hero__eyebrow', { opacity: 1, y: 0, duration: 0.6 }, 0.4);

  // Headline
  fallbackHeadlineAnimation(tl);

  // Subtitle
  tl.to('.hero__subtitle', { opacity: 1, y: 0, duration: 0.7 }, '-=0.3');

  // CTA
  tl.to('.hero__cta-group', { opacity: 1, y: 0, duration: 0.6 }, '-=0.4');

  // Badges scatter in with stagger
  tl.to('.hero__badge', {
    opacity: 1,
    y: 0,
    stagger: 0.08,
    duration: 0.7,
    ease: 'back.out(1.4)',
  }, '-=0.6');

  // Stats bar
  tl.from('.hero__stats', { y: 40, opacity: 0, duration: 0.8, ease: 'power2.out' }, '-=0.5');

  // Scroll indicator
  tl.to('.hero__scroll', { opacity: 1, duration: 0.6 }, '-=0.4');
}

function fallbackHeadlineAnimation(tl) {
  tl.from('#heroLine1', {
    opacity: 0,
    y: 60,
    duration: 0.9,
    ease: 'power3.out',
  }, '-=0.3');

  tl.from('#heroLine2', {
    opacity: 0,
    y: 60,
    duration: 0.9,
    ease: 'power3.out',
  }, '-=0.6');
}


/* ============================================================
   4. NAVBAR
   ============================================================ */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const overlay   = document.getElementById('mobileOverlay');
  const mobileLinks = document.querySelectorAll('.navbar__mobile-link');
  const navLinks    = document.querySelectorAll('.navbar__link');

  if (!navbar) return;

  // Scroll: make navbar solid
  const onScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('navbar--scrolled');
    } else {
      navbar.classList.remove('navbar--scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  // Hamburger toggle
  if (hamburger && overlay) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('is-open');
      overlay.classList.toggle('is-open', isOpen);
      overlay.setAttribute('aria-hidden', String(!isOpen));
      hamburger.setAttribute('aria-expanded', String(isOpen));

      // Pause/resume lenis
      if (lenis) {
        isOpen ? lenis.stop() : lenis.start();
      }
    });

    // Close on mobile link click
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('is-open');
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        hamburger.setAttribute('aria-expanded', 'false');
        if (lenis) lenis.start();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hamburger.classList.contains('is-open')) {
        hamburger.classList.remove('is-open');
        overlay.classList.remove('is-open');
        overlay.setAttribute('aria-hidden', 'true');
        hamburger.setAttribute('aria-expanded', 'false');
        if (lenis) lenis.start();
      }
    });
  }

  // Active section highlight using IntersectionObserver
  const sections = document.querySelectorAll('section[id]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle(
              'active',
              link.getAttribute('data-section') === id
            );
          });
        }
      });
    },
    { rootMargin: '-40% 0px -40% 0px' }
  );

  sections.forEach((section) => observer.observe(section));

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target && lenis) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -80 });
      }
    });
  });
}


/* ============================================================
   5. SERVICES SECTION — GSAP ScrollTrigger
   ============================================================ */
function initServicesAnimations() {
  const cards = document.querySelectorAll('.service-card');
  if (!cards.length) return;

  // Section header line animation
  gsap.from('.services .section-header__line', {
    scrollTrigger: {
      trigger: '.services',
      start: 'top 75%',
    },
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.8,
    ease: 'power3.out',
  });

  gsap.from('.services .section-header__eyebrow, .services .section-header__title, .services .section-header__desc', {
    scrollTrigger: {
      trigger: '.services',
      start: 'top 75%',
    },
    opacity: 0,
    y: 30,
    stagger: 0.15,
    duration: 0.7,
    ease: 'power3.out',
  });

  // Service cards stagger in
  gsap.to(cards, {
    scrollTrigger: {
      trigger: '.services__grid',
      start: 'top 70%',
    },
    opacity: 1,
    y: 0,
    rotation: 0,
    stagger: {
      each: 0.12,
      from: 'start',
    },
    duration: 0.75,
    ease: 'back.out(1.5)',
  });

  // 3D tilt effect on hover (CSS handles it, but we can enhance)
  cards.forEach((card) => {
    card.addEventListener('mousemove', onCardMouseMove);
    card.addEventListener('mouseleave', onCardMouseLeave);
  });
}

function onCardMouseMove(e) {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const cx = rect.width / 2;
  const cy = rect.height / 2;
  const tiltX = ((y - cy) / cy) * 8;
  const tiltY = ((cx - x) / cx) * 8;

  gsap.to(card, {
    rotateX: tiltX,
    rotateY: tiltY,
    transformPerspective: 800,
    duration: 0.4,
    ease: 'power1.out',
    overwrite: 'auto',
  });
}

function onCardMouseLeave(e) {
  const card = e.currentTarget;
  gsap.to(card, {
    rotateX: 0,
    rotateY: 0,
    duration: 0.5,
    ease: 'power2.out',
    overwrite: 'auto',
  });
}


/* ============================================================
   6. DESTINATIONS — GRID with scroll-triggered stagger
   ============================================================ */
function initDestinationsScroll() {
  // Old horizontal scroll removed — now a grid with scroll-triggered stagger
  if (!window.ScrollTrigger) return;

  gsap.to('.dest-card', {
    scrollTrigger: {
      trigger: '.dest-grid',
      start: 'top 80%',
    },
    opacity: 1,
    y: 0,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.08,
  });
}


/* ============================================================
   7. SPECIAL DESTINATIONS — PARALLAX
   ============================================================ */
function initSpecialSection() {
  const specialSection = document.querySelector('.special-section');
  if (!specialSection) return;

  // Section header
  gsap.from('.special-section .section-header__eyebrow, .special-section .section-header__title, .special-section .section-header__line, .special-section .section-header__desc', {
    scrollTrigger: {
      trigger: specialSection,
      start: 'top 75%',
    },
    opacity: 0,
    y: 35,
    stagger: 0.15,
    duration: 0.7,
    ease: 'power3.out',
  });

  // Cards animate in
  gsap.from('.special-card', {
    scrollTrigger: {
      trigger: '.special-section__cards',
      start: 'top 75%',
    },
    opacity: 0,
    y: 70,
    stagger: 0.2,
    duration: 0.9,
    ease: 'power3.out',
  });

  // Parallax: subtle vertical movement as you scroll through
  const cards = document.querySelectorAll('.special-card');
  cards.forEach((card, i) => {
    const dir = i % 2 === 0 ? -15 : -25;
    gsap.to(card, {
      yPercent: dir,
      ease: 'none',
      scrollTrigger: {
        trigger: specialSection,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });
}


/* ============================================================
   8. WHY CHOOSE US — COUNTER + REASON ANIMATIONS
   ============================================================ */
function initWhyUsSection() {
  const section = document.querySelector('.why-us');
  if (!section) return;

  // Left panel text
  gsap.from('.why-us__title', {
    scrollTrigger: {
      trigger: section,
      start: 'top 75%',
    },
    opacity: 0,
    x: -40,
    duration: 0.8,
    ease: 'power3.out',
  });

  // Counter animation
  const counters = document.querySelectorAll('.why-us__stat-number');

  counters.forEach((counter) => {
    const target = parseInt(counter.getAttribute('data-target'), 10);
    const suffix = counter.getAttribute('data-suffix') || '';

    gsap.fromTo(
      counter,
      { innerText: 0 },
      {
        innerText: target,
        duration: 2.2,
        ease: 'power1.inOut',
        scrollTrigger: {
          trigger: counter,
          start: 'top 85%',
        },
        snap: { innerText: 1 },
        onUpdate() {
          const val = Math.ceil(parseFloat(this.targets()[0].innerText));
          this.targets()[0].textContent = val + suffix;
        },
        onComplete() {
          counter.textContent = target + suffix;
        },
      }
    );
  });

  // Reason cards slide in from right
  const reasons = document.querySelectorAll('.why-us__reason');
  reasons.forEach((reason, i) => {
    gsap.to(reason, {
      scrollTrigger: {
        trigger: reason,
        start: 'top 85%',
      },
      opacity: 1,
      x: 0,
      duration: 0.7,
      delay: i * 0.12,
      ease: 'power2.out',
    });
  });
}


/* ============================================================
   8b. OUR OFFICE — PHOTO GRID + LIGHTBOX (all 13 photos on click)
   ============================================================ */

// Full photo set for the lightbox — the grid on the page only shows a
// curated 5, but every one of these is reachable via prev/next once open.
const OFFICE_PHOTOS = [
  { src: 'images/office/office-01-storefront.jpg', alt: 'The Desh Bidesh Tours and Travels team standing together outside our Dhaka office' },
  { src: 'images/office/office-02-team-desks.jpg', alt: 'Our travel consultants at work in front of the world map wall' },
  { src: 'images/office/office-03-desk-solo.jpg', alt: 'A travel consultant reviewing our services at his desk' },
  { src: 'images/office/office-04-team-group.jpg', alt: 'The wider team gathered together in the office' },
  { src: 'images/office/office-05-desk-solo.jpg', alt: 'A travel consultant planning a trip beside the world map' },
  { src: 'images/office/office-06-selfie.jpg', alt: 'A candid team selfie, everyone gathered together after a busy day' },
  { src: 'images/office/office-07-desk-solo.jpg', alt: 'A travel consultant assisting a client at his desk' },
  { src: 'images/office/office-08-glass.jpg', alt: "A team briefing seen through the office's glass wall" },
  { src: 'images/office/office-09-desk-solo.jpg', alt: 'A travel consultant reviewing a booking at his desk' },
  { src: 'images/office/office-10-glass.jpg', alt: "The team in discussion, seen through the office's glass wall" },
  { src: 'images/office/office-11-desk-solo.jpg', alt: 'A travel consultant at his desk, ready to help plan your journey' },
  { src: 'images/office/office-12-glass.jpg', alt: "Another view of the team at work, seen through the office's glass wall" },
  { src: 'images/office/office-13-desk-solo.jpg', alt: 'A travel consultant at his desk in front of the world map mural' },
];

function initOfficeSection() {
  const photos = document.querySelectorAll('.office__photo');
  if (!photos.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lightbox = initOfficeLightbox(OFFICE_PHOTOS);

  // ── Entrance reveal: curtain wipe + soft tilt-in, staggered ──
  if (reduceMotion) {
    gsap.set(photos, { opacity: 1, clearProps: 'all' });
  } else {
    gsap.from(photos, {
      scrollTrigger: {
        trigger: '.office__gallery',
        start: 'top 85%',
      },
      clipPath: 'inset(100% 0% 0% 0%)',
      opacity: 0,
      scale: 1.12,
      rotate: (i) => (i % 2 === 0 ? -3 : 3),
      duration: 1,
      stagger: 0.1,
      ease: 'power4.out',
    });
  }

  // ── Scroll parallax: each photo's inner layer drifts as the page scrolls ──
  if (!reduceMotion) {
    photos.forEach((photo) => {
      const inner = photo.querySelector('.office__photo-inner');
      if (!inner) return;
      gsap.fromTo(inner,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: photo,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    });

    // ── Magnetic 3D tilt on hover (mouse only) ──
    photos.forEach((photo) => {
      photo.addEventListener('mousemove', onOfficePhotoMouseMove);
      photo.addEventListener('mouseleave', onOfficePhotoMouseLeave);
    });
  }

  // Each grid card opens the lightbox at its matching position in the full 13-photo set
  photos.forEach((photo) => {
    const index = parseInt(photo.dataset.index, 10) || 0;
    photo.addEventListener('click', () => lightbox.open(index));
    photo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        lightbox.open(index);
      }
    });
  });
}

function onOfficePhotoMouseMove(e) {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const cx = rect.width / 2;
  const cy = rect.height / 2;
  const tiltX = ((y - cy) / cy) * 6;
  const tiltY = ((cx - x) / cx) * 6;

  gsap.to(card, {
    rotateX: tiltX,
    rotateY: tiltY,
    y: -6,
    transformPerspective: 900,
    transformOrigin: 'center',
    duration: 0.5,
    ease: 'power1.out',
    overwrite: 'auto',
  });
}

function onOfficePhotoMouseLeave(e) {
  const card = e.currentTarget;
  gsap.to(card, {
    rotateX: 0,
    rotateY: 0,
    y: 0,
    duration: 0.6,
    ease: 'power2.out',
    overwrite: 'auto',
  });
}


/* ============================================================
   8c. OFFICE GALLERY LIGHTBOX — prev/next viewer with crossfade
   ============================================================ */
function initOfficeLightbox(slides) {
  const lightbox       = document.getElementById('lightbox');
  const lightboxImg     = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxPrev    = document.getElementById('lightboxPrev');
  const lightboxNext    = document.getElementById('lightboxNext');
  if (!lightbox || !lightboxImg) return { open: () => {} };

  let currentIndex = 0;
  let isAnimating = false;

  function renderSlide(index, direction) {
    const slide = slides[index];
    if (!slide) return;

    const finish = () => {
      lightboxImg.src = slide.src;
      lightboxImg.alt = slide.alt;
      lightboxCaption.textContent = slide.alt || '';
      lightboxCounter.textContent = `${index + 1} / ${slides.length}`;

      if (window.gsap) {
        gsap.fromTo(lightboxImg,
          { opacity: 0, x: direction === 'next' ? 28 : direction === 'prev' ? -28 : 0, scale: 0.97 },
          { opacity: 1, x: 0, scale: 1, duration: 0.45, ease: 'power2.out', onComplete: () => { isAnimating = false; } }
        );
      } else {
        isAnimating = false;
      }
    };

    if (window.gsap && direction) {
      isAnimating = true;
      gsap.to(lightboxImg, {
        opacity: 0,
        x: direction === 'next' ? -28 : 28,
        scale: 0.97,
        duration: 0.28,
        ease: 'power2.in',
        onComplete: finish,
      });
    } else {
      finish();
    }
  }

  function openLightbox(index) {
    currentIndex = index;
    renderSlide(currentIndex, null);
    lightbox.classList.add('is-active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function goTo(direction) {
    if (isAnimating || !slides.length) return;
    currentIndex = direction === 'next'
      ? (currentIndex + 1) % slides.length
      : (currentIndex - 1 + slides.length) % slides.length;
    renderSlide(currentIndex, direction);
  }

  lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', () => goTo('next'));
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => goTo('prev'));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') goTo('next');
    if (e.key === 'ArrowLeft') goTo('prev');
  });

  return { open: openLightbox };
}


/* ============================================================
   9. PROCESS / HOW IT WORKS
   ============================================================ */
function initProcessSection() {
  const steps = document.querySelectorAll('.process__step');
  if (!steps.length) return;

  // Section header
  gsap.from('.process .section-header__eyebrow, .process .section-header__title, .process .section-header__line, .process .section-header__desc', {
    scrollTrigger: {
      trigger: '.process',
      start: 'top 75%',
    },
    opacity: 0,
    y: 30,
    stagger: 0.15,
    duration: 0.7,
    ease: 'power3.out',
  });

  // Steps animate in sequence
  gsap.to(steps, {
    scrollTrigger: {
      trigger: '.process__timeline',
      start: 'top 75%',
    },
    opacity: 1,
    y: 0,
    stagger: {
      each: 0.18,
      from: 'start',
    },
    duration: 0.7,
    ease: 'back.out(1.5)',
  });
}


/* ============================================================
   10. CONTACT SECTION
   ============================================================ */
function initContactSection() {
  const contact = document.querySelector('.contact');
  if (!contact) return;

  gsap.from('.contact__title, .contact__subtitle', {
    scrollTrigger: {
      trigger: contact,
      start: 'top 75%',
    },
    opacity: 0,
    x: -40,
    stagger: 0.15,
    duration: 0.8,
    ease: 'power3.out',
  });

  gsap.from('.contact__detail-item', {
    scrollTrigger: {
      trigger: '.contact__details',
      start: 'top 85%',
    },
    opacity: 0,
    x: -30,
    stagger: 0.12,
    duration: 0.6,
    ease: 'power2.out',
  });

  gsap.from('.contact__form', {
    scrollTrigger: {
      trigger: contact,
      start: 'top 70%',
    },
    opacity: 0,
    x: 50,
    duration: 0.9,
    ease: 'power3.out',
  });

  // Form submit handler (static — no backend)
  const form = document.querySelector('.contact__form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn  = form.querySelector('button[type="submit"]');
      const span = btn.querySelector('span');
      const icon = btn.querySelector('i');

      const origText = span.textContent;
      const origIcon = icon.className;

      span.textContent = 'Message Sent!';
      icon.className   = 'fa-solid fa-circle-check';
      btn.style.background = '#27ae60';

      setTimeout(() => {
        span.textContent = origText;
        icon.className   = origIcon;
        btn.style.background = '';
        form.reset();
      }, 3500);
    });
  }
}


/* ============================================================
   11. BACK TO TOP BUTTON
   ============================================================ */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener(
    'scroll',
    () => {
      btn.classList.toggle('is-visible', window.scrollY > 600);
    },
    { passive: true }
  );

  btn.addEventListener('click', () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}


/* ============================================================
   12. SECTION HEADERS — GENERIC SCROLL ANIMATIONS
   ============================================================ */
function initSectionLineAnimations() {
  // Animate all section-header__line elements
  document.querySelectorAll('.section-header__line').forEach((line) => {
    gsap.from(line, {
      scrollTrigger: {
        trigger: line,
        start: 'top 85%',
      },
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 0.8,
      ease: 'power3.out',
    });
  });
}


/* ============================================================
   13. DESTINATIONS HEADER ANIMATION
   ============================================================ */
function initDestinationsHeader() {
  if (!window.ScrollTrigger) return;
  gsap.from('.destinations-title', {
    scrollTrigger: { trigger: '.destinations-header', start: 'top 80%' },
    opacity: 0, y: 40, duration: 0.8, ease: 'power3.out',
  });
  gsap.from('.destinations-header__line', {
    scrollTrigger: { trigger: '.destinations-header', start: 'top 80%' },
    scaleX: 0, duration: 0.6, delay: 0.3, ease: 'power2.out',
  });
  gsap.from('.destinations-header__sub', {
    scrollTrigger: { trigger: '.destinations-header', start: 'top 80%' },
    opacity: 0, y: 20, duration: 0.6, delay: 0.4, ease: 'power2.out',
  });
}


/* ============================================================
   14. FOOTER ANIMATION
   ============================================================ */
function initFooterAnimation() {
  gsap.from('.footer__col', {
    scrollTrigger: {
      trigger: '.footer__top',
      start: 'top 85%',
    },
    opacity: 0,
    y: 30,
    stagger: 0.12,
    duration: 0.6,
    ease: 'power2.out',
  });
}


/* ============================================================
   15. NAVBAR SCROLL PROGRESS INDICATOR (thin gold line)
   ============================================================ */
function initScrollProgress() {
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    width: 0%;
    background: linear-gradient(90deg, #C9A84C, #F0C674);
    z-index: 10000;
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(progressBar);

  const updateProgress = () => {
    const scrollTop    = window.scrollY;
    const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
    const progress     = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}


/* ============================================================
   16. KEYBOARD NAVIGATION SUPPORT
   ============================================================ */
function initKeyboardNav() {
  // Service cards
  document.querySelectorAll('.service-card[tabindex]').forEach((card) => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const link = card.querySelector('a, .service-card__cta');
        if (link) link.click();
      }
    });
  });

  // Destination cards
  document.querySelectorAll('.dest-card[tabindex]').forEach((card) => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const link = card.querySelector('a');
        if (link) link.click();
      }
    });
  });
}


/* ============================================================
   17. REGISTER GSAP PLUGINS & INIT ALL
   ============================================================ */
function init() {
  // Register GSAP plugins (safe even if SplitText is not licensed — just won't be usable)
  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  if (window.SplitText) {
    gsap.registerPlugin(SplitText);
  }

  // Initialize Lenis
  initLenis();

  // Spider net
  initSpiderNet();

  // Preloader (hero animations called from inside after preloader hides)
  initPreloader();

  // All other inits
  initNavbar();
  initScrollProgress();
  initBackToTop();
  initKeyboardNav();

  // Scroll-triggered sections
  initServicesAnimations();
  initDestinationsHeader();
  initDestinationsScroll();
  initSpecialSection();
  initWhyUsSection();
  initOfficeSection();
  initProcessSection();
  initContactSection();
  initFooterAnimation();

  // Refresh ScrollTrigger after fonts load
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  }
}


/* ============================================================
   17b. SPIDER NET — canvas lines between floating badges
   ============================================================ */
function initSpiderNet() {
  const canvas = document.querySelector('.hero__canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const hero = document.querySelector('.hero');
  const MAX_DIST = 420;   // max px between nodes to draw a line
  const DOT_RADIUS = 3;   // glow dot at each badge center
  let rafId;
  let running = true;

  function resize() {
    canvas.width  = hero.offsetWidth;
    canvas.height = hero.offsetHeight;
  }

  function getNodes() {
    const heroRect = hero.getBoundingClientRect();
    return Array.from(document.querySelectorAll('.hero__badge'))
      .filter(b => getComputedStyle(b).display !== 'none')
      .map(b => {
        const r = b.getBoundingClientRect();
        const isGold = b.classList.contains('hero__badge--gold');
        return {
          x: r.left + r.width  / 2 - heroRect.left,
          y: r.top  + r.height / 2 - heroRect.top,
          gold: isGold,
        };
      });
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const nodes = getNodes();

    // Draw lines between nearby nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.45;
          const isSpecial = a.gold || b.gold;

          // Gold for special connections, teal-white for normal
          const lineColor = isSpecial
            ? `rgba(201, 168, 76, ${alpha})`
            : `rgba(180, 210, 240, ${alpha * 0.7})`;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = isSpecial ? 0.8 : 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw glow dots at each node
    nodes.forEach(node => {
      const color = node.gold
        ? 'rgba(201, 168, 76, 0.9)'
        : 'rgba(180, 210, 255, 0.7)';
      const glowColor = node.gold
        ? 'rgba(201, 168, 76, 0.25)'
        : 'rgba(100, 180, 255, 0.15)';

      // Outer glow
      const grad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, DOT_RADIUS * 4);
      grad.addColorStop(0, glowColor);
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(node.x, node.y, DOT_RADIUS * 4, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Core dot
      ctx.beginPath();
      ctx.arc(node.x, node.y, DOT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    rafId = requestAnimationFrame(draw);
  }

  // Stop when hero scrolls out of view (performance)
  const observer = new IntersectionObserver(entries => {
    running = entries[0].isIntersecting;
    if (running) draw();
    else cancelAnimationFrame(rafId);
  }, { threshold: 0 });
  observer.observe(hero);

  window.addEventListener('resize', resize, { passive: true });
  resize();
  draw();
}


/* ============================================================
   18. START
   ============================================================ */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
