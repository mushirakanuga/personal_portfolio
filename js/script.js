/* ==========================================================================
   Mushira Kanuga — Personal Portfolio Interactive Behavior
   Pure Vanilla JavaScript
   ========================================================================== */

(function () {
  'use strict';

  const THEME_KEY = 'mk_portfolio_theme';
  const root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Dark / Light Mode Toggle
     ------------------------------------------------------------------------ */
  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    const toggleBtn = document.querySelector('[data-theme-toggle]');
    if (!toggleBtn) return;

    const isDark = theme === 'dark';
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');

    const iconSlot = toggleBtn.querySelector('[data-theme-icon]');
    const textSlot = toggleBtn.querySelector('[data-theme-label]');
    if (iconSlot) {
      iconSlot.textContent = isDark ? '☀' : '☾';
    }
    if (textSlot) {
      textSlot.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  applyTheme(getPreferredTheme());

  const themeToggleBtn = document.querySelector('[data-theme-toggle]');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');

  function setMenuState(open) {
    if (!menuBtn || !mobileNav) return;
    mobileNav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.contains('is-open');
      setMenuState(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        setMenuState(false);
        menuBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll('[data-reveal]');
  function revealPortfolioInViewport() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealNodes.forEach((node) => {
      if (node.classList.contains('is-revealed')) return;
      const rect = node.getBoundingClientRect();
      if (rect.top <= vh * 1.1 && rect.bottom >= -40) {
        node.classList.add('is-revealed');
      }
    });
  }

  if (revealNodes.length > 0) {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-revealed'));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
      );

      revealNodes.forEach((node) => observer.observe(node));
      revealPortfolioInViewport();
      window.addEventListener('load', revealPortfolioInViewport);
      window.addEventListener('hashchange', () => setTimeout(revealPortfolioInViewport, 50));
      window.addEventListener('scroll', revealPortfolioInViewport, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     4. Toast Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     5. Project Category Filtering (projects.html)
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('[data-project-category]');
  const filterCount = document.querySelector('[data-project-count]');

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter');

        filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

        let visibleCount = 0;
        projectCards.forEach((card) => {
          const categories = (card.getAttribute('data-project-category') || '').split(/\s+/);
          const show = selected === 'all' || categories.includes(selected);
          card.classList.toggle('is-hidden', !show);
          if (show) {
            visibleCount += 1;
            card.classList.add('is-revealed');
          }
        });

        if (filterCount) {
          filterCount.textContent = `Showing ${visibleCount} of ${projectCards.length} projects`;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Contact Form Validation & Feedback (contact.html)
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const statusBox = document.querySelector('[data-form-status]');

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        if (statusBox) {
          statusBox.className = 'form-status form-status--error is-visible';
          statusBox.textContent = 'Please complete all required fields with a valid email address.';
        }
        return;
      }

      const nameInput = contactForm.querySelector('#contact-name');
      const senderName = nameInput ? nameInput.value.trim() : 'there';

      if (statusBox) {
        statusBox.className = 'form-status form-status--success is-visible';
        statusBox.textContent = `Thank you, ${senderName}! Your message passed validation. Since this portfolio runs on static hosting, connect your preferred form backend or update the email placeholder to receive submissions.`;
      }

      showToast('Message validated successfully');
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     7. Resume Print & Download Actions (resume.html & index.html)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-print-resume]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.print();
    });
  });

  document.querySelectorAll('[data-download-resume]').forEach((link) => {
    link.addEventListener('click', async (event) => {
      const href = link.getAttribute('href');
      if (!href) return;

      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        event.preventDefault();
        try {
          const res = await fetch(href, { method: 'HEAD' });
          if (res.ok) {
            showToast('Downloading Mushira-Kanuga-CV.pdf');
            const temp = document.createElement('a');
            temp.href = href;
            temp.download = link.getAttribute('download') || 'Mushira-Kanuga-CV.pdf';
            document.body.appendChild(temp);
            temp.click();
            temp.remove();
            return;
          }
        } catch (err) {
          // Fall through to missing-CV guidance
        }

        showToast('Place your CV PDF at portfolio-website/assets/cv/Mushira-Kanuga-CV.pdf');
        if (window.location.pathname.endsWith('resume.html')) {
          window.print();
        } else {
          window.location.href = 'resume.html#cv-placement';
        }
      } else {
        event.preventDefault();
        showToast('Place your PDF at assets/cv/Mushira-Kanuga-CV.pdf or use Print / Save as PDF.');
        if (window.location.pathname.endsWith('resume.html')) {
          window.print();
        } else {
          window.location.href = 'resume.html#cv-placement';
        }
      }
    });
  });

  /* ------------------------------------------------------------------------
     8. Editable Placeholder Link Guard
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-placeholder-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const label = link.getAttribute('data-placeholder-link') || 'External profile';
      showToast(`${label} URL is an editable placeholder — update href before publishing.`);
    });
  });
})();
