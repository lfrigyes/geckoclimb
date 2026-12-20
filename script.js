/* Gecko Climb website: a soft Tex climbs the side gutters as you scroll (wide screens only), the article screens follow the text,
   and a tap on Play or Tex pops a little "Sent!" party. No libraries, no network. Movement is off when the visitor prefers reduced motion. */
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 1280px)');

  /* Tex in the right gutter, climbing from the bottom of the window to the top as the page scrolls down */
  var gut = document.querySelector('.gut.r');
  var tex = gut ? gut.querySelectorAll('.tex') : [];
  if (tex.length) {
    var queued = false;
    var place = function () {
      queued = false;
      if (!wide.matches) return;
      var vh = window.innerHeight, h = tex[0].offsetHeight || 150;
      var p, sway = 0, step = 0;
      if (mq.matches) { p = 0.45; }
      else {
        var max = Math.max(1, document.documentElement.scrollHeight - vh);
        p = Math.min(1, Math.max(0, window.pageYOffset / max));
        sway = Math.sin(p * 14) * 12;
        step = Math.floor(window.pageYOffset / 64) % tex.length;
      }
      var y = Math.round((1 - p) * (vh - h - 24) + 12);
      for (var i = 0; i < tex.length; i++) {
        tex[i].style.transform = 'translate(' + Math.round(sway) + 'px,' + y + 'px)';
        tex[i].classList.toggle('on', i === step);
      }
    };
    var ask = function () { if (!queued) { queued = true; window.requestAnimationFrame(place); } };
    if (!mq.matches) window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    place();
  }

  /* On article pages the sticky phone beside the text changes with the section being read */
  var shots = document.querySelectorAll('.aside .phone');
  if (shots.length && 'IntersectionObserver' in window) {
    shots[0].classList.add('on');
    var marks = document.querySelectorAll('[data-shot]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = parseInt(en.target.getAttribute('data-shot'), 10);
        for (var i = 0; i < shots.length; i++) shots[i].classList.toggle('on', i === n);
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    for (var m = 0; m < marks.length; m++) io.observe(marks[m]);
  } else if (shots.length) { shots[0].classList.add('on'); }

  /* The "Sent!" moment */
  var colors = ['#7cf29a', '#ffd23f', '#ff8a5b', '#b17cff', '#3aa0ff', '#ff6b6b', '#fbf8ff'];
  var layer = null;
  function getLayer() {
    if (!layer) { layer = document.createElement('div'); layer.className = 'pop-layer'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
    return layer;
  }
  function pop(x, y) {
    if (mq.matches || !document.body.animate) return;
    var host = getLayer();
    var n = 26;
    for (var i = 0; i < n; i++) {
      var el = document.createElement('i');
      var s = 6 + Math.random() * 6;
      el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + (i % 3 === 0 ? s : s * 1.7) + 'px;background:' + colors[i % colors.length] + ';border-radius:' + (i % 3 === 0 ? '50%' : '2px');
      host.appendChild(el);
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      var d = 60 + Math.random() * 120;
      var dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      var rot = (Math.random() - 0.5) * 540;
      var anim = el.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot * 0.6 + 'deg)', opacity: 1, offset: 0.62 },
        { transform: 'translate(' + dx * 1.1 + 'px,' + (dy + 70) + 'px) rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.12,.8,.3,1)', fill: 'forwards' });
      anim.onfinish = (function (node) { return function () { node.remove(); }; })(el);
    }
    var t = document.createElement('div');
    t.className = 'pop-toast'; t.textContent = 'Sent!'; t.style.left = x + 'px'; t.style.top = y + 'px';
    host.appendChild(t);
    setTimeout(function () { t.remove(); }, 1000);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-pop]') : null;
    if (!t) return;
    var r = t.getBoundingClientRect();
    var x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    if (t.classList.contains('texbtn')) {
      t.classList.remove('hop'); void t.offsetWidth; if (!mq.matches) t.classList.add('hop');
    }
    pop(x, y); /* never stops the link: the Play page still opens */
  });
})();
