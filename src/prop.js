/* ===== Прописи (25.12, идея Юрия): лист в день — распечатать, написать ручкой, сфотографировать, получить оценку =====
   Листы: docs/propisi/<id>.pdf (печать) и .webp (картинка). e1–e5 — под частые ошибки (соединение, строка, Б и м, наклон, l h v), r1–r24 — основной комплект.
   Печать. Уроки: кнопка ставит лист в очередь на сервере (tools/propisi.gs), Мак дома забирает его и печатает на HP (tools/propisi-mac.sh). Мак не отвечает — кнопка «Печать с айпада» (AirPrint).
   Словоход: сразу системное окно печати с листом.
   Проверка — запись «задания от родителей» с id «pr<лист>_…» (src/ptask.js): оценку ставит родитель кнопкой 5/4/3/«Переделать».
   В Уроках фото уходит в «Фото книг» (kind «пропись»), вечером оценку ставит Claude строкой «Указаний»: тип «пропись», предмет — id из колонки «задание», значение «4 | комментарий» (2 — переделать).
   Словоход: фото НЕ отправляется никуда, остаётся на устройстве ребёнка до оценки; родитель смотрит фото там же или бумажный лист.
   Баллы: 5 → 10, 4 → 7, 3 → 4, внутри дневного потолка. Итог — K.prop[лист] = { d, g, note }. */
const PROP = { e1: 'Буквы держатся за руки', e2: 'Буквы стоят на полу', e3: 'Буквы Б и м', e4: 'Все буквы наклонились', e5: 'Português: l, h, v',
  r1: 'Разминка: палочки и овалы', r2: 'Буквы И, Ш, Щ, Ц', r3: 'Буквы У, Ч, Л, М', r4: 'Буквы А, О, С, Е', r5: 'Буквы Ё, Д, Б, Я', r6: 'Буквы П, Т, Г, Р', r7: 'Буквы Н, К, В, З', r8: 'Буквы Ж, Х, Э, Ю', r9: 'Буквы Ф, Й, ь, ы, ъ',
  r10: 'Слова', r11: 'Предложения', r12: 'Пословицы', r13: 'Текст «Матч»', r14: 'Текст «Сыщик»', r15: 'Цифры', r16: 'Числа и примеры',
  r17: 'Português: I, U, T, A, O, C', r18: 'Português: E, L, B, D, M, N', r19: 'Português: P, R, S, V, F, G', r20: 'Português: H, J, Q, X, Z, K', r21: 'Português: W, Y, sinais', r22: 'Português: palavras', r23: 'Português: frases', r24: 'Português: texto «O jogo»' };
/* Ярик 25.12 уже сделал на бумаге листы 1, 4, 5 и 15–21 — они в конце, на повторение */
const PROP_YARIK = 'e1 e2 e3 e4 e5 r2 r3 r6 r7 r8 r9 r10 r11 r12 r13 r14 r22 r23 r24 r1 r4 r5 r15 r16 r17 r18 r19 r20 r21'.split(' ');
const PROP_RU = 'r1 r2 r3 r4 r5 r6 r7 r8 r9 e1 e2 e3 e4 r15 r16 r10 r11 r12 r13 r14'.split(' '), PROP_PT = 'r17 r18 r19 r20 r21 e5 r22 r23 r24'.split(' ');
const PROP_PTS = { 5: 10, 4: 7, 3: 4 };
function propKey(){ return KEY + '.prop'; }
const PROP_TIPS = ['Сядь прямо, лист чуть наклони, ручку держи без нажима.', 'Каждая буква стоит на нижней линии.', 'Не спеши. Лучше медленно и ровно.'];
function propOn(kid){ return !!kid && !!KIDS[kid] && T(kid) === 'yarik'; }
function propOrder(kid){ if (!FAM) return PROP_YARIK; const c = ((S.fam && S.fam.kids) || []).find(x => x.id === kid), pt = !!c && +((c.lg || {}).pt || 0) > 0; return PROP_RU.concat(pt ? PROP_PT : []); }
function propRec(kid){ const K = S.kids[kid]; if (!K.prop) K.prop = {}; return K.prop; }
function propIs(t){ return !!t && /^pr[er]\d+_/.test(t.id); }
function propSheet(t){ const m = /^pr([er]\d+)_/.exec(t.id); return m ? m[1] : ''; }
function propWait(kid){ return ptOf(kid, ['wait']).find(propIs); }
function propRedo(kid){ return ptOf(kid, ['new']).find(propIs); }
/* Что сейчас на экране: лист ждёт оценки, лист на переделку или следующий; done — на сегодня уже сдан */
function propNow(kid){ const R = propRec(kid), w = propWait(kid); if (w) return { st: 'wait', id: propSheet(w), t: w };
  const r = propRedo(kid); if (r) return { st: 'redo', id: propSheet(r), t: r };
  const today = Object.keys(R).find(x => R[x].sent === U.today()), next = propOrder(kid).find(x => !R[x] || !R[x].g);
  if (today) return { st: 'today', id: today, next }; return next ? { st: 'new', id: next } : { st: 'all' }; }

