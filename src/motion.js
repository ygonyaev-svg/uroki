/* motion.js — анимации интерфейса (30.11): вход экранов, смена задания, монетки летят в счёт, искры за верный ответ.
   Работает после каждого render(); только transform/opacity и transition (старый iPad Safari, без Element.animate). */
var MO = { view: null, kid: null, coins: {}, pig: {}, bars: {}, task: '', spark: '', x: null, y: null, t: 0, homeDay: {} };
function moOld(){ return document.body.classList.contains('anya'); }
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
  var n = 0, steps = 9; b.textContent = from;
  var t = setInterval(function(){ n++; b.textContent = n >= steps ? to : Math.round(from + (to - from) * n / steps); if (n >= steps) clearInterval(t); }, 45);
}
function moCoins(from, to, pt){
  var box = document.querySelector('.bar .coins'); if (!box) return;
  var b = box.querySelector('b'), r = box.getBoundingClientRect(), d = to - from;
  var hx = r.left + 18, hy = r.top + r.height / 2, p = pt || moTapPt();
  var up = d > 0, n = moOld() ? 2 : Math.min(5, Math.max(2, Math.round(Math.abs(d) / 5)));
  var sx = up ? p.x : hx, sy = up ? p.y : hy, ex = up ? hx : p.x, ey = up ? hy : p.y;
  if (b && up) b.textContent = from;
  for (var i = 0; i < n; i++) (function(i){
    var c = document.createElement('span'); c.className = 'coin mo-coin';
    var jx = (Math.random() - .5) * 60, jy = (Math.random() - .5) * 40;
    c.style.webkitTransform = c.style.transform = 'translate(' + (sx + jx) + 'px,' + (sy + jy) + 'px) scale(1.15)';
    document.body.appendChild(c);
    setTimeout(function(){ c.style.webkitTransform = c.style.transform = 'translate(' + ex + 'px,' + ey + 'px) scale(.7)'; c.style.opacity = '0'; }, 30 + i * 70);
    setTimeout(function(){ if (c.parentNode) c.parentNode.removeChild(c); }, 700 + i * 70);
  })(i);
  var land = 480 + (n - 1) * 70;
  setTimeout(function(){ var bx = document.querySelector('.bar .coins'); if (!bx) return; bx.classList.remove('mo-bump', 'mo-dip'); void bx.offsetWidth; bx.classList.add(up ? 'mo-bump' : 'mo-dip'); var bb = bx.querySelector('b'); if (bb && up) moCountUp(bb, from, to); }, up ? 400 : 60);
  if (b && up) setTimeout(function(){ var bb = document.querySelector('.bar .coins b'); if (bb && bb.textContent != String(to)) bb.textContent = to; }, land + 900);
}
function moPop(el, cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(function(){ el.classList.remove(cls); }, 700); }
function moSpark(el){
  var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (var i = 0; i < 6; i++) (function(i){
    var s = document.createElement('span'); s.className = 'mo-spark c' + (1 + i % 4);
    var a = i / 6 * Math.PI * 2 + .3, R = Math.max(r.width, r.height) * .5 + 14 + Math.random() * 14;
    s.style.webkitTransform = s.style.transform = 'translate(' + cx + 'px,' + cy + 'px) rotate(45deg) scale(.4)';
    document.body.appendChild(s);
    setTimeout(function(){ s.style.webkitTransform = s.style.transform = 'translate(' + (cx + Math.cos(a) * R) + 'px,' + (cy + Math.sin(a) * R * .7) + 'px) rotate(' + (45 + i * 30) + 'deg) scale(1)'; s.style.opacity = '0'; }, 20);
    setTimeout(function(){ if (s.parentNode) s.parentNode.removeChild(s); }, 600);
  })(i);
}
function moAfter(){
  try {
    var root = app(), main = root && root.querySelector('main'), off = moOff();
    var kid = cur.kid && S.kids[cur.kid] ? cur.kid : null, view = cur.view;
    var changed = view !== MO.view || kid !== MO.kid;
    /* вход экрана */
    var nt = view === 'home' && main ? main.querySelector('.tile.go:not(.locked),.tile.new:not(.locked)') : null; if (nt) nt.classList.add('mo-nexttile');
    /* очередь карточек — только при первом входе на главную за день; остальные экраны просто проявляются */
    var stag = view === 'home' && kid && MO.homeDay[kid] !== cur.ds;
    if (stag) MO.homeDay[kid] = cur.ds;
    if (changed && main && !off) {
      main.classList.add('mo-enter');
      var els = stag ? main.querySelectorAll('.card,.tile,.kidcard,.big') : [], k = 0;
      for (var i = 0; i < els.length && k < 8; i++) { if (els[i].parentNode.closest && els[i].parentNode.closest('.mo-up')) continue; els[i].classList.add('mo-up'); els[i].style.webkitAnimationDelay = els[i].style.animationDelay = (k * 35) + 'ms'; k++; }
      var win = main.querySelector('.card.win'); if (win && MO.winDay !== kid + cur.ds) { MO.winDay = kid + cur.ds; win.classList.remove('mo-up'); win.classList.add('mo-enter-win'); }
      setTimeout(function(){ main.classList.remove('mo-enter'); var u = main.querySelectorAll('.mo-up'); for (var j = 0; j < u.length; j++) u[j].classList.remove('mo-up'); }, k * 35 + 340);
    }
    /* новое задание внутри урока */
    var q = main && main.querySelector('.card.task .q'), qs = q ? (view + '|' + (q.textContent || '').slice(0, 80)) : '';
    var counter = main && main.querySelector('.counter'), sig = qs + '|' + (counter ? counter.textContent : '');
    if (!changed && q && sig !== MO.task && !off) { var card = q.closest ? q.closest('.card') : q.parentNode; card.classList.add('mo-next'); setTimeout(function(){ card.classList.remove('mo-next'); }, 400); }
    MO.task = sig;
    /* искры за верный ответ (только если ответ первый и без ошибки) */
    var right = main && main.querySelector('.opt.right');
    if (right && !main.querySelector('.opt.wrong') && !off && !moOld() && MO.spark !== sig) moSpark(right);
    MO.spark = right ? sig : '';
    /* монетки; копилка и приз — свои точки полёта */
    if (kid) {
      var K = S.kids[kid], c = +K.coins || 0, was = MO.coins[kid], pg = +K.piggy || 0, pw = MO.pig[kid];
      var pig = main && main.querySelector('.piggy .pig'), won = main && main.querySelector('.card.win');
      var pt = null;
      if (pig && pw != null && pg !== pw) { var pr = pig.getBoundingClientRect(); pt = { x: pr.left + pr.width / 2, y: pr.top + pr.height / 2 }; if (!off) moPop(pig, pg > pw ? 'mo-pigin' : 'mo-pigout'); var pb = main.querySelector('.piggy .pigt b'); if (pb && !off) moCountUp(pb, pw, pg); }
      else if (won && view === 'prizes' && was != null && c < was) { var wr = won.getBoundingClientRect(); pt = { x: wr.left + wr.width / 2, y: wr.top + Math.min(wr.height / 2, 80) }; if (!off) { won.classList.add('mo-enter-win'); setTimeout(function(){ moSpark(won); }, 520); } }
      if (was != null && c !== was && (!changed || c > was || pt) && kid === MO.kid && !off) moCoins(was, c, pt);
      MO.coins[kid] = c; MO.pig[kid] = pg;
    }
    /* полоски прогресса доезжают от прежнего значения */
    if (main) { var bars = main.querySelectorAll('.prog i'), nb = {}; for (var bi = 0; bi < bars.length; bi++) (function(el, key){
      var w = el.style.width, old = MO.bars[key]; nb[key] = w;
      if (old != null && old !== w && !off) { el.style.transition = 'none'; el.style.width = old; void el.offsetWidth; el.style.transition = 'width .6s cubic-bezier(.3,1.2,.5,1)'; el.style.width = w; if (w === '100%') setTimeout(function(){ moPop(el.parentNode, 'mo-full'); }, 600); }
    })(bars[bi], view + '|' + bi); for (var kk in nb) MO.bars[kk] = nb[kk]; }
    MO.view = view; MO.kid = kid;
  } catch (e) {}
}
