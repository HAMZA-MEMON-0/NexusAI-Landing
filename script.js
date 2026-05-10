/* ==========================================================================
   NexusAI · Landing page interactions
   Designed & built by Hamza Memon
   ========================================================================== */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(max-width: 900px)').matches || ('ontouchstart' in window);

  /* ===== Preloader ===== */
  const preloader = document.getElementById('preloader');
  const dismissPreloader = () => preloader && preloader.classList.add('is-done');
  if (preloader) {
    if (document.readyState === 'complete') setTimeout(dismissPreloader, 800);
    else window.addEventListener('load', () => setTimeout(dismissPreloader, 600));
    setTimeout(dismissPreloader, 3500);
  }

  /* ===== Custom cursor ===== */
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');

  if (cursor && ring && !isTouch) {
    let mx = -100, my = -100;          // off-screen until first move
    let rx = mx, ry = my;
    let activated = false;

    const activate = () => {
      if (activated) return;
      activated = true;
      cursor.classList.add('is-active');
      ring.classList.add('is-active');
    };

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      cursor.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      if (!activated) activate();
    });
    window.addEventListener('mouseleave', () => {
      cursor.classList.remove('is-active');
      ring.classList.remove('is-active');
      activated = false;
    });
    window.addEventListener('mouseenter', () => activate());
    window.addEventListener('mousedown', () => { cursor.classList.add('is-hover'); ring.classList.add('is-hover'); });
    window.addEventListener('mouseup',   () => { cursor.classList.remove('is-hover'); ring.classList.remove('is-hover'); });

    const tick = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    };
    tick();

    const setHover = (on) => () => {
      cursor.classList.toggle('is-hover', on);
      ring.classList.toggle('is-hover', on);
    };
    document.querySelectorAll('[data-cursor="hover"], a, button, summary, input, .magnetic, [data-tilt]').forEach((el) => {
      el.addEventListener('mouseenter', setHover(true));
      el.addEventListener('mouseleave', setHover(false));
    });
  }

  /* ===== Scroll progress + sticky header ===== */
  const progress = document.getElementById('scrollProgress');
  const header = document.getElementById('header');

  const onScroll = () => {
    const top = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${Math.min((top / h) * 100, 100)}%`;
    if (header) header.classList.toggle('is-scrolled', top > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ===== Mobile nav ===== */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');

  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('is-open');
      nav.classList.toggle('is-open');
    });
    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('is-open');
        nav.classList.remove('is-open');
      });
    });
  }

  /* ===== Reveal on scroll ===== */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = Array.prototype.indexOf.call(entry.target.parentElement.children, entry.target);
          entry.target.style.transitionDelay = `${Math.min(idx * 60, 240)}ms`;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ===== Animated number counters ===== */
  const counters = document.querySelectorAll('[data-target]');
  const formatNum = (n, decimal) => {
    if (decimal) return n.toFixed(1);
    return Math.round(n).toLocaleString('en-US');
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        const decimal = el.dataset.decimal === 'true';
        const duration = 1600;
        const start = performance.now();

        const step = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = formatNum(target * eased, decimal) + suffix;
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = formatNum(target, decimal) + suffix;
        };
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach((el) => io.observe(el));
  }

  /* ===== Magnetic buttons ===== */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      const strength = 18;
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / rect.width;
        const dy = (e.clientY - cy) / rect.height;
        btn.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ===== Tilt cards (subtle 3D) + glow follower ===== */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const max = 5;
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * max;
        const ry = (x - 0.5) * max;
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ===== Pricing toggle (monthly / yearly) ===== */
  const toggleBtns = document.querySelectorAll('.pricing__toggle-btn');
  const amounts = document.querySelectorAll('.price-card__amount');

  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const billing = btn.dataset.billing;
      toggleBtns.forEach((b) => b.classList.toggle('active', b === btn));

      amounts.forEach((amt) => {
        const target = parseInt(amt.dataset[billing], 10);
        const start = parseInt(amt.textContent, 10) || 0;
        const dur = 350;
        const t0 = performance.now();
        const step = (now) => {
          const t = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          amt.textContent = Math.round(start + (target - start) * eased);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    });
  });

  /* ===== FAQ — close others when one opens ===== */
  document.querySelectorAll('.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        document.querySelectorAll('.faq-item').forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });

  /* ===== Parallax for floating accent cards ===== */
  if (!isTouch && !reduceMotion) {
    const parallaxItems = document.querySelectorAll('[data-parallax]');
    if (parallaxItems.length) {
      let ticking = false;
      const update = () => {
        parallaxItems.forEach((el) => {
          const speed = parseFloat(el.dataset.parallax);
          el.style.transform = `translateY(${window.scrollY * speed}px)`;
        });
        ticking = false;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      }, { passive: true });
    }
  }

  /* ===== Smooth scroll for in-page anchors (offset for sticky header) ===== */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const headerH = header ? header.offsetHeight : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ===== Demo player (animated dashboard, plays on demand) ===== */
  const demoPlayer = document.getElementById('demoPlayer');
  const demoPlay = document.getElementById('demoPlay');
  const demoClose = document.getElementById('demoClose');
  const demoReplay = document.getElementById('demoReplay');
  const demoTime = document.getElementById('demoTime');
  const DEMO_DURATION_S = 14;
  let demoTimerId = null;
  let demoEndTimerId = null;
  let demoStartTs = 0;

  const demoStop = () => {
    if (demoTimerId) cancelAnimationFrame(demoTimerId);
    if (demoEndTimerId) clearTimeout(demoEndTimerId);
    demoTimerId = null;
    demoEndTimerId = null;
    if (demoPlayer) {
      demoPlayer.classList.remove('is-playing', 'is-ended');
    }
    if (demoTime) demoTime.textContent = `00:00 / 00:${String(DEMO_DURATION_S).padStart(2,'0')}`;
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  const animateKpi = (el, durMs = 1100, startDelayMs = 600) => {
    const to = parseFloat(el.dataset.to);
    const suffix = el.dataset.suffix || '';
    setTimeout(() => {
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min((now - t0) / durMs, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(to * eased) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, startDelayMs);
  };

  const demoStart = () => {
    if (!demoPlayer) return;
    // Reset animations: remove then re-add the class on next frame so CSS animations restart
    demoPlayer.classList.remove('is-playing', 'is-ended');
    // Reset KPI numbers to their "from" value
    demoPlayer.querySelectorAll('.demo-kpi__num').forEach((el) => {
      const suf = el.dataset.suffix || '';
      el.textContent = (el.dataset.from || '0') + suf;
    });
    // Force reflow so CSS animations restart cleanly
    void demoPlayer.offsetWidth;
    demoPlayer.classList.add('is-playing');
    demoStartTs = performance.now();

    // Kick off KPI counters with staggered delays
    demoPlayer.querySelectorAll('.demo-kpi__num').forEach((el, i) => animateKpi(el, 1100, 700 + i * 150));

    // Animate the time display
    const tick = () => {
      const elapsed = (performance.now() - demoStartTs) / 1000;
      const clamped = Math.min(elapsed, DEMO_DURATION_S);
      if (demoTime) demoTime.textContent = `${formatTime(clamped)} / ${formatTime(DEMO_DURATION_S)}`;
      if (clamped < DEMO_DURATION_S) demoTimerId = requestAnimationFrame(tick);
    };
    demoTimerId = requestAnimationFrame(tick);

    // Show the "end" card after the demo finishes
    demoEndTimerId = setTimeout(() => {
      demoPlayer.classList.add('is-ended');
    }, DEMO_DURATION_S * 1000);
  };

  if (demoPlay) demoPlay.addEventListener('click', demoStart);
  if (demoReplay) demoReplay.addEventListener('click', demoStart);
  if (demoClose) demoClose.addEventListener('click', demoStop);

  // "Hire me" inside the end card scrolls to contact AND closes the demo
  const demoHire = document.getElementById('demoHire');
  if (demoHire) demoHire.addEventListener('click', () => setTimeout(demoStop, 100));

  // ESC closes the demo
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && demoPlayer && demoPlayer.classList.contains('is-playing')) {
      demoStop();
    }
  });

  /* ===== Contact form (Netlify-friendly submit + success state) ===== */
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (form && success) {
    // If the URL has ?submitted=true (after Netlify redirect), skip straight to success
    if (new URLSearchParams(location.search).get('submitted') === 'true') {
      form.hidden = true;
      success.hidden = false;
      // Scroll the success card into view
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('.contact-form__submit');
      const originalHTML = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending…</span>';
      }
      try {
        const formData = new FormData(form);
        await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(/** @type {any} */(formData)).toString(),
        });
      } catch (_) {
        // Local dev / offline — still show success so the demo works
      } finally {
        form.hidden = true;
        success.hidden = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHTML;
        }
      }
    });
  }

  /* ===== Image error fallback (Unsplash failure -> show gradient placeholder) ===== */
  const wireImageFallback = (img) => {
    const markFallback = () => img.parentElement && img.parentElement.classList.add('no-img');
    if (img.complete) {
      if (img.naturalWidth === 0) markFallback();
      return;
    }
    img.addEventListener('error', markFallback, { once: true });
  };
  document.querySelectorAll('.showcase-card__media img, .demo__player img').forEach(wireImageFallback);

})();