/* --- главная --- */
function propTile(kid){ if (!propOn(kid)) return ''; const N = propNow(kid); if (N.st === 'all') return ''; const R = propRec(kid)[N.id] || {};
  const sub = N.st === 'wait' ? 'Лист сдан, ждёт оценки' : N.st === 'redo' ? 'Переделай лист: ' + PROP[N.id] : N.st === 'today' ? 'На сегодня готово' : 'Лист на сегодня: ' + PROP[N.id];
  return `<button class="tile propt ${N.st === 'today' ? 'done' : N.st === 'new' ? 'new' : 'go'}" data-act="propopen"><span class="ico">${icon('pen', 'big')}</span><span class="tt"><span class="sn">Прописи</span><span class="ut">${U.esc(sub)}</span></span>${N.st === 'today' && R.g ? `<span class="mark m${R.g}">${R.g}</span>` : ''}</button>`; }

/* --- экран ребёнка --- */
function vProp(){ const kid = cur.kid; if (!kid || !propOn(kid)) return kid ? vHome() : vLogin(); const N = propNow(kid), a = GIRL(kid) ? 'а' : '';
  const top = `<main class="wrap ${LK(kid)} propk"><header class="bar"><button class="link" data-act="home">← На главную</button><span class="coins">${coinsHtml(S.kids[kid].coins)}</span></header>`;
  if (N.st === 'all') return top + `<section class="hello"><h1>Все листы сделаны</h1><p>Ты прош${a ? 'ла' : 'ёл'} все прописи. Молодец!</p></section></main>`;
  const pic = `<figure class="proppic"><img src="propisi/${N.id}.webp" alt="Лист прописи: ${U.esc(PROP[N.id])}"></figure>`, mine = propPhoto(N.t && N.t.id);
  const head = (h, p) => `<section class="hello"><p class="eyebrow">Прописи</p><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</section>`;
  if (N.st === 'wait') return top + head('Лист сдан', U.esc(PROP[N.id])) + `<div class="card"><h2>${icon('hourglass')} Ждём оценку</h2><p>${FAM ? 'Покажи лист родителям, они поставят оценку.' : 'Оценка придёт вечером, после половины девятого. Или попроси взрослых проверить сейчас.'}</p>${mine ? `<figure class="proppic"><img src="${mine}" alt="Твоё фото"></figure>` : ''}</div><button class="btn big" data-act="home">На главную</button>${propSnap('Сфотографировать заново', true)}${propHist(kid)}</main>`;
  if (N.st === 'today') { const R = propRec(kid)[N.id]; return top + head('На сегодня готово', U.esc(PROP[N.id])) + `<div class="card win"><h2>Оценка ${R.g}</h2>${R.note ? `<p>${U.esc(R.note)}</p>` : ''}<p>Один лист в день, так рука не устаёт. Завтра новый лист.</p></div><button class="btn big" data-act="home">На главную</button>${propHist(kid)}</main>`; }
  return top + head(U.esc(PROP[N.id]), 'Один лист в день, 10–15 минут') + (N.st === 'redo' ? `<div class="note">Этот лист надо переделать. ${U.esc(N.t.note || '')}</div>` : '') +
    `<div class="card propstep"><h2><span class="propn">1</span> Распечатай</h2>${pic}${propPrintBox(N.id)}</div>
    <div class="card propstep"><h2><span class="propn">2</span> Напиши ручкой</h2><ul class="plain">${PROP_TIPS.map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div class="card propstep"><h2><span class="propn">3</span> Сфотографируй</h2><p>Положи лист на стол, включи свет. Весь лист должен быть в кадре.</p>${PROP_BUSY ? '<p><b>Готовлю фото…</b></p>' : propSnap('Сфотографировать лист')}${cur.propBad ? `<p class="bad">${U.esc(cur.propBad)}</p>` : ''}</div>
    <p class="hint">Пятёрка — 10 баллов, четвёрка — 7, тройка — 4.</p>${propHist(kid)}</main>`; }
