/* ============================================================
   LUMINA — script.js
   Handles: navbar, mobile menu, dark mode, scroll animations,
            smooth scrolling, scroll-to-top
============================================================ */

(function () {
  'use strict';

  /* ─── Element References ─── */
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('hamburger');
  const navLinks    = document.getElementById('navLinks');
  const themeToggle = document.getElementById('themeToggle');
  const scrollTopBtn = document.getElementById('scrollTop');
  const fadeEls     = document.querySelectorAll('.fade-in');
  const allNavLinks = document.querySelectorAll('.nav-link');

  /* ============================================================
     1. NAVBAR — Scroll Shadow & Shrink
  ============================================================ */
  function handleNavbarScroll () {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /* ============================================================
     2. HAMBURGER — Mobile Menu Toggle
  ============================================================ */
  function toggleMobileMenu () {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMobileMenu () {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // Close menu when a nav link is clicked
  allNavLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Close on outside click
  document.addEventListener('click', function (e) {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMobileMenu();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  /* ============================================================
     3. DARK MODE TOGGLE
  ============================================================ */
  const THEME_KEY = 'lumina-theme';

  function applyTheme (theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.querySelector('.theme-icon').textContent =
      theme === 'dark' ? '◑' : '◐';
    localStorage.setItem(THEME_KEY, theme);
  }

  function initTheme () {
    const saved = localStorage.getItem(THEME_KEY);
    const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light';
    applyTheme(saved || preferred);
  }

  function toggleTheme () {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  /* ============================================================
     4. SCROLL ANIMATIONS — Intersection Observer
  ============================================================ */
  const observerOptions = {
  threshold: 0,
  rootMargin: '0px 0px -40px 0px'
};

  const fadeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, i) {
      if (entry.isIntersecting) {
        // Stagger siblings within same parent
        const siblings = Array.from(
          entry.target.parentElement.querySelectorAll('.fade-in:not(.visible)')
        );
        const delay = siblings.indexOf(entry.target) * 80;

        setTimeout(function () {
          entry.target.classList.add('visible');
        }, Math.min(delay, 400));

        fadeObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  fadeEls.forEach(function (el) {
    fadeObserver.observe(el);
  });

  /* ============================================================
     5. SMOOTH SCROLLING — Anchor links
  ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const navH = navbar.offsetHeight;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navH - 12;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });

  /* ============================================================
     6. SCROLL-TO-TOP BUTTON
  ============================================================ */
  function handleScrollTop () {
    if (window.scrollY > 500) {
      scrollTopBtn.classList.add('show');
    } else {
      scrollTopBtn.classList.remove('show');
    }
  }

  scrollTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============================================================
     7. ACTIVE NAV LINK — Highlight on section
  ============================================================ */
  const sections = document.querySelectorAll('section[id], footer[id]');

  function setActiveLink () {
    let current = '';
    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - navbar.offsetHeight - 80;
      if (window.scrollY >= sectionTop) {
        current = '#' + section.id;
      }
    });
    allNavLinks.forEach(function (link) {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === current
      );
    });
  }

  /* ============================================================
     8. CARD TILT — Subtle 3D on hover (desktop only)
  ============================================================ */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        const rect  = card.getBoundingClientRect();
        const x     = (e.clientX - rect.left) / rect.width  - 0.5;
        const y     = (e.clientY - rect.top)  / rect.height - 0.5;
        card.style.transform =
          `translateY(-6px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ============================================================
     9. GALLERY ITEM CLICK — Simple lightbox placeholder
  ============================================================ */
  document.querySelectorAll('.gallery-item').forEach(function (item) {
    item.addEventListener('click', function () {
      const img = item.querySelector('img');
      if (!img) return;

      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position:fixed;inset:0;z-index:9999;
        background:rgba(0,0,0,.92);
        display:flex;align-items:center;justify-content:center;
        cursor:zoom-out;animation:fadeIn .25s ease;
      `;
      const style = document.createElement('style');
      style.textContent = '@keyframes fadeIn{from{opacity:0}to{opacity:1}}';
      document.head.appendChild(style);

      const imgEl = document.createElement('img');
      imgEl.src = img.src.replace(/w=\d+/, 'w=1200');
      imgEl.style.cssText =
        'max-width:90vw;max-height:90vh;border-radius:8px;object-fit:contain;';

      const closeBtn = document.createElement('button');
      closeBtn.textContent = '✕';
      closeBtn.style.cssText =
        'position:absolute;top:1.5rem;right:1.5rem;color:#fff;font-size:1.5rem;background:none;border:none;cursor:pointer;opacity:.7;';

      overlay.appendChild(imgEl);
      overlay.appendChild(closeBtn);
      document.body.appendChild(overlay);
      document.body.style.overflow = 'hidden';

      function closeLightbox () {
        overlay.remove();
        document.body.style.overflow = '';
      }
      overlay.addEventListener('click', closeLightbox);
      closeBtn.addEventListener('click', closeLightbox);
      document.addEventListener('keydown', function esc (e) {
        if (e.key === 'Escape') { closeLightbox(); document.removeEventListener('keydown', esc); }
      });
    });
  });

  /* ============================================================
     10. NEWSLETTER FORM — Simple validation
  ============================================================ */
  const newsletterBtn = document.querySelector('.newsletter-form .btn-primary');
  const newsletterInput = document.querySelector('.newsletter-form input');

  if (newsletterBtn && newsletterInput) {
    newsletterBtn.addEventListener('click', function () {
      const val = newsletterInput.value.trim();
      const emailRE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!val || !emailRE.test(val)) {
        newsletterInput.style.borderColor = '#c0392b';
        newsletterInput.placeholder = 'Please enter a valid email';
        setTimeout(() => {
          newsletterInput.style.borderColor = '';
          newsletterInput.placeholder = 'Your email address';
        }, 2000);
        return;
      }

      newsletterBtn.textContent = '✓ Subscribed!';
      newsletterBtn.style.background = '#4a6741';
      newsletterInput.value = '';
      setTimeout(() => {
        newsletterBtn.textContent = 'Subscribe';
        newsletterBtn.style.background = '';
      }, 3000);
    });
  }

  /* ============================================================
     11. SCROLL PROGRESS — Thin top bar
  ============================================================ */
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position:fixed;top:0;left:0;height:2px;
    background:linear-gradient(90deg,#c9973a,#e8c879);
    z-index:9999;width:0%;transition:width .1s linear;
    pointer-events:none;
  `;
  document.body.prepend(progressBar);

  function updateProgress () {
    const scrolled   = window.scrollY;
    const maxScroll  = document.documentElement.scrollHeight - window.innerHeight;
    const pct        = maxScroll > 0 ? (scrolled / maxScroll) * 100 : 0;
    progressBar.style.width = pct + '%';
  }

  /* ============================================================
     INIT — Bind Events
  ============================================================ */
  initTheme();

  window.addEventListener('scroll', function () {
    handleNavbarScroll();
    handleScrollTop();
    setActiveLink();
    updateProgress();
  }, { passive: true });

  hamburger.addEventListener('click', toggleMobileMenu);
  themeToggle.addEventListener('click', toggleTheme);

  // Run once on load
  handleNavbarScroll();
  handleScrollTop();
  setActiveLink();

})();
