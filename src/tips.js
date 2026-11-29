/* Подсказки по касанию: дети нажимают на непонятное (баллы, копилку, проценты…) — всплывает объяснение, можно послушать. */
const TIPS = {
  coins: ['⭐ Баллы на счёте', 'Это твои баллы. 1 балл = 1 минута игры или мультиков сверх обычного времени. Их можно потратить на призы, которые ты выбрал{а}.'],
  piggy: ['🐷 Копилка', 'Все заработанные баллы сразу идут на твой счёт. В копилку ты кладёшь их сам{а}: сколько положил{а} — столько ушло со счёта. Каждое воскресенье к тому, что пролежало в копилке всю неделю, добавляется десять процентов — подарок за терпение. Забрать из копилки можно в любой момент, кнопкой «Взять на счёт».'],
  percent: ['% Процент', 'Процент — это одна сотая часть. Десять процентов от ста баллов — это десять баллов. Десять процентов от пятидесяти — пять. Чем больше накопил{а}, тем больше прибавка.'],
  drip: ['📈 Капитал растёт', 'Капитал — это всё, что у тебя есть: счёт и копилка вместе. За каждый верный ответ с первого раза капитал чуть-чуть растёт. Пять верных подряд — растёт в полтора раза быстрее, десять подряд — в два раза. Ошибка начинает серию заново.'],
  rest: ['☕ Перерыв', 'Голове нужен отдых. Каждые двадцать минут я спрошу, не устал{а} ли ты: можно продолжить или выбрать отдых. После часа занятий подряд — большой перерыв на два часа. Пройденные уроки и работа над ошибками открыты всегда.'],
  base: ['🎮 Обычное время', 'Каждый день у тебя есть: {list}. Это время есть всегда. Баллы добавляют минуты сверху.'],
  wpm: ['📖 Скорость чтения', 'Это сколько слов ты читаешь вслух за одну минуту. Чем больше читаешь, тем быстрее и легче получается.'],
  norm: ['📏 Норма', 'Норма — сколько слов в минуту обычно читают дети твоего класса к концу учебного года.'],
  level: ['🏅 Уровень чтения', 'Уровень растёт, когда ты ставишь новый рекорд скорости и читаешь без ошибок. За каждый новый уровень — значок и десять баллов.'],
  acc: ['🎯 Точность', 'Точность — сколько слов из ста ты прочитал{а} правильно.'],
  prog: ['📊 Полоска', 'Полоска показывает, сколько уроков на сегодня уже сделано.'],
  mark: ['📝 Оценка', 'Оценка за урок, как в школе: пять — отлично, четыре — хорошо, три — нужно повторить. Считается только первый ответ.']
};
function tipText(key){ const t = TIPS[key]; if (!t) return null; const girl = cur.kid && (typeof GIRL === 'function' ? GIRL(cur.kid) : cur.kid === 'anya'); let tx = t[1].replace(/\{а\}/g, girl ? 'а' : ''); if (cur.kid && typeof baseList === 'function') tx = tx.replace('{list}', baseList(cur.kid).filter(x => x.m > 0).map(x => x.name + ' ' + x.m + ' ' + U.pl(x.m, 'минута', 'минуты', 'минут')).join(', ') || 'свободного времени пока нет'); else tx = tx.replace('{list}', 'игры 60 минут, YouTube 30 минут'); return [t[0], tx]; }
function tipShow(key){ const t = tipText(key); if (!t) return; tipHide(); const d = document.createElement('div'); d.className = 'tipbox'; d.id = 'tipbox'; d.setAttribute('role', 'dialog');
  d.innerHTML = `<div class="tipin"><h3>${U.esc(t[0])}</h3><p>${U.esc(t[1])}</p><div class="tiprow"><button class="btn small" data-tipsay="${key}">🔊 Послушать</button><button class="btn ghost small" data-tipclose="1">Понятно</button></div></div>`;
  document.body.appendChild(d); }