function propSnap(label, ghost){ return `<label class="btn big propsnap${ghost ? ' ghost' : ''}">${icon('camera')} ${label}<input type="file" accept="image/*" capture="environment" data-propsnap="1"></label>`; }
function propHist(kid){ const R = propRec(kid), L = Object.keys(R).filter(x => R[x].g && PROP[x]).sort((a, b) => (R[b].d > R[a].d ? 1 : -1)).slice(0, 7); return L.length ? `<div class="card"><h2>Мои листы</h2>${L.map(x => `<div class="proph"><span class="mark m${R[x].g}">${R[x].g}</span><span><b>${U.esc(PROP[x])}</b>${R[x].note ? `<br><span class="hint">${U.esc(R[x].note)}</span>` : ''}</span></div>`).join('')}</div>` : ''; }

/* --- печать --- */
let PRN = null, PRN_T = null; const PROP_FILE = {};
/* Файл листа готовим заранее: системное окно печати открывается только сразу после нажатия */
function propLoad(id){ if (PROP_FILE[id] !== undefined || typeof File === 'undefined' || !navigator.canShare) return; PROP_FILE[id] = null;
  fetch('propisi/' + id + '.pdf').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { const f = new File([b], 'Пропись.pdf', { type: 'application/pdf' }); if (navigator.canShare({ files: [f] })) PROP_FILE[id] = f; }).catch(() => { delete PROP_FILE[id]; }); }
function propLocalPrint(id){ const f = PROP_FILE[id]; if (f) { navigator.share({ files: [f] }).catch(() => {}); return; } window.open(new URL('propisi/' + id + '.pdf', document.baseURI).href, '_blank'); }
function propPrintBox(id){ propLoad(id); const how = 'Откроется окно: выбери «Напечатать», потом принтер.';
  if (FAM || TEST) return `<button class="btn big" data-act="proplocal" data-id="${id}">${icon('note')} Распечатать</button><p class="hint">${how}</p>`;
  const P = PRN && PRN.sheet === id ? PRN : null, air = `<button class="btn ghost" data-act="proplocal" data-id="${id}">Печать с айпада</button><p class="hint">${how}</p>`;
  const main = (t, ghost) => `<button class="btn big${ghost ? ' ghost' : ''}" data-act="propprint" data-id="${id}">${icon('note')} ${t}</button>`;
  if (!P) return main('Распечатать') + '<p class="hint">Лист сразу выйдет из принтера.</p>';
  if (P.st === 'send' || P.st === 'new') return `<p><b>${icon('hourglass')} Отправляю на принтер…</b></p>` + (P.slow ? air : '');
  if (P.st === 'print') return `<p><b>${icon('hourglass')} Печатается. Иди к принтеру.</b></p>`;
  if (P.st === 'done') return `<p><b>${icon('check')} Готово, забери лист из принтера.</b></p>` + main('Распечатать ещё раз', true);
  const why = P.st === 'off' ? 'Компьютер, который печатает, сейчас выключен или спит. Попроси взрослых включить его или напечатай с айпада.' : P.st === 'limit' ? 'На сегодня уже много листов. Попроси взрослых.' : P.st === 'net' ? 'Нет связи. Проверь интернет.' : 'Принтер не отвечает. Попроси взрослых посмотреть, включён ли он и есть ли бумага.';
  return `<p class="bad">${why}</p>` + main('Попробовать ещё раз', true) + air; }
