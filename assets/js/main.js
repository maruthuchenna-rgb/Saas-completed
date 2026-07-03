// =========================================================
// STACKLY — main.js
// =========================================================

document.addEventListener('DOMContentLoaded', function () {

  /* ---- AOS ---- */
  if (window.AOS) {
    AOS.init({ duration: 700, once: true, offset: 60, easing: 'ease-out-cubic' });
  }

  /* ---- Sticky / glass navbar on scroll ---- */
  const navbar = document.querySelector('.navbar');
  const onScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 40) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    const backTop = document.querySelector('.back-to-top');
    if (backTop) {
      if (window.scrollY > 500) backTop.classList.add('show');
      else backTop.classList.remove('show');
    }
  };
  document.addEventListener('scroll', onScroll);
  onScroll();

  /* ---- Active nav link underline based on current page ---- */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ---- Theme toggle (dark / light) ---- */
  const themeBtns = document.querySelectorAll('.theme-toggle-btn');
  const root = document.documentElement;
  const savedTheme = window.__stacklyTheme || 'dark';
  root.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', current);
      window.__stacklyTheme = current;
      updateThemeIcon(current);
    });
  });

  function updateThemeIcon(theme) {
    document.querySelectorAll('.theme-toggle-btn i').forEach(icon => {
      icon.className = theme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    });
  }

  /* ---- Animated counters ---- */
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => counterObserver.observe(c));

  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const decimals = el.getAttribute('data-count').includes('.') ? 1 : 0;
    let start = 0;
    const duration = 1400;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = start + (target - start) * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---- Pricing monthly / yearly toggle ---- */
  const pricingSwitch = document.getElementById('pricingSwitch');
  if (pricingSwitch) {
    pricingSwitch.addEventListener('change', function () {
      document.querySelectorAll('[data-monthly]').forEach(el => {
        const monthly = el.getAttribute('data-monthly');
        const yearly = el.getAttribute('data-yearly');
        el.textContent = this.checked ? yearly : monthly;
      });
      document.querySelectorAll('.price-period').forEach(el => {
        el.textContent = this.checked ? '/year' : '/month';
      });
    });
  }

  /* ---- Role select (login / signup) ---- */
  document.querySelectorAll('.role-option').forEach(opt => {
    opt.addEventListener('click', function () {
      const group = this.closest('.role-select');
      group.querySelectorAll('.role-option').forEach(o => o.classList.remove('active'));
      this.classList.add('active');
      this.querySelector('input').checked = true;
    });
  });

  /* ---- Dashboard sidebar toggle (mobile) ---- */
  const sidebarToggle = document.querySelector('.sidebar-toggle-btn');
  const sidebar = document.querySelector('.dash-sidebar');
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 991 && sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }

  /* ---- Dashboard Options Navigation Switching ---- */
  const dashNavLinks = document.querySelectorAll('.dash-nav a');
  if (dashNavLinks.length > 0) {
    dashNavLinks.forEach(link => {
      link.addEventListener('click', function (e) {
        if (this.getAttribute('href') === '#') {
          e.preventDefault();
        } else {
          return;
        }

        dashNavLinks.forEach(l => l.classList.remove('active'));
        this.classList.add('active');

        if (sidebar && sidebar.classList.contains('open')) {
          sidebar.classList.remove('open');
        }

        const linkText = this.textContent.trim().toLowerCase();
        let targetId = '';
        if (linkText.includes('dashboard')) targetId = 'view-dashboard';
        else if (linkText.includes('analytics')) targetId = 'view-analytics';
        else if (linkText.includes('users')) targetId = 'view-users';
        else if (linkText.includes('projects')) targetId = 'view-projects';
        else if (linkText.includes('invoices')) targetId = 'view-invoices';
        else if (linkText.includes('subscription')) targetId = 'view-subscription';
        else if (linkText.includes('tickets')) targetId = 'view-tickets';
        else if (linkText.includes('support')) targetId = 'view-support';
        else if (linkText.includes('messages')) targetId = 'view-messages';
        else if (linkText.includes('profile')) targetId = 'view-profile';
        else if (linkText.includes('settings')) targetId = 'view-settings';

        if (targetId) {
          const views = document.querySelectorAll('.dash-view');
          views.forEach(v => v.classList.add('d-none'));
          const targetView = document.getElementById(targetId);
          if (targetView) {
            targetView.classList.remove('d-none');
            const topbarTitle = document.querySelector('.dash-topbar h4');
            if (topbarTitle) {
              // Extract text clean from nested icons
              const linkCleanText = Array.from(this.childNodes)
                .filter(node => node.nodeType === Node.TEXT_NODE)
                .map(node => node.textContent.trim())
                .join(' ');
              topbarTitle.textContent = linkCleanText || this.textContent.trim();
            }
          }
        }
      });
    });
  }

  /* ---- Testimonial Swiper ---- */
  if (window.Swiper && document.querySelector('.testimonial-swiper')) {
    new Swiper('.testimonial-swiper', {
      loop: true,
      spaceBetween: 24,
      autoplay: { delay: 4500, disableOnInteraction: false },
      pagination: { el: '.swiper-pagination', clickable: true },
      breakpoints: {
        0: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1200: { slidesPerView: 3 }
      }
    });
  }

  /* ---- Logo marquee (duplicate track for seamless loop) ---- */
  document.querySelectorAll('.logo-track').forEach(track => {
    track.innerHTML += track.innerHTML;
  });

  /* ---- Back to top ---- */
  const backTop = document.querySelector('.back-to-top');
  if (backTop) {
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---- Newsletter / contact form fake submit feedback ---- */
  document.querySelectorAll('form[data-fake-submit]').forEach(form => {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('button[type="submit"]');
      if (!btn) return;
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Done';
      btn.disabled = true;
      setTimeout(() => { btn.innerHTML = original; btn.disabled = false; this.reset(); }, 2200);
    });
  });

});