function tipHide(){ const o = document.getElementById('tipbox'); if (o) o.remove(); }
document.addEventListener('click', e => { const s = e.target.closest('[data-tipsay]'); if (s) { const t = tipText(s.dataset.tipsay); if (t) say(t[0].replace(/^[^А-Яа-яЁё%]+/, '') + '. ' + t[1], 'ru-RU'); return; }
  if (e.target.closest('[data-tipclose]') || e.target.id === 'tipbox') { try { sayStop(); } catch (x) {} tipHide(); return; }
  if (e.target.closest('[data-act]')) return; const el = e.target.closest('[data-tip]'); if (el) tipShow(el.dataset.tip); });
/* Набранный текст не теряется при перерисовке экрана */
document.addEventListener('input', e => { const el = e.target; if (!el || el.tagName !== 'TEXTAREA' || !cur.kid) return; try { const D = dayRec(cur.kid, cur.ds);
  if (el.id === 'rtxt' && D.les.read) D.les.read.rtDraft = el.value; else if (el.id === 'prec' && D.poem) D.poem.rec = el.value; else if (el.id === 'pcomp' && D.poem) D.poem.comp = el.value; else if (el.id === 'fbtext' && cur.subj && D.les[cur.subj]) { const L = D.les[cur.subj]; L.fb = L.fb || {}; L.fb.text = el.value; } else return;
  clearTimeout(window.TXT_T); window.TXT_T = setTimeout(save, 800); } catch (x) {} });
function busyTyping(){ const a = document.activeElement; if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'button'))) return true; return [].some.call(document.querySelectorAll('textarea'), t => t.value.trim()); }
function softRender(){ if (busyTyping() || (typeof RT !== 'undefined' && RT && RT.active)) return; render(); }
/* Голосовой ввод в любое поле текста: кнопка 🎤 под полем; без распознавания — подсказка про микрофон на клавиатуре */
let MIC = null;
const MIC_SAFARI = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|OPR/.test(navigator.userAgent);
const MIC_MAC = /Macintosh/.test(navigator.userAgent) && !('ontouchend' in document);
const micLbl = on => on ? icon('stop') + ' Готово' : icon('mic') + ' Сказать голосом';
const MIC_HINT = 'Говори — текст появится сам. Потом можно поправить.';
function micNote(id, txt, bad){ const b = document.querySelector(`[data-mic="${id}"]`), h = b && b.parentNode.querySelector('.hint'); if (h) { h.textContent = txt; h.classList.toggle('micerr', !!bad); } }
const MIC_SYS = MIC_MAC ? 'Можно иначе: нажми на поле и дважды нажми клавишу Fn (или 🎤 на клавиатуре) — включится диктовка Mac.' : 'Можно иначе: нажми на поле и на микрофон на клавиатуре.';
function micStop(){ if (!MIC) return; const id = MIC.id; MIC.on = false; clearTimeout(MIC.tm); try { MIC.rec.stop(); } catch (e) {} const b = document.querySelector(`[data-mic="${id}"]`); if (b) { b.innerHTML = micLbl(false); b.classList.remove('live'); } MIC = null; }
function micFail(id, txt){ micStop(); micNote(id, txt + ' ' + MIC_SYS, true); const t = document.getElementById(id); if (t) t.focus(); }
function micStart(id, btn){ if (MIC) { const same = MIC.id === id; micStop(); if (same) { micNote(id, MIC_HINT); return; } } const el = document.getElementById(id); if (!el || !SR) return;
  const M = MIC = { id, on: true, base: el.value.trim(), cur: '', got: false, empty: 0 }; let rec;
  try { rec = new SR(); } catch (e) { micFail(id, 'Этот браузер не умеет распознавать речь.'); return; }
  M.rec = rec; rec.lang = 'ru-RU'; rec.interimResults = true; rec.maxAlternatives = 1;
  /* Safari: непрерывный режим часто молчит — слушаем фразами и сразу перезапускаем */
  rec.continuous = !MIC_SAFARI;
  rec.onstart = () => { if (MIC === M) micNote(id, 'Слушаю… говори.'); };
  rec.onresult = e => { if (MIC !== M) return; let s = ''; for (let i = 0; i < e.results.length; i++) s += ' ' + e.results[i][0].transcript; M.cur = s.trim(); if (M.cur) { M.got = true; M.empty = 0; }
    const t = document.getElementById(id); if (t) { t.value = (M.base + ' ' + M.cur).trim(); t.dispatchEvent(new Event('input', { bubbles: true })); } micNote(id, 'Слушаю… Нажми «Готово», когда закончишь.'); };
  rec.onerror = e => { if (MIC !== M) return; const er = e.error;
    if (er === 'not-allowed' || er === 'service-not-allowed') micFail(id, MIC_SAFARI && MIC_MAC ? 'Safari не даёт распознавать речь: включи «Диктовку» (Системные настройки → Клавиатура → Диктовка) и разреши микрофон для сайта.' : 'Нет доступа к распознаванию речи: разреши микрофон в настройках.');
    else if (er === 'audio-capture') micFail(id, 'Микрофон не найден или занят другой программой.');
    else if (er === 'network') micFail(id, 'Нет связи с сервисом распознавания речи.');
    else if (er === 'language-not-supported') micFail(id, 'Распознавание русской речи здесь недоступно.'); };
  rec.onend = () => { if (MIC !== M) return; M.base = (M.base + ' ' + M.cur).trim(); M.cur = ''; if (!M.on) return;
    if (!M.got && ++M.empty >= 4) { micFail(id, 'Не слышу речи — распознавание не отвечает.'); return; }
    setTimeout(() => { if (MIC === M && M.on) { try { rec.start(); } catch (e) {} } }, 150); };
  M.tm = setTimeout(() => { if (MIC === M && !M.got) micNote(id, 'Пока ничего не слышу. Говори ближе к микрофону. ' + MIC_SYS, true); }, 7000);
  try { rec.start(); } catch (e) { micFail(id, 'Не получилось включить распознавание.'); return; } btn.innerHTML = micLbl(true); btn.classList.add('live'); }