function propGet(q){ return fetch(S.cfg.sync + (S.cfg.sync.includes('?') ? '&' : '?') + q).then(r => r.json()); }
function propShow(){ if (cur.view === 'prop') softRender(); }
function propPrint(id){ if (PRN && (PRN.st === 'send' || PRN.st === 'new' || PRN.st === 'print')) return; const kid = cur.kid, J = PRN = { sheet: id, st: 'send', t: Date.now() }; render();
  propGet('action=prq&op=add&sheet=' + id).then(j => { if (PRN !== J) return; if (!j || !j.ok) { J.st = j && j.st === 'limit' ? 'limit' : 'err'; propShow(); return; }
    J.id = j.id; J.st = 'new'; ev(kid, 'пропись: печать', { subj: 'Прописи', unit: PROP[id] }); propPoll(J); propShow(); }).catch(() => { if (PRN === J) { J.st = 'net'; propShow(); } }); }
/* Мак забирает лист за ~20 секунд. Не забрал за 75 — отменяем, чтобы лист не вышел неожиданно потом */
function propPoll(J){ clearTimeout(PRN_T); PRN_T = setTimeout(() => { if (PRN !== J) return; const old = Date.now() - J.t, stop = J.st === 'new' && old > 75000;
  propGet('action=prq&op=' + (stop ? 'cancel' : 'st') + '&id=' + J.id).then(j => { if (PRN !== J) return; const was = J.st + J.slow; if (j && j.ok) J.st = j.st; J.slow = J.st === 'new' && old > 40000;
    if (was !== J.st + J.slow) propShow(); if ((J.st === 'new' && !stop) || J.st === 'print') { if (old < 300000) propPoll(J); else { J.st = 'err'; propShow(); } } }).catch(() => { if (PRN !== J) return; if (old < 300000) propPoll(J); else { J.st = 'net'; propShow(); } }); }, 5000); }

/* --- фото --- */
let PROP_BUSY = false;
function propStore(){ if (TEST) return window.PROP_TESTPIC || null; try { return JSON.parse(localStorage.getItem(propKey()) || 'null'); } catch (e) { return null; } }
function propSave(x){ if (TEST) { window.PROP_TESTPIC = x; return; } try { if (x) localStorage.setItem(propKey(), JSON.stringify(x)); else localStorage.removeItem(propKey()); } catch (e) { try { localStorage.removeItem(propKey()); } catch (z) {} } }
function propPhoto(id){ const x = id && propStore(); return x && x.id === id && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x.data) ? x.data : ''; }
function propTake(input){ const kid = cur.kid, f = input.files && input.files[0]; if (!f || !kid || PROP_BUSY) return; const N = propNow(kid); if (!['new', 'redo', 'wait'].includes(N.st)) return;
  PROP_BUSY = true; cur.propBad = ''; const fail = m => { PROP_BUSY = false; cur.propBad = m; cur.propTry = (cur.propTry || 0) + 1; if (cur.view === 'prop') render(); if (N.st === 'wait') alertMsg(m); };
  bkPrep(f, 1800, .82, data => { if (!data) return fail('Не получилось открыть фото. Попробуй ещё раз.');
    bkQuality(data, q => { if ((q.dark || q.blur) && (cur.propTry || 0) < 2) { ev(kid, 'пропись: фото не подошло', { subj: 'Прописи', unit: PROP[N.id], text: 'яркость ' + q.mean + ', резкость ' + q.lap }); return fail(q.dark ? 'Темно. Включи свет и сфотографируй ещё раз.' : 'Фото размытое. Подержи айпад неподвижно и сфотографируй ещё раз.'); }
      bkPrep(f, 1000, .6, small => { PROP_BUSY = false; cur.propTry = 0; propSubmit(kid, N, data, small || ''); }); }); });
  try { input.value = ''; } catch (e) {} if (cur.view === 'prop') render(); }
function propSubmit(kid, N, data, small){ let t = N.t;
  if (!t || !ptGet(t.id) || t.st === 'ok') { t = ptNew(kid, { kind: 'chore', title: 'Пропись: ' + PROP[N.id], pts: PROP_PTS[5] }); t.id = 'pr' + N.id + '_' + Date.now().toString(36); ptAll().push(t); }
  t.st = 'wait'; t.note = ''; ptTouch(t); const R = propRec(kid); R[N.id] = Object.assign({}, R[N.id], { sent: U.today() });
  propSave({ id: t.id, kid, data: small, up: FAM ? 1 : 0 }); ev(kid, 'пропись: сдан лист', { subj: 'Прописи', unit: PROP[N.id], text: t.id });
  if (!FAM && !TEST) propUp(data); save(); render(); window.scrollTo(0, 0); alertMsg(FAM ? 'Лист сдан. Покажи его родителям' : 'Лист сдан, ждём оценку'); }
