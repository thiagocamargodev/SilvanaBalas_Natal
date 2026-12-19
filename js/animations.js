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

/* Cada elemento aparece uma vez, sem repetir a animação ao voltar. */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const groups = [
      '.sec-head > *', '.kit', '.flavor-card', '.blk-h', '.blk-body > *',
      '.order-details > summary', '.preview h3', '.review .wrap > *',
      '.about img', '.about .wrap > div > *', '.story-intro .wrap > *',
      '.chapter img', '.chapter .wrap > div > *', '.footer-main > *', '.footer-bottom'
    ];
    const entries = new Map();
    document.querySelectorAll(groups.join(',')).forEach(el => {
      if (el.closest('details') && !el.matches('summary')) return;
      const card = el.matches('.kit, .flavor-card');
      const index = Array.from(el.parentElement.children).indexOf(el);
      const tween = gsap.fromTo(el, {opacity: 0, y: 24}, {
        opacity: 1, y: 0, duration: 1.05, ease: 'power2.out',
        delay: card ? (index % 4) * .09 : 0,
        clearProps: 'opacity,transform',
        scrollTrigger: {trigger: el, start: 'clamp(top 94%)', once: true}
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

/* Rolagem até âncoras e transição de altura nos detalhes do pedido. */
(function () {
  var gsap = window.gsap;
  if (!gsap) return;

  var ScrollToPlugin = window.ScrollToPlugin;
  var details = document.getElementById('detalhes-pedido');
  var summary = details && details.querySelector('summary');
  var body = details && details.querySelector('.blk-body');
  var root = document.documentElement;
  if (ScrollToPlugin) gsap.registerPlugin(ScrollToPlugin);

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var scrollTween;
    var detailsTween;
    var closing = false;

    function scrollToAnchor(event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link || !link.hash || event.defaultPrevented || event.button ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target) return;
      var destination = document.getElementById(link.hash.slice(1));
      if (!destination) return;

      event.preventDefault();
      if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
      if (!destination.hasAttribute('tabindex')) destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });

      if (scrollTween) scrollTween.kill();
      var offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      scrollTween = gsap.to(window, {
        scrollTo: { y: destination.id === 'topo' ? 0 : destination, offsetY: offset, autoKill: true },
        duration: .58,
        ease: 'power2.inOut'
      });
    }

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

    if (ScrollToPlugin) {
      root.classList.add('gsap-anchor-scroll');
      document.addEventListener('click', scrollToAnchor);
    }
    if (summary && body) summary.addEventListener('click', animateDetails);

    return function () {
      root.classList.remove('gsap-anchor-scroll');
      document.removeEventListener('click', scrollToAnchor);
      if (scrollTween) scrollTween.kill();
      if (summary) summary.removeEventListener('click', animateDetails);
      if (detailsTween) {
        detailsTween.kill();
        if (closing) details.open = false;
        gsap.set(body, { clearProps: 'height,marginTop,overflow' });
      }
    };
  });
})();
