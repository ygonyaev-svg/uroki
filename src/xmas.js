/* ===== Новогоднее оформление: 1 декабря – 7 января. Гирлянда сверху и редкий снег за карточками (без эмодзи) ===== */
(function(){
  const d = U.today(), m = +d.slice(5, 7), day = +d.slice(8, 10);
  if (!(m === 12 || (m === 1 && day <= 7))) return;
  const de = document.documentElement; de.classList.add('xmas');
  const flake = s => `<svg width="${s}" height="${s}" viewBox="-10 -10 20 20" aria-hidden="true"><g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M0,-9V9M-7.8,-4.5L7.8,4.5M-7.8,4.5L7.8,-4.5"/><path d="M-2.5,-7L0,-5L2.5,-7M-2.5,7L0,5L2.5,7" fill="none"/></g></svg>`;
  const C = ['#e11d48', '#f59e0b', '#16a34a', '#2563eb', '#f8fafc'];
  let bulbs = ''; for (let i = 0; i < 24; i++) { const x = 20 + i * 40, y = i % 2 ? 24 : 11;
    bulbs += `<g transform="translate(${x},${y})"><rect x="-3" y="-4" width="6" height="5" rx="1" fill="#475569"/><ellipse cy="7" rx="6" ry="8.5" fill="${C[i % C.length]}" class="xb xb${i % 3}"/><ellipse cx="-2" cy="4" rx="1.6" ry="3" fill="#fff" opacity=".55"/></g>`; }
  const wire = 'M0,10 ' + Array.from({ length: 24 }, (_, i) => `Q${i * 40 + 10},${i % 2 ? 30 : 4} ${i * 40 + 40},18`).join(' ');
  const g = document.createElement('div'); g.className = 'xgar';
  g.innerHTML = `<svg viewBox="0 0 960 44" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="${wire}" fill="none" stroke="#334155" stroke-width="2"/>${bulbs}</svg>`;
  const sn = document.createElement('div'); sn.className = 'xsnow';
  let h = ''; for (let i = 0; i < 16; i++) { const s = 10 + (i * 7) % 14; h += `<i style="left:${(i * 61) % 100}%;animation-duration:${14 + (i * 5) % 11}s;animation-delay:-${(i * 3.7) % 20}s;opacity:${.5 + (i % 4) * .12}">${flake(s)}</i>`; }
  sn.innerHTML = h;
  const add = () => { document.body.appendChild(sn); document.body.appendChild(g); };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
