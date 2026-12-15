/* Menu e visibilidade do cabeçalho. */
(function(){
  var header=document.querySelector('.top'), toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('#menu-principal'), last=window.scrollY;
  function close(){toggle.setAttribute('aria-expanded','false'); header.classList.remove('menu-open');}
  toggle.addEventListener('click',function(){var open=toggle.getAttribute('aria-expanded')==='true'; toggle.setAttribute('aria-expanded',String(!open)); header.classList.toggle('menu-open',!open);});
  nav.addEventListener('click',function(e){if(e.target.closest('a')) close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){close(); toggle.focus();}});
  window.addEventListener('scroll',function(){var y=window.scrollY; header.classList.toggle('top-hidden',y>100 && y>last && !header.classList.contains('menu-open')); last=y;},{passive:true});
})();
