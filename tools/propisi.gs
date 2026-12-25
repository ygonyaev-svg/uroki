/* ===== Очередь печати прописей (25.12) — файл «Прописи.gs» скрипта синхронизации =====
   В doGet первой строкой: if (e && e.parameter && e.parameter.action === 'prq') return prqGet_(e.parameter);
   Приложение: op=add&sheet=e1 → { ok, id }; op=st&id= → { ok, st }; op=cancel&id= (только пока лист не забрали).
   Мак (tools/propisi-mac.sh): op=take → строка «id лист» или пусто; op=set&id=&st=done|err.
   st: new → print → done | err; off — Мак не выходил на связь больше 2 минут. Не больше 6 листов в день. */
var PRQ_MAX = 6;
function prqOut_(o){ return ContentService.createTextOutput(typeof o === 'string' ? o : JSON.stringify(o)).setMimeType(typeof o === 'string' ? ContentService.MimeType.TEXT : ContentService.MimeType.JSON); }
function prqGet_(p){
  var P = PropertiesService.getScriptProperties(), C = CacheService.getScriptCache(), now = Date.now(), op = String(p.op || '');
  if (op === 'take') { C.put('prqSeen', String(now), 21600); if (!C.get('prqHas')) return prqOut_(''); } /* частый опрос Мака обходится без блокировки */
  if (op === 'st') { var L0 = JSON.parse(P.getProperty('PRQ') || '[]'), x0 = L0.filter(function(x){ return x.id === p.id; })[0]; return prqOut_(x0 ? { ok: true, st: prqSt_(x0, C, now) } : { ok: false }); }
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var L = JSON.parse(P.getProperty('PRQ') || '[]').filter(function(x){ return now - x.t < 86400000; }), day = Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd'), save = function(){ P.setProperty('PRQ', JSON.stringify(L.slice(-30))); }, x;
    if (op === 'add') {
      if (!/^[er]\d{1,2}$/.test(String(p.sheet || ''))) return prqOut_({ ok: false });
      x = L.filter(function(y){ return y.st === 'new' && y.s === p.sheet && now - y.t < 90000; })[0];
      if (!x) { if (L.filter(function(y){ return y.d === day && y.st !== 'off' && y.st !== 'err'; }).length >= PRQ_MAX) return prqOut_({ ok: false, st: 'limit' });
        x = { id: 'q' + now.toString(36), s: String(p.sheet), t: now, d: day, st: 'new' }; L.push(x); save(); C.put('prqHas', '1', 120); }
      return prqOut_({ ok: true, id: x.id }); }
    if (op === 'take') { x = L.filter(function(y){ return y.st === 'new' && now - y.t < 90000; })[0]; if (!x) { C.remove('prqHas'); return prqOut_(''); } x.st = 'print'; save(); return prqOut_(x.id + ' ' + x.s); }
    x = L.filter(function(y){ return y.id === p.id; })[0]; if (!x) return prqOut_({ ok: false });
    if (op === 'cancel') { if (x.st === 'new') { x.st = 'off'; save(); } return prqOut_({ ok: true, st: x.st }); }
    if (op === 'set' && x.st === 'print' && (p.st === 'done' || p.st === 'err')) { x.st = p.st; save(); return prqOut_({ ok: true, st: x.st }); }
    return prqOut_({ ok: false });
  } finally { lock.releaseLock(); }
}
function prqSt_(x, C, now){ return x.st === 'new' && now - x.t > 15000 && now - (+C.get('prqSeen') || 0) > 120000 ? 'off' : x.st; }
