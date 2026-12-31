/* ==========================================================================
   AKANKSHA BHOSALE — PORTFOLIO V11 INTERACTIONS & ANIMATIONS
   ========================================================================== */
(function () {
  'use strict';

  const THEME_KEY = 'akanksha-portfolio-theme';
  const PHOTO_KEY = 'akanksha-portfolio-photo';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const isLightTheme = () => document.documentElement.getAttribute('data-theme') === 'light';
  let lenis = null;
  let heroTunnel = null;

  /* ------------------------------------------------------------------------
     Utility: Toast
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Dark / Light)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#f6f7fb' : '#0b0b0f');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(next === 'light'));
      themeToggle.setAttribute('aria-label', next === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    }
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = isLightTheme() ? 'dark' : 'light';
      applyTheme(next);
      if (heroTunnel) heroTunnel.redraw();
      showToast(next === 'light' ? 'Light theme enabled' : 'Dark theme enabled');
    });
  }

  /* ------------------------------------------------------------------------
     2. 3D Radial Web Tunnel Canvas Renderer (Intro & Hero)
     ------------------------------------------------------------------------ */
  function createTunnelCanvas(canvas, options) {
    if (!canvas) return { destroy() {} };
    const ctx = canvas.getContext('2d');
    if (!ctx) return { destroy() {} };

    const opts = Object.assign({
      spokes: 18,
      rings: 12,
      speed: 0.0042,
      interactive: false,
      opacityScale: 1
    }, options);

    let w = 0, h = 0, dpr = 1, raf = 0;
    let phase = 0;
    let targetMx = 0, targetMy = 0, mx = 0, my = 0;
    let running = true;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width || window.innerWidth);
      h = Math.max(1, rect.height || window.innerHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointerMove(e) {
      if (!opts.interactive) return;
      targetMx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);

      mx += (targetMx - mx) * 0.045;
      my += (targetMy - my) * 0.045;

      const light = isLightTheme();
      const cx = w * (opts.centerX !== undefined ? opts.centerX : 0.62) + mx * 28;
      const cy = h * (opts.centerY !== undefined ? opts.centerY : 0.48) + my * 22;
      const maxR = Math.hypot(w, h) * 0.72;

      const rotOffset = phase * 0.09 + mx * 0.08;
      const spokeRGB = light ? '13, 148, 136' : '45, 212, 191';
      const violetRGB = light ? '124, 58, 237' : '139, 92, 246';

      // Radial spokes
      for (let i = 0; i < opts.spokes; i++) {
        const angle = (i / opts.spokes) * Math.PI * 2 + rotOffset;
        const x2 = cx + Math.cos(angle) * maxR;
        const y2 = cy + Math.sin(angle) * maxR;
        const grad = ctx.createLinearGradient(cx, cy, x2, y2);
        const a0 = (light ? 0.06 : 0.10) * opts.opacityScale;
        const a1 = (light ? 0.16 : 0.28) * opts.opacityScale;
        grad.addColorStop(0, `rgba(${spokeRGB}, ${a0})`);
        grad.addColorStop(0.45, `rgba(${i % 2 === 0 ? spokeRGB : violetRGB}, ${a1})`);
        grad.addColorStop(1, `rgba(${violetRGB}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = i % 3 === 0 ? 1.15 : 0.75;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Perspective zooming geometric web rings
      for (let r = 0; r < opts.rings; r++) {
        const t = ((r / opts.rings) + phase) % 1;
        const radius = Math.pow(t, 2.35) * maxR;
        if (radius < 4) continue;

        const alpha = Math.sin(t * Math.PI) * (light ? 0.20 : 0.34) * opts.opacityScale;
        ctx.strokeStyle = r % 2 === 0
          ? `rgba(${spokeRGB}, ${alpha})`
          : `rgba(${violetRGB}, ${alpha * 0.9})`;
        ctx.lineWidth = 0.65 + t * 0.85;

        ctx.beginPath();
        for (let i = 0; i <= opts.spokes; i++) {
          const angle = (i / opts.spokes) * Math.PI * 2 + rotOffset;
          // Subtle inward catenary dip between spokes to evoke silk web geometry
          const dip = Math.sin((i / opts.spokes) * Math.PI * opts.spokes) * 0;
          const wobble = Math.cos(angle * 3 + phase * 3.1) * radius * 0.018;
          const px = cx + Math.cos(angle) * (radius + wobble + dip);
          const py = cy + Math.sin(angle) * (radius + wobble + dip);
          if (i === 0) ctx.moveTo(px, py);
          else {
            const prevAngle = ((i - 0.5) / opts.spokes) * Math.PI * 2 + rotOffset;
            const midR = (radius + wobble) * 0.955;
            const cpx = cx + Math.cos(prevAngle) * midR;
            const cpy = cy + Math.sin(prevAngle) * midR;
            ctx.quadraticCurveTo(cpx, cpy, px, py);
          }
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Subtle glowing center node
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70);
      coreGrad.addColorStop(0, `rgba(${spokeRGB}, ${(light ? 0.16 : 0.26) * opts.opacityScale})`);
      coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 70, 0, Math.PI * 2);
      ctx.fill();

      if (!prefersReduced) {
        phase = (phase + opts.speed) % 1;
        raf = requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (opts.interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }
    draw();

    return {
      redraw() { if (prefersReduced) draw(); },
      destroy() {
        running = false;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        if (opts.interactive) window.removeEventListener('pointermove', onPointerMove);
      }
    };
  }

  // Hero background tunnel (centered nicely behind the right console)
  heroTunnel = createTunnelCanvas(document.getElementById('heroCanvas'), {
    spokes: 20,
    rings: 13,
    speed: 0.0022,
    interactive: true,
    centerX: 0.64,
    centerY: 0.48,
    opacityScale: 0.92
  });

  /* ------------------------------------------------------------------------
     3. Intro Preloader (with Replay support)
     ------------------------------------------------------------------------ */
  const introOverlay = document.getElementById('introOverlay');
  const introCanvas = document.getElementById('introCanvas');
  const introSkip = document.getElementById('introSkip');
  const introEnter = document.getElementById('introEnter');
  const introBarFill = document.getElementById('introBarFill');
  const introStatus = document.getElementById('introStatus');
  const replayBtn = document.getElementById('replayIntroBtn');

  let introTunnel = null;
  let introTimer = null;
  let introProgressTimer = null;

  function finishIntro() {
    clearTimeout(introTimer);
    clearInterval(introProgressTimer);
    if (introOverlay) introOverlay.classList.add('is-hidden');
    document.body.classList.remove('intro-lock');
    document.body.classList.add('hero-ready');
    if (lenis) lenis.start();
    setTimeout(() => {
      flushVisibleReveals();
      updateScrollChrome();
      if (introTunnel && introOverlay && introOverlay.classList.contains('is-hidden')) {
        introTunnel.destroy();
        introTunnel = null;
      }
    }, 760);
  }

  function startIntro() {
    if (!introOverlay) {
      document.body.classList.remove('intro-lock');
      document.body.classList.add('hero-ready');
      return;
    }
    if (introTunnel) introTunnel.destroy();
    if (lenis) lenis.stop();
    document.body.classList.add('intro-lock');
    document.body.classList.remove('hero-ready');
    introOverlay.classList.remove('is-hidden');

    introTunnel = createTunnelCanvas(introCanvas, {
      spokes: 18,
      rings: 14,
      speed: 0.0095,
      interactive: false,
      centerX: 0.5,
      centerY: 0.5,
      opacityScale: 1.15
    });

    const steps = [
      { pct: 28, text: 'WEAVING INTERFACE...' },
      { pct: 64, text: 'LOADING PROJECTS & SKILLS...' },
      { pct: 92, text: 'SYNCING ANIMATIONS...' },
      { pct: 100, text: 'READY — CLICK TO ENTER' }
    ];
    let idx = 0;
    if (introBarFill) introBarFill.style.width = '12%';
    if (introStatus) introStatus.textContent = 'INITIALIZING WORKSPACE...';

    clearInterval(introProgressTimer);
    introProgressTimer = setInterval(() => {
      if (idx < steps.length) {
        if (introBarFill) introBarFill.style.width = steps[idx].pct + '%';
        if (introStatus) introStatus.textContent = steps[idx].text;
        idx++;
      } else {
        clearInterval(introProgressTimer);
      }
    }, 460);

    clearTimeout(introTimer);
    introTimer = setTimeout(finishIntro, prefersReduced ? 350 : 2150);
  }

  if (introSkip) introSkip.addEventListener('click', finishIntro);
  if (introEnter) introEnter.addEventListener('click', finishIntro);
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      startIntro();
    });
  }

  startIntro();

  /* ------------------------------------------------------------------------
     4. Custom Interactive Cursor (Desktop Fine Pointer)
     ------------------------------------------------------------------------ */
  if (isFinePointer && !prefersReduced) {
    const layer = document.getElementById('cursorLayer');
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    const trailLine = document.getElementById('cursorTrailLine');

    if (layer && dot && ring) {
      document.documentElement.classList.add('custom-cursor-active');
      let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      let rx = cx, ry = cy;
      const trail = [];
      const MAX_TRAIL = 12;

      window.addEventListener('pointermove', (e) => {
        cx = e.clientX;
        cy = e.clientY;
        layer.classList.add('is-visible');

        const target = e.target;
        if (target && target.closest('a, button, label, [data-cursor="interactive"], input, textarea, select')) {
          layer.setAttribute('data-mode', 'interactive');
        } else if (target && target.closest('[data-cursor="target"]')) {
          layer.setAttribute('data-mode', 'target');
        } else {
          layer.setAttribute('data-mode', 'default');
        }
      }, { passive: true });

      window.addEventListener('pointerdown', (e) => {
        layer.classList.add('is-pressed');
        const ripple = document.createElement('div');
        ripple.className = 'cursor-ripple';
        ripple.style.left = e.clientX + 'px';
        ripple.style.top = e.clientY + 'px';
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 480);
      });

      window.addEventListener('pointerup', () => layer.classList.remove('is-pressed'));
      document.addEventListener('mouseleave', () => layer.classList.remove('is-visible'));

      function animateCursor() {
        rx += (cx - rx) * 0.16;
        ry += (cy - ry) * 0.16;

        dot.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;

        trail.unshift({ x: rx, y: ry });
        if (trail.length > MAX_TRAIL) trail.pop();
        if (trailLine) {
          trailLine.setAttribute('points', trail.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
          const mode = layer.getAttribute('data-mode');
          trailLine.style.color = mode === 'interactive'
            ? getComputedStyle(document.documentElement).getPropertyValue('--violet')
            : mode === 'target'
              ? getComputedStyle(document.documentElement).getPropertyValue('--crimson')
              : getComputedStyle(document.documentElement).getPropertyValue('--teal');
        }

        requestAnimationFrame(animateCursor);
      }
      requestAnimationFrame(animateCursor);
    }
  }

  /* ------------------------------------------------------------------------
     4B. Lenis Smooth Scrolling (with graceful native fallback)
     ------------------------------------------------------------------------ */
  function initSmoothScroll() {
    if (prefersReduced || typeof window.Lenis !== 'function' || lenis) return;
    try {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        touchMultiplier: 1.5
      });
      if (document.body.classList.contains('intro-lock')) lenis.stop();
      lenis.on('scroll', () => {
        updateScrollChrome();
        flushVisibleReveals();
      });
      function lenisRaf(time) {
        lenis.raf(time);
        requestAnimationFrame(lenisRaf);
      }
      requestAnimationFrame(lenisRaf);
    } catch (e) {
      lenis = null;
    }
  }

  // Smooth anchor scrolling for both Lenis & native fallback
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: id === '#hero' ? 0 : -64 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
      setTimeout(() => {
        flushVisibleReveals();
        updateScrollChrome();
      }, 360);
    });
  });

  if (document.readyState === 'complete') {
    initSmoothScroll();
  } else {
    window.addEventListener('load', initSmoothScroll, { once: true });
  }

  /* ------------------------------------------------------------------------
     5. Navbar Scroll State, Progress Bar, Parallax, Timeline & Hanging Charm
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a[data-nav]'));
  const hangingCharm = document.getElementById('hangingCharm');
  const heroWatermark = document.querySelector('.hero-watermark');
  const edgeWatermark = document.querySelector('.edge-watermark');
  const sectionBgWords = Array.from(document.querySelectorAll('.section-bg-word'));

  if (hangingCharm) {
    let climbTimer = null;
    hangingCharm.addEventListener('click', () => {
      hangingCharm.classList.add('is-climbing');
      clearTimeout(climbTimer);
      climbTimer = setTimeout(() => {
        hangingCharm.classList.remove('is-climbing');
      }, 420);
    });
  }

  function updateScrollChrome() {
    const scrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight || 900;
    if (header) header.classList.toggle('is-scrolled', scrollY > 24);

    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }

    // Active section highlight
    let current = '';
    const sections = document.querySelectorAll('main section[id]');
    sections.forEach(sec => {
      const top = sec.offsetTop - 160;
      if (scrollY >= top) current = sec.id;
    });
    navLinks.forEach(a => {
      a.classList.toggle('is-active', a.dataset.nav === current);
    });

    // Subtle scroll-linked parallax on watermarks
    if (!prefersReduced) {
      if (heroWatermark && scrollY < vh * 1.4) {
        heroWatermark.style.transform = `translate3d(-50%, ${(scrollY * 0.14).toFixed(1)}px, 0)`;
      }
      if (edgeWatermark) {
        edgeWatermark.style.transform = `translate3d(0, ${(scrollY * -0.05).toFixed(1)}px, 0)`;
      }
      sectionBgWords.forEach(word => {
        const rect = word.getBoundingClientRect();
        if (rect.bottom > -120 && rect.top < vh + 120) {
          const offset = ((rect.top - vh * 0.5) / vh) * 44;
          word.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
        }
      });
    }

    // Update scroll-linked timeline progress bars + light up milestone nodes
    document.querySelectorAll('[data-timeline]').forEach(list => {
      const fill = list.querySelector('.timeline-track-fill');
      if (!fill) return;
      const rect = list.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / Math.max(1, rect.height * 0.92)));
      fill.style.height = (progress * 100).toFixed(1) + '%';

      const beadY = rect.top + 8 + progress * Math.max(1, rect.height - 16);
      list.querySelectorAll('.timeline-entry').forEach(entry => {
        const er = entry.getBoundingClientRect();
        const dotY = er.top + 25;
        entry.classList.toggle('is-lit', beadY >= dotY - 4);
      });
    });
  }

  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  window.addEventListener('resize', updateScrollChrome, { passive: true });
  updateScrollChrome();

  /* Mobile Drawer */
  const menuBtn = document.getElementById('menuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const menuIconOpen = document.getElementById('menuIconOpen');
  const menuIconClose = document.getElementById('menuIconClose');

  function setDrawerOpen(open) {
    if (!menuBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    if (menuIconOpen) menuIconOpen.style.display = open ? 'none' : 'block';
    if (menuIconClose) menuIconClose.style.display = open ? 'block' : 'none';
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => setDrawerOpen(!mobileDrawer.classList.contains('is-open')));
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080) setDrawerOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     6. Hero Rotating Role & Console 3D Tilt
     ------------------------------------------------------------------------ */
  const rotatingRole = document.getElementById('rotatingRole');
  const roles = ['Flutter & Dart', 'UI Development', 'App Navigation', 'API Integration'];
  let roleIdx = 0;
  if (rotatingRole && !prefersReduced) {
    setInterval(() => {
      rotatingRole.style.transition = 'opacity 0.25s ease';
      rotatingRole.style.opacity = '0';
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        rotatingRole.textContent = roles[roleIdx];
        rotatingRole.style.opacity = '1';
      }, 260);
    }, 3000);
  }

  const heroConsole = document.getElementById('heroConsole');
  const heroVisual = document.getElementById('heroVisual');
  const heroShards = Array.from(document.querySelectorAll('.hero-shard[data-parallax]'));
  if (heroVisual && isFinePointer && !prefersReduced) {
    heroVisual.addEventListener('pointermove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      if (heroConsole) {
        heroConsole.style.transform = `perspective(1000px) rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg) translateY(-4px)`;
      }
      heroShards.forEach(shard => {
        const depth = parseFloat(shard.dataset.parallax) || 16;
        shard.style.transform = `translate3d(${(x * depth).toFixed(1)}px, ${(y * depth).toFixed(1)}px, 0)`;
      });
    });
    heroVisual.addEventListener('pointerleave', () => {
      if (heroConsole) {
        heroConsole.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
      }
      heroShards.forEach(shard => {
        shard.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. About: Live IST Clock & Optional Personal Portrait Preview
     ------------------------------------------------------------------------ */
  const clockEl = document.getElementById('liveClock');
  function tickClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(now);
      clockEl.textContent = `${formatted.toUpperCase()} IST`;
    } catch (e) {
      clockEl.textContent = new Date().toLocaleTimeString();
    }
  }
  tickClock();
  setInterval(tickClock, 1000);

  const portraitContainer = document.getElementById('portraitContainer');
  const portraitFallback = document.getElementById('portraitFallback');
  const portraitFileInput = document.getElementById('portraitFileInput');
  const portraitResetBtn = document.getElementById('portraitResetBtn');
  const DEFAULT_PORTRAIT = 'assets/akanksha-profile.png';

  function markPortraitLoaded(loaded) {
    if (!portraitContainer) return;
    portraitContainer.classList.toggle('has-photo', loaded);
    if (portraitFallback) portraitFallback.style.opacity = loaded ? '0' : '1';
  }

  function setPortraitImage(src, isCustom) {
    if (!portraitContainer) return;
    let img = portraitContainer.querySelector('img');
    if (!img) {
      img = document.createElement('img');
      img.alt = 'Akanksha Bhosale — Developer Portrait';
      img.decoding = 'async';
      const curtain = portraitContainer.querySelector('.portrait-curtain');
      if (curtain) portraitContainer.insertBefore(img, curtain);
      else portraitContainer.appendChild(img);
    }
    img.alt = 'Akanksha Bhosale — Developer Portrait';
    img.onerror = function onPortraitError() {
      if (img.getAttribute('src') !== DEFAULT_PORTRAIT) {
        img.src = DEFAULT_PORTRAIT;
        if (portraitResetBtn) portraitResetBtn.hidden = true;
        return;
      }
      img.remove();
      markPortraitLoaded(false);
      if (portraitResetBtn) portraitResetBtn.hidden = true;
    };
    img.onload = function onPortraitLoad() {
      markPortraitLoaded(true);
    };
    const currentSrc = img.getAttribute('src');
    if (currentSrc !== src) {
      img.src = src;
    } else if (img.complete && img.naturalWidth === 0) {
      img.dispatchEvent(new Event('error'));
      return;
    }
    markPortraitLoaded(true);
    if (portraitResetBtn) portraitResetBtn.hidden = !isCustom;
  }

  function clearPortraitImage() {
    try { localStorage.removeItem(PHOTO_KEY); } catch (e) {}
    if (portraitFileInput) portraitFileInput.value = '';
    setPortraitImage(DEFAULT_PORTRAIT, false);
    showToast('Portrait reset to profile photo');
  }

  if (portraitResetBtn) {
    portraitResetBtn.addEventListener('click', clearPortraitImage);
  }

  try {
    const savedPhoto = localStorage.getItem(PHOTO_KEY);
    if (savedPhoto && savedPhoto.startsWith('data:image/')) {
      setPortraitImage(savedPhoto, true);
    } else {
      setPortraitImage(DEFAULT_PORTRAIT, false);
    }
  } catch (e) {
    setPortraitImage(DEFAULT_PORTRAIT, false);
  }

  if (portraitFileInput) {
    portraitFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPortraitImage(reader.result, true);
          try {
            if (reader.result.length < 1800000) {
              localStorage.setItem(PHOTO_KEY, reader.result);
            }
          } catch (err) {}
          showToast('Portrait updated in About section');
        }
      };
      reader.readAsDataURL(file);
    });
  }

  /* ------------------------------------------------------------------------
     8. Scroll Reveal Observers (Sections & Staggered Elements)
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.02, rootMargin: '0px 0px 40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  function flushVisibleReveals() {
    const vh = window.innerHeight || 900;
    revealEls.forEach(el => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 60) {
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      }
    });
  }
  window.addEventListener('scroll', flushVisibleReveals, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(flushVisibleReveals, 120));
  setTimeout(flushVisibleReveals, 200);

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.04 });

  document.querySelectorAll('.section').forEach(sec => sectionObserver.observe(sec));

  /* ------------------------------------------------------------------------
     9. Skills Filter + Draggable Interactive SVG Node Web
     ------------------------------------------------------------------------ */
  const skillTabs = Array.from(document.querySelectorAll('.skill-tab'));
  const skillCards = Array.from(document.querySelectorAll('.skill-cat-card'));
  const webStage = document.getElementById('skillsWebStage');
  const webSvg = document.getElementById('skillsWebSvg');
  const webNodes = webStage ? Array.from(webStage.querySelectorAll('.web-node')) : [];

  let activeFilter = 'all';

  function drawWebConnections() {
    if (!webStage || !webSvg) return;
    const rect = webStage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    webSvg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    const hubX = rect.width * 0.5;
    const hubY = rect.height * 0.5;

    const coords = webNodes.map(node => ({
      id: node.dataset.node,
      x: (parseFloat(node.dataset.x) / 100) * rect.width,
      y: (parseFloat(node.dataset.y) / 100) * rect.height
    }));

    const light = isLightTheme();
    const baseStroke = light ? 'rgba(17,17,24,0.12)' : 'rgba(242,242,245,0.11)';
    const activeStroke = light ? 'rgba(13,148,136,0.68)' : 'rgba(45,212,191,0.58)';

    let markup = '';
    // Perimeter lines
    for (let i = 0; i < coords.length; i++) {
      const a = coords[i];
      const b = coords[(i + 1) % coords.length];
      const hi = activeFilter === a.id || activeFilter === b.id;
      markup += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hi ? activeStroke : baseStroke}" stroke-width="${hi ? 1.5 : 1}" stroke-dasharray="${hi ? 'none' : '4 4'}" />`;
    }
    // Hub spokes
    coords.forEach(c => {
      const hi = activeFilter === 'all' || activeFilter === c.id;
      markup += `<line x1="${hubX}" y1="${hubY}" x2="${c.x}" y2="${c.y}" stroke="${hi && activeFilter !== 'all' ? activeStroke : baseStroke}" stroke-width="${hi && activeFilter !== 'all' ? 2 : 1.1}" />`;
    });

    webSvg.innerHTML = markup;
  }

  function positionNodes() {
    webNodes.forEach(node => {
      node.style.left = node.dataset.x + '%';
      node.style.top = node.dataset.y + '%';
      node.classList.toggle('is-active', activeFilter !== 'all' && node.dataset.node === activeFilter);
    });
    drawWebConnections();
  }

  function setSkillFilter(filter) {
    activeFilter = filter;
    skillTabs.forEach(tab => {
      const active = tab.dataset.filter === filter;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    let visibleIdx = 0;
    skillCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !match);
      card.classList.remove('is-filter-in');
      if (match) {
        void card.offsetWidth;
        card.style.animationDelay = `${Math.min(visibleIdx * 55, 240)}ms`;
        card.classList.add('is-filter-in');
        visibleIdx++;
      }
    });
    positionNodes();
  }

  skillTabs.forEach(tab => {
    tab.addEventListener('click', () => setSkillFilter(tab.dataset.filter));
  });

  // Make pentagon nodes draggable + clickable
  webNodes.forEach(node => {
    let dragging = false;
    let moved = false;
    let startX = 0, startY = 0;

    node.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      node.classList.add('is-dragging');
      node.setPointerCapture(e.pointerId);
    });

    node.addEventListener('pointermove', (e) => {
      if (!dragging || !webStage) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 5) moved = true;
      const rect = webStage.getBoundingClientRect();
      const px = Math.min(89, Math.max(11, ((e.clientX - rect.left) / rect.width) * 100));
      const py = Math.min(89, Math.max(11, ((e.clientY - rect.top) / rect.height) * 100));
      node.dataset.x = px.toFixed(1);
      node.dataset.y = py.toFixed(1);
      positionNodes();
    });

    node.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      node.classList.remove('is-dragging');
      try { node.releasePointerCapture(e.pointerId); } catch (err) {}
      if (!moved) {
        const next = activeFilter === node.dataset.node ? 'all' : node.dataset.node;
        setSkillFilter(next);
      }
    });
  });

  positionNodes();
  window.addEventListener('resize', drawWebConnections, { passive: true });
  if (themeToggle) {
    themeToggle.addEventListener('click', () => setTimeout(drawWebConnections, 40));
  }

  /* ------------------------------------------------------------------------
     9B. Pointer Spotlight on Glass Cards + Magnetic Primary CTAs
     ------------------------------------------------------------------------ */
  if (isFinePointer && !prefersReduced) {
    document.querySelectorAll('.glass-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--px', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--py', (e.clientY - rect.top) + 'px');
      }, { passive: true });
    });

    document.querySelectorAll('.btn-primary, .nav-cta, .carousel-btn, .top-btn').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Projects Track, Drag-to-Scroll, 3D Spotlight Hover & Case Study Modal
     ------------------------------------------------------------------------ */
  const projTrack = document.getElementById('projectsTrack');
  const projPrev = document.getElementById('projPrev');
  const projNext = document.getElementById('projNext');
  const carouselControls = document.querySelector('.carousel-controls');

  function syncProjectsLayout() {
    if (!projTrack) return;
    const count = projTrack.querySelectorAll('.project-card').length;
    projTrack.classList.toggle('is-carousel', count >= 3);
    if (carouselControls) {
      const canScroll = projTrack.scrollWidth > projTrack.clientWidth + 8;
      carouselControls.style.display = canScroll ? 'flex' : 'none';
    }
  }

  if (projTrack) {
    syncProjectsLayout();
    window.addEventListener('resize', syncProjectsLayout, { passive: true });

    if (projPrev && projNext) {
      const step = () => Math.min(460, projTrack.clientWidth * 0.85);
      projPrev.addEventListener('click', () => projTrack.scrollBy({ left: -step(), behavior: 'smooth' }));
      projNext.addEventListener('click', () => projTrack.scrollBy({ left: step(), behavior: 'smooth' }));
    }

    // Drag-to-scroll for horizontal overflow
    let isDragging = false, startX = 0, scrollStart = 0;
    projTrack.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      if (projTrack.scrollWidth <= projTrack.clientWidth + 8) return;
      isDragging = true;
      startX = e.pageX;
      scrollStart = projTrack.scrollLeft;
      projTrack.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      projTrack.scrollLeft = scrollStart - (e.pageX - startX);
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      projTrack.classList.remove('is-dragging');
    });
  }

  document.querySelectorAll('.project-card').forEach(card => {
    if (!isFinePointer || prefersReduced) return;
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--px', x + 'px');
      card.style.setProperty('--py', y + 'px');
      const rx = ((y / rect.height) - 0.5) * -5;
      const ry = ((x / rect.width) - 0.5) * 6;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  const PROJECT_DATA = {
    ecoswap: {
      category: '01 / Web Application · Academic Project',
      title: 'EcoSwap — Waste Exchange Platform',
      desc: 'A web application designed to help people buy, sell, and exchange recyclable waste materials through a simple, organized platform with structured backend logic.',
      highlights: [
        'Implemented user authentication and waste listing features through maintainable code.',
        'Added search and waste detail functionality for easy discovery.',
        'Used PHP and MySQL (via XAMPP) for backend logic and database management.',
        'Designed and debugged responsive web pages using HTML5 and CSS3.'
      ],
      stack: ['HTML5', 'CSS3', 'PHP', 'MySQL', 'XAMPP'],
      github: 'https://github.com/akankshabhosale2006-gif'
    }
  };

  const modalBackdrop = document.getElementById('projectModal');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalStack = document.getElementById('modalStack');
  const modalGithub = document.getElementById('modalGithub');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalDismissBtn = document.getElementById('modalDismissBtn');

  function openProjectModal(key) {
    const data = PROJECT_DATA[key];
    if (!data || !modalBackdrop) return;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalGithub.href = data.github;

    modalHighlights.innerHTML = data.highlights.map(item => `
      <li>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        <span>${item}</span>
      </li>
    `).join('');

    modalStack.innerHTML = data.stack.map(s => `<span>${s}</span>`).join('');
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lenis) lenis.stop();
  }

  function closeProjectModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lenis && !document.body.classList.contains('intro-lock')) lenis.start();
  }

  document.querySelectorAll('[data-project]').forEach(btn => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project));
  });
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProjectModal);
  if (modalDismissBtn) modalDismissBtn.addEventListener('click', closeProjectModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (introOverlay && !introOverlay.classList.contains('is-hidden')) {
        finishIntro();
        return;
      }
      closeProjectModal();
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     11. Contact: Copy Email, Mode Switcher & Mailto Form
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'akankshabhosale2006@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard');
      } catch (e) {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand('copy'); } catch (err) {}
        tmp.remove();
        showToast('Email copied to clipboard');
      }
    });
  }

  const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));
  const topicField = document.getElementById('topicField');
  let contactMode = 'opportunity';

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      contactMode = btn.dataset.mode;
      modeBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (topicField) topicField.classList.toggle('is-hidden', contactMode === 'hello');
    });
  });

  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  if (contactForm) {
    const fields = Array.from(contactForm.querySelectorAll('input[required], textarea[required]'));
    fields.forEach(field => {
      field.addEventListener('blur', () => {
        field.classList.toggle('is-invalid', !field.checkValidity());
      });
      field.addEventListener('input', () => {
        if (field.checkValidity()) field.classList.remove('is-invalid');
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      fields.forEach(field => {
        const ok = field.value.trim().length > 0 && field.checkValidity();
        field.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });
      if (!valid) {
        showToast('Please complete the required fields');
        return;
      }

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const topic = contactMode === 'hello' ? 'Hello from Portfolio' : contactForm.topic.value;
      const msg = contactForm.message.value.trim();

      const subject = encodeURIComponent(`${topic} — ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nInquiry: ${topic}\n\n${msg}`);
      window.location.href = `mailto:akankshabhosale2006@gmail.com?subject=${subject}&body=${body}`;

      if (formFeedback) {
        formFeedback.textContent = `Draft ready! Your email app should open addressed to akankshabhosale2006@gmail.com.`;
        formFeedback.classList.add('is-visible');
      }
      showToast('Opening your email app...');
    });
  }
})();
