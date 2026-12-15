/* Entradas do banner e das seções sem interferir na navegação ou no pedido. */
(function () {
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var entries = [];
    var content = document.querySelector('main');

    function replayOnScroll(trigger, targets, animation) {
      entries.push({ targets: targets, animation: animation });

      function replay(state) {
        if (state.isActive && !targets.some(function (target) {
          return target.contains(document.activeElement);
        })) animation.restart(true);
      }

      ScrollTrigger.create({
        trigger: trigger,
        start: 'clamp(top 94%)',
        end: 'bottom top',
        onEnter: replay,
        onEnterBack: replay
      });
    }

    var hero = document.querySelector('.hero');
    if (hero) {
      var photo = hero.querySelector('.hero-photo img');
      var copy = Array.from(hero.querySelector('.hero-copy').children);
      var intro = gsap.timeline({ paused: true });
      intro.fromTo(photo, { opacity: .5, scale: 1.045 }, {
        opacity: 1, scale: 1, duration: .55, ease: 'power2.out',
        immediateRender: false, clearProps: 'opacity,transform'
      }, 0);
      intro.fromTo(copy, { opacity: 0, y: 22 }, {
        opacity: 1, y: 0, duration: .42, stagger: .05, ease: 'power3.out',
        immediateRender: false, clearProps: 'opacity,transform'
      }, .02);
      replayOnScroll(hero, copy, intro);
    }

    document.querySelectorAll([
      '.sec-head', '.kit', '.flavor-card', '.blk-h', '.blk-body > *',
      '.order-details > summary', '.preview h3', '.review .wrap > *',
      '.about .wrap > *', '.candy-intro .wrap > *',
      '.candy-detail .detail-grid > *', '.footer-main > *', '.footer-bottom'
    ].join(', ')).forEach(function (target) {
      // Campos recolhidos passam a fazer parte do fluxo quando a pessoa abre a etapa.
      if (target.closest('details') && !target.matches('summary')) return;
      var card = target.matches('.kit, .flavor-card');
      var index = Array.prototype.indexOf.call(target.parentElement.children, target);
      var entry = gsap.fromTo(target, {
        opacity: 0, y: card ? 32 : 16, scale: card ? .965 : 1
      }, {
        opacity: 1, y: 0, scale: 1, duration: card ? .47 : .4,
        delay: card ? (index % 4) * .04 : 0,
        ease: card ? 'back.out(1.12)' : 'power3.out',
        paused: true, immediateRender: false, clearProps: 'opacity,transform'
      });
      replayOnScroll(target, [target], entry);
    });

    function finishOnFocus(event) {
      entries.forEach(function (entry) {
        if (entry.targets.some(function (target) { return target.contains(event.target); })) {
          entry.animation.progress(1).pause();
        }
      });
    }

    document.addEventListener('focusin', finishOnFocus);
    var resize = window.ResizeObserver && new ResizeObserver(function () {
      ScrollTrigger.refresh(true);
    });
    if (resize && content) resize.observe(content);

    return function () {
      document.removeEventListener('focusin', finishOnFocus);
      if (resize) resize.disconnect();
    };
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
