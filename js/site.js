/* Menu e visibilidade do cabeçalho. */
(function(){
  var header=document.querySelector('.top'), toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('#menu-principal'), last=window.scrollY;
  function close(){toggle.setAttribute('aria-expanded','false'); header.classList.remove('menu-open');}
  toggle.addEventListener('click',function(){var open=toggle.getAttribute('aria-expanded')==='true'; toggle.setAttribute('aria-expanded',String(!open)); header.classList.toggle('menu-open',!open);});
  nav.addEventListener('click',function(e){if(e.target.closest('a')) close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){close(); toggle.focus();}});
  window.addEventListener('scroll',function(){var y=window.scrollY; header.classList.toggle('top-hidden',y>100 && y>last && !header.classList.contains('menu-open')); last=y;},{passive:true});
})();

/* Carrossel de kits nas larguras em que a grade não cabe. */
(function () {
  var track = document.getElementById('kits-slider');
  if (!track) return;

  var cards = Array.from(track.children);
  var controls = document.querySelector('.kits-controls');
  var previous = controls.querySelector('[data-step="-1"]');
  var next = controls.querySelector('[data-step="1"]');
  var status = controls.querySelector('output');
  var compact = window.matchMedia('(max-width: 900px)');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function cardPosition(card) {
    return card.offsetLeft - cards[0].offsetLeft;
  }

  function currentCard() {
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) {
      return cards.length - 1;
    }
    return cards.reduce(function (current, card, index) {
      return Math.abs(cardPosition(card) - track.scrollLeft) <
        Math.abs(cardPosition(cards[current]) - track.scrollLeft) ? index : current;
    }, 0);
  }

  function update() {
    controls.hidden = !compact.matches;
    if (!compact.matches) return;
    var index = currentCard();
    previous.setAttribute('aria-disabled', index === 0);
    next.setAttribute('aria-disabled', index === cards.length - 1);
    var message = (index + 1) + ' de ' + cards.length;
    if (status.textContent !== message) status.textContent = message;
  }

  controls.addEventListener('click', function (event) {
    var button = event.target.closest('[data-step]');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    var index = currentCard() + Number(button.dataset.step);
    if (!cards[index]) return;
    track.scrollTo({ left: cardPosition(cards[index]), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });

  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
