/* motion.js — анимации интерфейса (30.11): вход экранов, смена задания, монетки летят в счёт, искры за верный ответ.
   Работает после каждого render(); только transform/opacity и transition (старый iPad Safari, без Element.animate). */
var MO = { view: null, kid: null, coins: {}, task: '', spark: '', x: null, y: null, t: 0 };
function moOff(){ try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
(function(){
  /* iOS включает :active только если на странице есть touchstart */
  document.addEventListener('touchstart', function(){}, { passive: true });
  function mark(e){ var p = e.touches && e.touches[0] ? e.touches[0] : e; MO.x = p.clientX; MO.y = p.clientY; MO.t = Date.now(); }
  document.addEventListener('touchstart', mark, { passive: true, capture: true });
  document.addEventListener('mousedown', mark, true);
})();
function moTapPt(){
  if (MO.x != null && Date.now() - MO.t < 4000) return { x: MO.x, y: MO.y };
  return { x: window.innerWidth / 2, y: window.innerHeight * 0.55 };
}
function moCountUp(b, from, to){
  var n = 0, steps = 14; b.textContent = from;
  var t = setInterval(function(){ n++; b.textContent = n >= steps ? to : Math.round(from + (to - from) * n / steps); if (n >= steps) clearInterval(t); }, 45);
}
function moCoins(from, to){
  var box = document.querySelector('.bar .coins'); if (!box) return;
  var b = box.querySelector('b'), r = box.getBoundingClientRect(), d = to - from;
  var hx = r.left + 18, hy = r.top + r.height / 2, p = moTapPt();
  var up = d > 0, n = Math.min(10, Math.max(3, Math.round(Math.abs(d) / 3)));
  var sx = up ? p.x : hx, sy = up ? p.y : hy, ex = up ? hx : p.x, ey = up ? hy : p.y;
  if (b && up) b.textContent = from;
  for (var i = 0; i < n; i++) (function(i){
    var c = document.createElement('span'); c.className = 'coin mo-coin';
    var jx = (Math.random() - .5) * 60, jy = (Math.random() - .5) * 40;
    c.style.webkitTransform = c.style.transform = 'translate(' + (sx + jx) + 'px,' + (sy + jy) + 'px) scale(1.15)';
    document.body.appendChild(c);
    setTimeout(function(){ c.style.webkitTransform = c.style.transform = 'translate(' + ex + 'px,' + ey + 'px) scale(.7)'; c.style.opacity = '0'; }, 30 + i * 60);
    setTimeout(function(){ if (c.parentNode) c.parentNode.removeChild(c); }, 950 + i * 60);
  })(i);
  var land = 700 + (n - 1) * 60;
  setTimeout(function(){ var bx = document.querySelector('.bar .coins'); if (!bx) return; bx.classList.remove('mo-bump', 'mo-dip'); void bx.offsetWidth; bx.classList.add(up ? 'mo-bump' : 'mo-dip'); var bb = bx.querySelector('b'); if (bb && up) moCountUp(bb, from, to); }, up ? 520 : 80);
  if (b && up) setTimeout(function(){ var bb = document.querySelector('.bar .coins b'); if (bb && bb.textContent != String(to)) bb.textContent = to; }, land + 900);
}
function moSpark(el){
  var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (var i = 0; i < 10; i++) (function(i){
    var s = document.createElement('span'); s.className = 'mo-spark c' + (1 + i % 4);
    var a = i / 10 * Math.PI * 2, R = Math.max(r.width, r.height) * .5 + 20 + Math.random() * 24;
    s.style.webkitTransform = s.style.transform = 'translate(' + cx + 'px,' + cy + 'px) rotate(45deg) scale(.4)';
    document.body.appendChild(s);
    setTimeout(function(){ s.style.webkitTransform = s.style.transform = 'translate(' + (cx + Math.cos(a) * R) + 'px,' + (cy + Math.sin(a) * R * .7) + 'px) rotate(' + (45 + i * 30) + 'deg) scale(1)'; s.style.opacity = '0'; }, 20);
    setTimeout(function(){ if (s.parentNode) s.parentNode.removeChild(s); }, 800);
  })(i);
}
function moAfter(){
  try {
    var root = app(), main = root && root.querySelector('main'), off = moOff();
    var kid = cur.kid && S.kids[cur.kid] ? cur.kid : null, view = cur.view;
    var changed = view !== MO.view || kid !== MO.kid;
    /* вход экрана */
    if (changed && main && !off) {
      main.classList.add('mo-enter');
      var els = main.querySelectorAll('.card,.tile,.kidcard,.opts .opt,.big'), k = 0;
      for (var i = 0; i < els.length && k < 14; i++) { if (els[i].parentNode.closest && els[i].parentNode.closest('.mo-up')) continue; els[i].classList.add('mo-up'); els[i].style.webkitAnimationDelay = els[i].style.animationDelay = (60 + k * 45) + 'ms'; k++; }
      var win = main.querySelector('.card.win'); if (win) { win.classList.remove('mo-up'); win.classList.add('mo-enter-win'); }
      setTimeout(function(){ main.classList.remove('mo-enter'); var u = main.querySelectorAll('.mo-up'); for (var j = 0; j < u.length; j++) u[j].classList.remove('mo-up'); }, 60 + k * 45 + 480);
    }
    /* новое задание внутри урока */
    var q = main && main.querySelector('.card.task .q'), qs = q ? (view + '|' + (q.textContent || '').slice(0, 80)) : '';
    var counter = main && main.querySelector('.counter'), sig = qs + '|' + (counter ? counter.textContent : '');
    if (!changed && q && sig !== MO.task && !off) { var card = q.closest ? q.closest('.card') : q.parentNode; card.classList.add('mo-next'); setTimeout(function(){ card.classList.remove('mo-next'); }, 400); }
    MO.task = sig;
    /* искры за верный ответ (только если ответ первый и без ошибки) */
    var right = main && main.querySelector('.opt.right');
    if (right && !main.querySelector('.opt.wrong') && !off && MO.spark !== sig) moSpark(right);
    MO.spark = right ? sig : '';
    /* монетки */
    if (kid) {
      var c = +S.kids[kid].coins || 0, was = MO.coins[kid];
      if (was != null && c !== was && !changed && !off) moCoins(was, c);
      else if (was != null && c > was && kid === MO.kid && !off) moCoins(was, c);
      MO.coins[kid] = c;
    }
    MO.view = view; MO.kid = kid;
  } catch (e) {}
}