/* Отправка (Уроки). Если приложение закрыли раньше времени — при следующем входе уйдёт уменьшенная копия */
let PROP_UP = false;
function propUp(data){ const x = propStore(); if (FAM || TEST || PROP_UP || !x || x.up || !S.cfg.sync || !navigator.onLine) return; const t = ptGet(x.id); if (!t || !KIDS[x.kid]) return; PROP_UP = true;
  fetch(S.cfg.sync, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ photo: { kid: KIDS[x.kid].name, book: 'propisi', kind: 'пропись', task: x.id, note: t.title, n: ++BK_SEQ, data: data || x.data } }) })
    .then(() => { PROP_UP = false; const y = propStore(); if (y && y.id === x.id && y.data === x.data) { y.up = 1; propSave(y); } else propUp(); }).catch(() => { PROP_UP = false; }); }
setInterval(() => { if (cur.kid) propUp(); }, 30000);
document.addEventListener('change', e => { const el = e.target; if (el && el.getAttribute && el.getAttribute('data-propsnap')) propTake(el); });

/* --- оценка: кнопки родителя и строка «Указаний» --- */
function propGrade(t, g, note, who){ g = Math.max(2, Math.min(5, Math.round(g))); note = String(note || '').trim().slice(0, 300); t.res = String(g);
  if (g === 2) { t.st = 'new'; t.note = note || 'Пиши медленнее и ровнее.'; } else { t.st = 'ok'; t.pts = t.got = PROP_PTS[g]; t.note = note; }
  ptTouch(t); ptEv(t.kid, t, 'пропись, оценка ' + (g === 2 ? '2, переделать' : g) + ' (' + who + ')' + (note ? ': ' + note : ''), g === 2 ? 0 : t.pts); }
/* false — такого листа на этом устройстве ещё нет, строку попробуем позже */
function propFromRow(kid, row){ const t = ptGet(String(row.subj || '').trim()); if (!t || t.kid !== kid || !propIs(t)) return false; if (t.st !== 'wait') return true;
  const m = String(row.value || '').split('|'), g = parseInt(m[0], 10); if (!(g >= 1 && g <= 5)) return false; propGrade(t, g, m.slice(1).join('|'), 'проверка фото'); return true; }
/* Начисление на устройстве ребёнка (вызывает ptPay): внутри дневного потолка, оценка — в историю */
function propPaid(kid, t){ const R = propRec(kid), id = propSheet(t), g = parseInt(t.res, 10) || 5; R[id] = Object.assign({}, R[id], { d: U.today(), g, note: t.note || '' }); const x = propStore(); if (x && x.id === t.id) propSave(null);
  return { p: piggyAdd(S.kids[kid], PROP_PTS[g] || 0), g }; }
function propWaitRow(t){ const src = propPhoto(t.id);
  return `<div class="ptrow propr"><div><b>${U.esc(t.title)}</b>${src ? `<img class="propmine" src="${src}" alt="Фото листа">` : `<br><span class="hint">${FAM ? 'Фото — на устройстве ребёнка. Можно посмотреть сам лист.' : 'Посмотрите лист или дождитесь вечерней проверки.'}</span>`}</div><div class="ptbtns">${[5, 4, 3].map(g => `<button class="btn small" data-act="propg" data-id="${t.id}" data-g="${g}">${g}</button>`).join('')}<button class="btn small ghost" data-act="propg" data-id="${t.id}" data-g="2">Переделать</button></div></div>`; }
function propAct(act, b){ switch (act) {
  case 'propopen': cur.propBad = ''; cur.propTry = 0; go('prop'); return true;
  case 'propprint': propPrint(b.dataset.id); return true;
  case 'proplocal': propLocalPrint(b.dataset.id); return true;
  case 'propg': { const t = ptGet(b.dataset.id), g = +b.dataset.g; if (!t || t.st !== 'wait') return true; let n = ''; if (g === 2) { n = window.prompt('Что исправить? (можно оставить пустым)', ''); if (n === null) return true; } propGrade(t, g, n, 'родитель'); alertMsg(g === 2 ? 'Лист вернулся на переделку' : 'Оценка ' + g + ' поставлена'); render(); return true; } }
  return false; }
