/* Destaques com altura estável e controle de reprodução. */
(function () {
  const root = document.querySelector('.banners');
  if (!root) return;
  const slides = [...root.querySelectorAll('.hero')];
  const controls = root.querySelector('.banner-controls');
  const buttons = controls.querySelectorAll('[aria-pressed]');
  const toggle = controls.querySelector('.rotation');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, paused = reduced.matches, timer;
  controls.hidden = false;

  function schedule() {
    clearTimeout(timer);
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', paused ? 'Reproduzir banners' : 'Pausar banners');
    if (!paused && !document.hidden && !slides[current].contains(document.activeElement)) {
      timer = setTimeout(() => show(1 - current), 6500);
    }
  }

  function show(index) {
    if (index !== current) {
      const next = slides[index];
      const previous = slides[current];
      current = index;
      previous.inert = true;
      next.inert = false;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      if (window.gsap && !reduced.matches) {
        gsap.killTweensOf(slides);
        gsap.fromTo(previous, {opacity: 1, visibility: 'visible'}, {
          autoAlpha: 0, duration: .85, ease: 'sine.inOut', clearProps: 'opacity,visibility'
        });
        gsap.fromTo(next, {autoAlpha: 0}, {
          autoAlpha: 1, duration: .85, ease: 'sine.inOut', clearProps: 'opacity,visibility'
        });
        gsap.fromTo(next.querySelectorAll('.hero-copy > *'), {y: 14}, {
          y: 0, stagger: .055, ease: 'power2.out', duration: 1, overwrite: true, clearProps: 'transform'
        });
      }
    }
    schedule();
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  toggle.addEventListener('click', () => { paused = !paused; schedule(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; schedule(); });
  root.addEventListener('focusin', schedule);
  root.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('visibilitychange', schedule);
  schedule();
})();

if (location.pathname === '/sobre' && !location.hash) {
  history.scrollRestoration = 'manual';
  window.scrollTo({top: 0, behavior: 'instant'});
}

/* Cada elemento aparece uma vez, sem repetir a animação ao voltar. */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // A moldura faz a entrada e a imagem acompanha a rolagem por dentro dela.
    const opening = document.querySelector('.story-intro');
    if (opening) {
      gsap.to(opening.querySelector('.wrap'), {
        yPercent: 38, ease: 'none',
        scrollTrigger: {trigger: opening, start: 'top top', end: 'bottom top', scrub: .55}
      });
    }
    document.querySelectorAll('.story-photo').forEach(frame => {
      const photo = frame.querySelector('img');
      gsap.fromTo(photo, {yPercent: -8, scale: 1.18}, {
        yPercent: 8, ease: 'none',
        scrollTrigger: {trigger: frame, start: 'top bottom', end: 'bottom top', scrub: .55}
      });
    });

    const groups = [
      '.sec-head > *', '.kit', '.flavor-card', '.blk-h', '.blk-body > *',
      '.order-details > summary', '.preview h3', '.review .wrap > *',
      '.about img', '.about .wrap > div > *', '.story-intro .wrap > *',
      '.story-photo', '.chapter .wrap > div > *', '.footer-main > *', '.footer-bottom'
    ];
    const entries = new Map();
    document.querySelectorAll(groups.join(',')).forEach(el => {
      if (el.closest('details') && !el.matches('summary')) return;
      const card = el.matches('.kit, .flavor-card');
      const intro = el.closest('.story-intro');
      const chapter = el.closest('.chapter');
      const index = Array.from(el.parentElement.children).indexOf(el);
      const tween = gsap.fromTo(el, {opacity: 0, y: 24}, {
        opacity: 1, y: 0, duration: 1.05, ease: 'power2.out',
        delay: intro ? index * .18 : card ? (index % 4) * .09 : 0,
        clearProps: 'opacity,transform',
        scrollTrigger: {trigger: el, start: chapter ? 'clamp(top 88%)' : 'clamp(top 94%)', once: true}
      });
      entries.set(el, tween);
    });
    function revealFocused(event) {
      entries.forEach((tween, el) => {
        if (el.contains(event.target)) tween.progress(1);
      });
    }
    document.addEventListener('focusin', revealFocused);
    return () => document.removeEventListener('focusin', revealFocused);
  });
})();