document.addEventListener('click', e => { const b = e.target.closest('[data-mic]'); if (b) { e.preventDefault(); micStart(b.dataset.mic, b); } });
function micDecorate(root){ (root || document).querySelectorAll('textarea[id]:not([data-micd])').forEach(t => { t.setAttribute('data-micd', '1'); if (t.id === 'rtxt' || t.id === 'prec') return;
  const d = document.createElement('div'); d.className = 'micbar';
  d.innerHTML = SR ? `<button type="button" class="btn ghost small mic2" data-mic="${t.id}">${micLbl(false)}</button><span class="hint">${MIC_HINT}</span>` : '<span class="hint">🎤 Можно не печатать: нажми на поле, потом на микрофон на клавиатуре рядом с пробелом, и говори.</span>';
  t.insertAdjacentElement('afterend', d); }); }
try { new MutationObserver(() => micDecorate()).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
/* Озвучка заданий — только после «Не понимаю»: сначала ребёнок читает сам. Совсем маленьким (6 лет и младше, семейная версия) — сразу. */
function voiceFree(kid){ try { return !!(FAM && KIDS[kid] && KIDS[kid].age && KIDS[kid].age <= 6); } catch (e) { return false; } }
function sayGate(key, btn){ cur.heard = cur.heard || {}; if (voiceFree(cur.kid) || cur.heard[key]) return `<span data-hk="${U.esc(key)}">${btn}</span>`; return `<button class="link dunno2" data-heard="${U.esc(key)}">🤔 Не понимаю</button>`; }
document.addEventListener('click', e => { const b = e.target.closest('[data-heard]'); if (!b) return; e.preventDefault(); const key = b.dataset.heard; cur.heard = cur.heard || {}; cur.heard[key] = 1;
  try { if (cur.kid) ev(cur.kid, 'не понимаю', { text: 'попросил(а) прочитать вслух' }); } catch (x) {} render();
  setTimeout(() => { const t = document.querySelector(`[data-hk="${key.replace(/"/g, '')}"] button`); if (t) t.click(); }, 60); });
