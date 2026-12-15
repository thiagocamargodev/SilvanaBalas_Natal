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