/* As seções compartilham a página inicial e o pedido em andamento. */
(function () {
  const home = !!document.getElementById('kits');
  const routes = home ? new Map([['/', 'topo'], ['/kits', 'kits'], ['/sabores', 'sabores'], ['/pedido', 'pedido']])
                      : new Map([['/sobre', 'topo']]);
  const gsap = window.gsap;
  const plugin = window.ScrollToPlugin;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let tween;
  if (gsap && plugin) {
    gsap.registerPlugin(plugin);
    root.classList.add('gsap-anchor-scroll');
  }

  function go(path, animate) {
    const el = document.getElementById(routes.get(path));
    if (!el) return;
    if (tween) tween.kill();
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const top = path === '/' || path === '/sobre' ? 0 :
      Math.max(0, el.getBoundingClientRect().top + scrollY - offset);
    if (animate) {
      el.setAttribute('tabindex', '-1');
      el.focus({preventScroll: true});
    }
    if (animate && gsap && plugin && !reduced.matches) {
      tween = gsap.to(window, {scrollTo: {y: top, autoKill: true}, duration: .65, ease: 'power2.inOut'});
    } else {
      window.scrollTo({top, behavior: 'instant'});
    }
  }

  function restore() {
    const old = location.hash.slice(1);
    if (old) {
      const match = [...routes].find(([, id]) => id === old);
      const path = home && old === 'sobre' ? '/sobre' : match?.[0] || location.pathname;
      if (path !== location.pathname && path === '/sobre') {
        location.replace(path + location.search);
        return;
      }
      history.replaceState(null, '', path + location.search);
    }
    go(location.pathname, false);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.origin !== location.origin || !routes.has(link.pathname) ||
        event.defaultPrevented || event.button || link.target || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.pathname !== link.pathname) history.pushState(null, '', link.pathname);
    go(link.pathname, true);
  });
  const down = document.querySelector('.story-down');
  if (down) {
    down.hidden = false;
    down.addEventListener('click', () => {
      const chapter = document.querySelector('.chapter');
      chapter.setAttribute('tabindex', '-1');
      chapter.focus({preventScroll: true});
      chapter.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
    });
  }
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', restore);
  window.addEventListener('load', () => {
    if (location.hash || location.pathname !== '/') restore();
  }, {once: true});
})();

/* Transição de altura nos detalhes do pedido. */
(function () {
  const gsap = window.gsap;
  const details = document.getElementById('detalhes-pedido');
  if (!gsap || !details) return;
  const summary = details.querySelector('summary');
  const body = details.querySelector('.blk-body');
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var detailsTween;
    var closing = false;

    function animateDetails(event) {
      event.preventDefault();
      var wasOpen = details.open;
      closing = wasOpen && !closing;
      if (detailsTween) detailsTween.kill();
      if (!wasOpen) {
        details.open = true;
        gsap.set(body, { height: 0, marginTop: 0 });
      }

      detailsTween = gsap.to(body, {
        height: closing ? 0 : 'auto',
        marginTop: closing ? 0 : 20,
        overflow: 'hidden',
        duration: .36,
        ease: 'power2.inOut',
        onComplete: function () {
          if (closing) details.open = false;
          closing = false;
          gsap.set(body, { clearProps: 'height,marginTop,overflow' });
        }
      });
    }

    if (summary && body) summary.addEventListener('click', animateDetails);

    return function () {
      if (summary) summary.removeEventListener('click', animateDetails);
      if (detailsTween) {
        detailsTween.kill();
        if (closing) details.open = false;
        gsap.set(body, { clearProps: 'height,marginTop,overflow' });
      }
    };
  });
})();
