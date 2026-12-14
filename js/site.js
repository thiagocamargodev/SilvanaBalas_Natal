/* Navegação e entradas discretas, com conteúdo visível sem JavaScript. */
(function(){
  var header=document.querySelector('.top'), toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('#menu-principal'), last=window.scrollY;
  function close(){toggle.setAttribute('aria-expanded','false'); header.classList.remove('menu-open');}
  toggle.addEventListener('click',function(){var open=toggle.getAttribute('aria-expanded')==='true'; toggle.setAttribute('aria-expanded',String(!open)); header.classList.toggle('menu-open',!open);});
  nav.addEventListener('click',function(e){if(e.target.closest('a')) close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){close(); toggle.focus();}});
  window.addEventListener('scroll',function(){var y=window.scrollY; header.classList.toggle('top-hidden',y>100 && y>last && !header.classList.contains('menu-open')); last=y;},{passive:true});
  if (!('IntersectionObserver' in window)) return;

  var targets = document.querySelectorAll([
    '.hero-copy', '.hero-photo', '.sec-head', '.kit', '.flavor-card',
    '.blk-h', '.blk-body > *', '.order-details > summary', '.preview',
    '.review .wrap > *', '.about .wrap > *', '.candy-intro .wrap > *',
    '.candy-detail .detail-grid > *', '.footer-main > *', '.footer-bottom'
  ].join(', '));

  var enter = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) entry.target.classList.add('scroll-enter');
    });
  });

  // A margem evita reiniciar a entrada com movimentos pequenos na borda da tela.
  var reset = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) entry.target.classList.remove('scroll-enter');
    });
  }, { rootMargin: '48px 0px' });

  var staggered = '.kit, .flavor-card, .blk-body > *, .footer-main > *';
  targets.forEach(function(el) {
    if (el.matches(staggered)) {
      var siblings = Array.prototype.filter.call(el.parentElement.children, function(sibling) {
        return sibling.matches(staggered);
      });
      el.style.setProperty('--entry-delay', (siblings.indexOf(el) % 4) * 42 + 'ms');
    }
    enter.observe(el);
    reset.observe(el);
  });
})();
