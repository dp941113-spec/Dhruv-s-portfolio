(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const nav = document.getElementById('nav');
  const menu = document.querySelector('.menu');
  const theme = document.querySelector('.theme');
  const cursor = document.querySelector('.cursor');
  const copyButtons = document.querySelectorAll('[data-copy]');
  const copyStatus = document.querySelector('.copy-status');
  const sections = [...document.querySelectorAll('main>section')];
  const links = [...nav.querySelectorAll('a')];
  const island = header.querySelector('.bar');
  const current = menu.querySelector('.current');
  const time = document.querySelector('.local time');
  const formatter = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
  const tick = () => {
    time.textContent = formatter.format(new Date());
  };
  tick();
  setInterval(tick, 10000);
  const small = matchMedia('(max-width: 850px)');
  const finePointer = matchMedia(
    '(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)',
  );
  let currentSection, frame, messageTimeout;

  function setTheme(value) {
    root.dataset.theme = value;
    theme.setAttribute('aria-label', value === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    document.querySelector('meta[name=theme-color]').content = value === 'dark' ? '#101015' : '#f8f7f4';
  }
  setTheme(root.dataset.theme);
  theme.addEventListener('click', () => {
    root.classList.add('theme-transition');
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try {
      localStorage.setItem('dp-glass-theme', root.dataset.theme);
    } catch {}
    setTimeout(() => root.classList.remove('theme-transition'), 420);
  });

  // The wide menu is always visible at the top. When it folds, a deliberate
  // hover can peek inside it, and a tap, click or keypress holds it open.
  let pinned = false,
    hover = false,
    dwell;
  const compact = () => small.matches || header.classList.contains('scrolled');
  const expanded = () => header.classList.contains('menu-open');
  function updateIsland() {
    const minimal = compact();
    const open = minimal && (pinned || hover);
    header.classList.toggle('compact', minimal);
    header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    current.textContent = open
      ? 'Close'
      : currentSection === 'home' || !currentSection
        ? 'Menu'
        : nav.querySelector('[aria-current]').textContent;
    nav.inert = minimal && !open;
    menu.tabIndex = minimal && (!open || small.matches) ? 0 : -1;
  }
  function cancelDwell() {
    clearTimeout(dwell);
    dwell = null;
  }
  function closeIsland() {
    cancelDwell();
    pinned = false;
    hover = false;
    updateIsland();
  }
  // Wait for an actual movement. A menu can contract under a stationary
  // cursor, and the next hover may start within the compact pill itself.
  island.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !small.matches && compact() && !dwell && !e.buttons && !expanded()) {
      dwell = setTimeout(() => {
        dwell = null;
        hover = true;
        updateIsland();
      }, 180);
    }
  });
  island.addEventListener('pointerdown', cancelDwell);
  island.addEventListener('pointerleave', () => {
    cancelDwell();
    if (hover) {
      hover = false;
      if (nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))
        pinned = true;
      updateIsland();
    }
  });
  menu.addEventListener('click', (event) => {
    cancelDwell();
    pinned = !pinned;
    hover = false;
    updateIsland();
    if (pinned && event.detail === 0) links[0].focus({ preventScroll: true });
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('#nav a')) {
      closeIsland();
    } else if (!island.contains(e.target) && expanded()) closeIsland();
  });
  document.addEventListener('focusin', (e) => {
    if (!island.contains(e.target) && expanded()) closeIsland();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && expanded()) {
      closeIsland();
      menu.focus({ preventScroll: true });
    }
    if (e.key === 'Tab') hideCursor();
  });
  small.addEventListener('change', closeIsland);
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  function updateScrollProgress() {
    const maxScroll = root.scrollHeight - innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    root.style.setProperty('--scroll-progress', progress.toFixed(4));
  }

  function updateNav() {
    frame = null;
    updateScrollProgress();
    const wasScrolled = header.classList.contains('scrolled');
    const scrolled = scrollY > 85;
    header.classList.toggle('scrolled', scrolled);
    const section = sections.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.36).pop();
    const index = (scrollY + innerHeight >= root.scrollHeight - 3 ? 'contact' : section?.id) || 'home';
    if (currentSection === index && scrolled === wasScrolled) return;
    currentSection = index;
    links.forEach((a) => {
      if (a.hash === '#' + index) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    if (!small.matches && scrolled !== wasScrolled) {
      cancelDwell();
      pinned = false;
      hover = false;
    }
    updateIsland();
  }
  updateNav();
  for (const event of ['scroll', 'resize', 'pageshow'])
    window.addEventListener(
      event,
      () => {
        if (!frame) frame = requestAnimationFrame(updateNav);
      },
      { passive: true },
    );

  document.getElementById('year').textContent = new Date().getFullYear();
  copyButtons.forEach((copy) =>
    copy.addEventListener('click', async () => {
      const value = copy.dataset.copy;
      const caption = value.includes('@') ? 'Email address' : 'Phone number';
      const confirm = () => {
        copyStatus.textContent = caption + ' copied';
        copy.classList.add('copied');
        setTimeout(() => copy.classList.remove('copied'), 1400);
      };
      try {
        await navigator.clipboard.writeText(value);
        confirm();
      } catch {
        const range = document.createRange();
        range.selectNodeContents(copy.previousElementSibling);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        if (document.execCommand('copy')) {
          selection.removeAllRanges();
          confirm();
        } else copyStatus.textContent = caption + ' selected. Use your device’s Copy command.';
      }
      clearTimeout(messageTimeout);
      messageTimeout = setTimeout(() => (copyStatus.textContent = ''), 3200);
    }),
  );

  const cursorDot = document.querySelector('.cursor-dot');
  let lastTarget;
  function morph(el) {
    const link = el?.closest('a,button,summary') || null;
    if (lastTarget === link) return;
    lastTarget = link;
    const text = link?.dataset.cursor || '';
    const isHot = !!link;
    const isLabeled = !!text;
    cursor.classList.toggle('hot', isHot);
    cursor.classList.toggle('labeled', isLabeled);
    cursor.textContent = text;
    if (cursorDot) {
      cursorDot.classList.toggle('hot', isHot);
      cursorDot.classList.toggle('labeled', isLabeled);
    }
  }
  let cursorFrame = 0,
    targetX = 0,
    targetY = 0,
    ringX = 0,
    ringY = 0,
    lastTime = 0,
    cursorReady = false,
    glassDirty = false,
    target = null;
  const ringSpeed = 18;
  function drawCursor(now) {
    cursorFrame = 0;
    if (!target) return;
    if (!cursorReady) {
      ringX = targetX;
      ringY = targetY;
      lastTime = now;
      cursorReady = true;
    }
    const dt = lastTime ? Math.min(Math.max((now - lastTime) / 1000, 0), 0.05) : 1 / 60;
    lastTime = now;
    const ease = 1 - Math.exp(-ringSpeed * dt);
    ringX += (targetX - ringX) * ease;
    ringY += (targetY - ringY) * ease;

    if (!document.body.classList.contains('custom-cursor')) {
      document.body.classList.add('custom-cursor');
    }
    // Inner dot tracks the pointer immediately for zero-latency clicking,
    // while the outer ring glides smoothly with frame-rate-independent easing.
    if (cursorDot) {
      cursorDot.style.translate = targetX + 'px ' + targetY + 'px';
    }
    cursor.style.translate = ringX.toFixed(2) + 'px ' + ringY.toFixed(2) + 'px';
    morph(target);

    if (glassDirty) {
      glassDirty = false;
      const glass = target.closest('.glass');
      if (glass) {
        const bounds = glass.getBoundingClientRect();
        glass.style.setProperty('--shine-x', targetX - bounds.left + 'px');
        glass.style.setProperty('--shine-y', targetY - bounds.top + 'px');
      }
    }

    if (Math.abs(targetX - ringX) > 0.05 || Math.abs(targetY - ringY) > 0.05) {
      cursorFrame = requestAnimationFrame(drawCursor);
    } else {
      ringX = targetX;
      ringY = targetY;
      lastTime = 0;
      cursor.style.translate = ringX + 'px ' + ringY + 'px';
    }
  }
  document.addEventListener(
    'pointermove',
    (event) => {
      if (!finePointer.matches || event.pointerType !== 'mouse' || event.target.closest('dialog')) return;
      targetX = event.clientX;
      targetY = event.clientY;
      target = event.target;
      glassDirty = true;
      if (!cursorFrame) cursorFrame = requestAnimationFrame(drawCursor);
    },
    { passive: true },
  );
  document.addEventListener('pointerover', (event) => {
    if (!finePointer.matches || event.pointerType !== 'mouse' || event.target.closest('dialog')) return;
    morph(event.target);
  });
  document.addEventListener('pointerdown', () => {
    cursor.classList.add('down');
    cursorDot?.classList.add('down');
  });
  function releaseCursor() {
    cursor.classList.remove('down');
    cursorDot?.classList.remove('down');
  }
  document.addEventListener('pointerup', releaseCursor);
  document.addEventListener('pointercancel', releaseCursor);
  function hideCursor() {
    cancelAnimationFrame(cursorFrame);
    cursorFrame = 0;
    lastTime = 0;
    cursorReady = false;
    glassDirty = false;
    target = null;
    releaseCursor();
    document.body.classList.remove('custom-cursor');
  }
  document.addEventListener('pointerleave', hideCursor);
  window.addEventListener('blur', hideCursor);
  finePointer.addEventListener('change', hideCursor);

  // Scroll-triggered reveal animations
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll(
    'main > section:not(#home) h2, main > section:not(#home) h3, main > section:not(#home) article, main > section:not(#home) .card, main > section:not(#home) .project, main > section:not(#home) li, .contact-actions',
  );
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    revealTargets.forEach((el, idx) => {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', ((idx % 4) * 0.06).toFixed(2) + 's');
      observer.observe(el);
    });
  }
})();
