/* ===== Входной тест уровня по предметам (29.11.2026, Юрий) =====
   Дети-экспаты: возраст не совпадает с уровнем (13 лет, а русский — на уровне 1 класса; математика — наоборот впереди).
   Короткий адаптивный тест (двоичный поиск по ступеням, на ступени 2 верных из 3) ставит уровень ОТДЕЛЬНО по каждому предмету:
   чтение → русский → математика → иностранные языки. Программа предмета берётся по уровню, а оформление, тексты-подача
   и интерфейс остаются по возрасту. Ребёнок свой уровень «1 класс» не видит — только родитель.
   Словоход: тест сам запускается при первом входе ребёнка (и у уже занимающихся — один раз). Уроки и Словоход: родитель
   запускает заново в «Учёба» → «Входной тест». Результат: S.kids[k].lvt = { math, rus: 0–7 (0 — подготовка, 1–7 — класс),
   read: 0–3 (как анкета), wpm, lg: { pt, en: 0–3 }, at }. */
var LVT_G = ['подготовка к школе', '1 класс', '2 класс', '3 класс', '4 класс', '5 класс', '6 класс', '7 класс'];
var LVT_RD = ['пока не читает или читает по слогам', 'читает медленно, с трудом', 'читает уверенно', 'читает много и быстро'];
var LVT_LG = ['с нуля', 'немного знает', 'общается в школе', 'говорит свободно'];
var LVT_SUBJ = { read: 'Чтение', rus: 'Русский язык', math: 'Математика', pt: 'Португальский', en: 'Английский' };
function lvR(a, b){ return a + Math.floor(Math.random() * (b - a + 1)); }
function lvPick(a){ return a[Math.floor(Math.random() * a.length)]; }
function lvMix(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function lvN(x){ return String(x).replace('-', '−').replace('.', ','); }
/* Числовой ответ и три правдоподобных неверных */
function lvNum(q, a, extra){ var c = (extra || []).concat([a + 1, a - 1, a + 10, a - 10, a + 2, a - 2, a + 100]), w = [];
  c.forEach(function(x){ x = Math.round(x * 1000) / 1000; if (x !== a && x >= 0 && w.indexOf(x) < 0 && w.length < 3) w.push(x); });
  return { q: q, a: lvN(a), w: w.map(lvN) }; }
function lvDec(x){ return Math.round(x * 100) / 100; }
var LVT_THINGS = [['🍎', 'яблок'], ['🐟', 'рыбок'], ['⭐', 'звёздочек'], ['⚽', 'мячей']];

/* Математика по ступеням: 0 — подготовка (счёт до 10) … 7 — 7 класс (уравнения, формулы) */
var LVT_MATH = [
  [function(){ var n = lvR(4, 9), t = lvPick(LVT_THINGS), o = lvNum('Сколько ' + t[1] + '?', n, [n + 1, n - 1, n + 2]); o.pic = new Array(n + 1).join(t[0] + ' '); return o; },
   function(){ var a = lvMix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4), m = Math.max.apply(null, a); return { q: 'Какое число самое большое?', a: String(m), w: a.filter(function(x){ return x !== m; }).map(String) }; },
   function(){ var a = lvR(2, 5), b = lvR(1, 4); return lvNum('Сколько будет ' + a + ' + ' + b + '?', a + b); }],
  [function(){ var a = lvR(6, 9), b = lvR(11 - a, 9); return lvNum('Сколько будет ' + a + ' + ' + b + '?', a + b); },
   function(){ var c = lvR(11, 17), d = lvR(c - 9, 9); return lvNum('Сколько будет ' + c + ' − ' + d + '?', c - d); },
   function(){ var a = lvR(11, 15), b = lvR(3, 6); return lvNum('У Пети было ' + a + ' конфет. ' + b + ' из них он отдал другу. Сколько конфет осталось у Пети?', a - b); }],
  [function(){ var a = lvR(2, 6) * 10 + lvR(5, 9), b = lvR(1, 2) * 10 + lvR(5, 9); return lvNum('Сколько будет ' + a + ' + ' + b + '?', a + b, [a + b - 10]); },
   function(){ var a = lvR(5, 9) * 10 + lvR(0, 4), b = lvR(1, 3) * 10 + lvR(5, 9); return lvNum('Сколько будет ' + a + ' − ' + b + '?', a - b, [a - b + 10]); },
   function(){ var g = lvR(11, 16), b = lvR(10, 15); return lvNum('В классе ' + g + ' девочек и ' + b + ' мальчиков. Сколько всего детей в классе?', g + b); }],
  [function(){ var a = lvR(6, 9), b = lvR(6, 9); return lvNum('Сколько будет ' + a + ' × ' + b + '?', a * b, [a * b + a, a * b - b]); },
   function(){ var a = lvR(6, 9), b = lvR(6, 9); return lvNum('Сколько будет ' + (a * b) + ' : ' + a + '?', b, [b + 1, b - 1, a]); },
   function(){ var a = lvR(2, 4) * 100 + lvR(5, 7) * 10 + lvR(5, 9), b = lvR(1, 3) * 100 + lvR(5, 8) * 10 + lvR(3, 9); return lvNum('Сколько будет ' + a + ' + ' + b + '?', a + b, [a + b - 100, a + b - 10]); }],
  [function(){ var a = lvR(2, 4) * 100 + lvR(1, 8) * 10 + lvR(2, 9), b = lvR(3, 7); return lvNum('Сколько будет ' + a + ' × ' + b + '?', a * b, [a * b - 10, a * b + 100]); },
   function(){ var b = lvR(3, 7), c = lvR(102, 189); return lvNum('Сколько будет ' + (b * c) + ' : ' + b + '?', c, [c + 10, c - 10, c + 1]); },
   function(){ var a = lvR(4, 8) * 1000 + lvR(1, 3) * 100 + lvR(0, 4) * 10, b = lvR(1, 3) * 1000 + lvR(5, 9) * 100 + lvR(5, 9) * 10; return lvNum('Сколько будет ' + U_sp(a) + ' − ' + U_sp(b) + '?', a - b, [a - b + 1000, a - b + 100]); }],
  [function(){ var a = lvR(11, 39) / 10, b = lvR(105, 199) / 100, s = lvDec(a + b); return { q: 'Сколько будет ' + lvN(a) + ' + ' + lvN(b) + '?', a: lvN(s), w: [lvN(lvDec(s + 1)), lvN(lvDec(a + b / 10)), lvN(lvDec(s - 0.1))] }; },
   function(){ var n = lvPick([7, 8, 9, 11]), a = lvR(1, 3), b = lvR(1, 3); return { q: 'Сколько будет ' + a + '/' + n + ' + ' + b + '/' + n + '?', a: (a + b) + '/' + n, w: [(a + b) + '/' + (2 * n), (a + b + 1) + '/' + n, (a * b) + '/' + n] }; },
   function(){ var a = lvPick([1.5, 2.5, 0.25, 1.25, 0.75]), b = 4; return lvNum('Сколько будет ' + lvN(a) + ' × ' + b + '?', a * b, [a * b / 10, a * b + 1, a * b * 10]); }],
  [function(){ var a = lvR(5, 9), b = lvR(a + 2, 15); return { q: 'Сколько будет −' + a + ' + ' + b + '?', a: String(b - a), w: [lvN(-(a + b)), lvN(a - b), String(a + b)] }; },
   function(){ var a = lvR(2, 7), b = lvR(3, 8); return { q: 'Сколько будет (−' + a + ') · (−' + b + ')?', a: String(a * b), w: [lvN(-a * b), String(a + b), lvN(-(a + b))] }; },
   function(){ return lvPick([{ q: 'Сколько будет 1/2 + 1/3?', a: '5/6', w: ['2/5', '2/6', '1/6'] }, { q: 'Сколько будет 1/4 + 1/6?', a: '5/12', w: ['2/10', '1/5', '2/24'] }, { q: 'Сколько будет 2/3 − 1/4?', a: '5/12', w: ['1/1', '1/12', '3/7'] }]); }],
  [function(){ var x = lvR(3, 9), b = lvR(2, 9), c = 2 * x + b; return lvNum('Реши уравнение: 2x + ' + b + ' = ' + c + '. Чему равен x?', x, [c - b, x + 1, (c + b) / 2]); },
   function(){ var b = lvR(2, 8), c = lvR(2, 9), x = b + c; return lvNum('Реши уравнение: 3x − ' + b + ' = 2x + ' + c + '. Чему равен x?', x, [Math.abs(c - b) || x + 2, x + 1, x - 1]); },
   function(){ var a = lvPick([3, 4, 5]); return { q: 'Раскрой скобки: (x + ' + a + ')²', a: 'x² + ' + 2 * a + 'x + ' + a * a, w: ['x² + ' + a * a, 'x² + ' + a + 'x + ' + a * a, 'x² + ' + 2 * a + 'x + ' + 2 * a] }; },
   function(){ return { q: 'Сколько будет 2³ · 2²?', a: '32', w: ['64', '10', '12'] }; }]
];
function U_sp(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

/* Русский язык: понимание слов + грамматика по классам. [вопрос, ответ, неверные…] */
var LVT_RUS = [
  [['Какое слово лишнее?', 'стол', 'кот', 'собака', 'лиса'], ['Какое слово начинается со звука [м]?', 'мама', 'папа', 'дом', 'кот'], ['Сколько слогов в слове «машина»?', '3', '2', '4', '1'], ['Какое слово лишнее?', 'мяч', 'яблоко', 'груша', 'слива']],
  [['Как правильно написать?', 'жираф', 'жыраф', 'жирав', 'жераф'], ['Как правильно написать?', 'чашка', 'чяшка', 'чашька', 'чяшька'], ['Как правильно написать?', 'щука', 'щюка', 'шука', 'щукя'], ['Как правильно написать предложение?', 'Мы живём в Лиссабоне.', 'мы живём в лиссабоне.', 'Мы живём в лиссабоне.', 'мы живём в Лиссабоне.'], ['Сколько гласных букв в слове «лиса»?', '2', '1', '3', '4']],
  [['Какое слово написано правильно?', 'дуб', 'дуп', 'дубь', 'дупь'], ['Подбери слово с противоположным значением к слову «весёлый».', 'грустный', 'смешной', 'быстрый', 'добрый'], ['Какое слово отвечает на вопрос «что делает?»', 'бежит', 'бег', 'быстрый', 'дорога'], ['Какое слово написано правильно?', 'берёза', 'бирёза', 'берёса', 'бярёза'], ['Где правильно разделено для переноса слово «пальто»?', 'паль-то', 'па-льто', 'пальт-о', 'п-альто']],
  [['Какое слово — имя прилагательное?', 'зелёный', 'лес', 'растёт', 'тихо'], ['Какого рода слово «тень»?', 'женского', 'мужского', 'среднего', 'у него нет рода'], ['Какое слово с приставкой?', 'переход', 'ходок', 'ходить', 'ход'], ['Что значит слово «ветхий»?', 'очень старый, разваливается', 'новый и прочный', 'большой и тяжёлый', 'весёлый'], ['Найди корень в слове «подснежник».', 'снеж', 'под', 'ник', 'подснеж']],
  [['Какое окончание пропущено: «Мы гуляли в тёмн… лесу»?', 'ом', 'ам', 'ым', 'ем'], ['Как правильно: «Он пиш…т письмо»?', 'пишет', 'пишит', 'пишот', 'пишат'], ['Как правильно: «Мне нужно учит…ся»?', 'учиться', 'учится', 'учитса', 'учитьса'], ['Что значит «неприступная крепость»?', 'её очень трудно захватить', 'она стоит у дороги', 'она старая и пустая', 'в неё никто не ходит'], ['Как правильно: «Птица сидит на берёз…»?', 'берёзе', 'берёзи', 'берёзу', 'берёзы']],
  [['Как правильно?', 'чёрный', 'чорный', 'чёрнный', 'черный с о'], ['Как правильно?', 'ненавидеть', 'не навидеть', 'ни навидеть', 'ненавидить'], ['Найди подлежащее: «Утром в саду запели птицы».', 'птицы', 'утром', 'в саду', 'запели'], ['Что значит «бежать опрометью»?', 'очень быстро, не оглядываясь', 'медленно и осторожно', 'по кругу', 'на цыпочках'], ['Сколько грамматических основ в предложении «Солнце село, и стало темно»?', '2', '1', '3', '4']],
  [['Как правильно?', 'деревянный', 'деревяный', 'дереванный', 'деревяннный'], ['Как правильно?', 'приехать', 'преехать', 'проехать в гости к бабушке нельзя', 'пиехать'], ['Как правильно?', 'прекрасный', 'прикрасный', 'прекрастный', 'прекрассный'], ['Как правильно образовать сравнительную степень от слова «хороший»?', 'лучше', 'хорошее', 'более хорошее', 'хорошейше'], ['Как правильно?', 'пол-апельсина', 'пол апельсина', 'полапельсина', 'пол_апельсина']],
  [['Найди деепричастие.', 'читая', 'читающий', 'читать', 'чтение'], ['Найди причастие.', 'бегущий', 'бегом', 'бег', 'бегая'], ['Как правильно?', 'прочитанная книга', 'прочитаная книга', 'прочитанная кника', 'прачитанная книга'], ['Как правильно: «Мы пошли гулять (не)смотря на дождь»?', 'несмотря', 'не смотря', 'нисмотря', 'не-смотря'], ['Как правильно?', 'по-моему', 'по моему', 'помоему', 'по-моиму']]
];
/* правки после самопроверки: убраны варианты-«шутки», которые подсказывают ответ */
LVT_RUS[5][0] = ['Как правильно?', 'чёрный', 'чорный', 'чёрнный', 'чьорный'];
LVT_RUS[6][1] = ['Как правильно?', 'приехать', 'преехать', 'пириехать', 'приехоть'];

/* Чтение: 1 — слово → картинка, 2 — предложение, 3 — короткий текст (темп ≥ 40 сл/мин), 4 — длинный текст с подвохом (≥ 90 сл/мин) */
var LVT_WORDS = [['собака', '🐶'], ['лиса', '🦊'], ['ёж', '🦔'], ['рыба', '🐟'], ['сова', '🦉'], ['дом', '🏠'], ['мяч', '⚽'], ['луна', '🌙'], ['ключ', '🔑'], ['панда', '🐼'], ['заяц', '🐰'], ['яблоко', '🍎'], ['медведь', '🐻'], ['волк', '🐺'], ['черепаха', '🐢'], ['лягушка', '🐸'], ['дельфин', '🐬'], ['подарок', '🎁'], ['дерево', '🌳']];
var LVT_SENT = [
  ['Маша положила в корзину яблоко и пошла к бабушке.', 'Что Маша положила в корзину?', 'яблоко', 'грушу', 'хлеб', 'мяч'],
  ['Утром выпал снег, и дети взяли санки.', 'Что взяли дети?', 'санки', 'мяч', 'лыжи', 'зонт'],
  ['Кот спрятался под диван, потому что испугался грома.', 'Почему кот спрятался?', 'испугался грома', 'хотел есть', 'замёрз', 'играл'],
  ['Папа починил велосипед, и Петя поехал в парк.', 'Куда поехал Петя?', 'в парк', 'в школу', 'в магазин', 'на речку'],
  ['Вечером бабушка испекла пирог с вишней.', 'Какой пирог испекла бабушка?', 'с вишней', 'с яблоками', 'с капустой', 'с мясом']
];
var LVT_TEXT = [
  { min: 40, text: 'Летом Оля жила у дедушки в деревне. Каждое утро она ходила к речке и кормила уток хлебом. Однажды утки не приплыли. Оля долго ждала, а потом увидела, что к берегу подходит большая собака соседа. Утки боялись её и спрятались в камышах.',
    qs: [['Почему утки не приплыли?', 'боялись собаки', 'не хотели хлеба', 'улетели на юг', 'уснули'], ['Где Оля жила летом?', 'у дедушки в деревне', 'у бабушки в городе', 'на море', 'в лагере']] },
  { min: 90, text: 'Маяк стоял на скале у самого моря. Смотритель Андрей зажигал огонь каждый вечер, даже когда погода была ясной и тихой. Соседи из посёлка удивлялись: зачем тратить керосин, если корабли и так видят берег? Андрей только улыбался. Однажды осенью с моря пришёл густой туман. Рыбаки возвращались домой и не видели даже собственных рук. Тогда они заметили слабый жёлтый свет высоко над водой и повернули лодки к нему. Все вернулись целыми. На следующее утро соседи принесли смотрителю целую корзину рыбы и больше никогда не спрашивали, зачем он зажигает огонь в хорошую погоду.',
    qs: [['Почему рыбаки вернулись целыми?', 'увидели свет маяка', 'туман быстро рассеялся', 'их встретили соседи', 'им помог ветер'], ['Почему соседи перестали удивляться смотрителю?', 'поняли, что маяк нужен в любую погоду', 'смотритель подарил им рыбу', 'смотритель уехал из посёлка', 'маяк сломался']] }
];

/* Иностранные языки: 1 — слова, 2 — простые фразы, 3 — грамматика свободного владения */
var LVT_LANG = {
  pt: [
    [['🐶 — это по-португальски…', 'cão', 'gato', 'peixe', 'coelho'], ['🍎 — это по-португальски…', 'maçã', 'pera', 'pão', 'água'], ['🏠 — это по-португальски…', 'casa', 'carro', 'escola', 'mesa'], ['Что значит «obrigado»?', 'спасибо', 'пожалуйста', 'привет', 'пока'], ['Что значит «vermelho»?', 'красный', 'синий', 'зелёный', 'жёлтый']],
    [['Eu ___ português.', 'falo', 'fala', 'falamos', 'falar'], ['Ela ___ dez anos.', 'tem', 'é', 'está', 'faz'], ['Что значит «Estou com fome»?', 'Я хочу есть', 'Я устал', 'Мне холодно', 'Я спешу'], ['Onde ___ a tua mochila?', 'está', 'é', 'tem', 'são'], ['Ontem nós ___ ao parque.', 'fomos', 'vamos', 'iremos', 'ir']],
    [['Se eu ___ dinheiro, comprava uma bicicleta.', 'tivesse', 'tenho', 'terei', 'tive'], ['Espero que tu ___ bem.', 'estejas', 'estás', 'estar', 'estiveste'], ['Quando ___ a casa, telefona-me.', 'chegares', 'chegas', 'chegaste', 'chegavas'], ['Qual é o sinónimo de «contente»?', 'feliz', 'triste', 'zangado', 'cansado'], ['O livro ___ pelo meu avô.', 'foi escrito', 'escreveu', 'foi escrever', 'escrevia']]
  ],
  en: [
    [['🐶 — это по-английски…', 'dog', 'cat', 'fish', 'bird'], ['🍎 — это по-английски…', 'apple', 'pear', 'bread', 'water'], ['🏠 — это по-английски…', 'house', 'car', 'school', 'table'], ['Что значит «thank you»?', 'спасибо', 'пожалуйста', 'привет', 'пока'], ['Что значит «red»?', 'красный', 'синий', 'зелёный', 'жёлтый']],
    [['She ___ ten years old.', 'is', 'are', 'am', 'be'], ['I ___ football every day.', 'play', 'plays', 'playing', 'am play'], ['Yesterday we ___ to the park.', 'went', 'go', 'goes', 'going'], ['Что значит «I am hungry»?', 'Я хочу есть', 'Я устал', 'Мне холодно', 'Я спешу'], ['There ___ two cats in the garden.', 'are', 'is', 'am', 'be']],
    [['If I ___ rich, I would travel the world.', 'were', 'am', 'will be', 'be'], ['She has lived here ___ 2020.', 'since', 'for', 'from', 'at'], ['I wish I ___ more free time.', 'had', 'have', 'will have', 'having'], ['When we arrived, the film ___ already ___.', 'had … started', 'has … started', 'did … start', 'is … starting'], ['He suggested ___ a taxi.', 'taking', 'to take', 'take', 'took']]
  ]
};

/* ---------- Ход теста ---------- */
var LV = null;
function lvLangsOf(kid){ if (!FAM) return ['pt', 'en']; var c = famKid(kid); return c ? famLangs(c).filter(function(l){ return LVT_LANG[l]; }) : []; }
function lvStart(kid, back){
  var age = +(KIDS[kid].age || (kid === 'anya' ? 11 : 8)), e = Math.max(0, Math.min(7, age - 6));
  LV = { kid: kid, back: back || 'home', age: age, subs: ['read', 'rus', 'math'].concat(lvLangsOf(kid)), si: -1, res: { lg: {} }, intro: true };
  LV.start = { read: age >= 9 ? 2 : 1, rus: Math.max(0, e - 2), math: Math.max(0, e - 1) };
  lvNextSubj(); cur.kid = kid; go('lvtest');
}
function lvMax(s){ return s === 'math' ? 7 : s === 'rus' ? 7 : s === 'read' ? 4 : 3; }
function lvMin(s){ return s === 'math' || s === 'rus' ? 0 : 1; }
function lvNextSubj(){
  LV.si++; var s = LV.subs[LV.si];
  /* не читает — русский и языки письменно не проверить: русский с грамоты, язык оставляем по анкете родителя */
  while (s && LV.res.read === 0 && s !== 'math') { if (s === 'rus') LV.res.rus = 0; LV.si++; s = LV.subs[LV.si]; }
  if (!s) { LV.done = true; return lvFinish(); }
  var lo = lvMin(s) - 1, hi = lvMax(s) + 1, st = LV.start[s] != null ? LV.start[s] : lvMin(s);
  LV.st = { s: s, lo: lo, hi: hi, m: Math.max(lvMin(s), Math.min(lvMax(s), st)), ok: 0, bad: 0, used: {} }; LV.intro = true; lvItem();
}
function lvItem(){ var st = LV.st, s = st.s, m = st.m, it;
  if (s === 'math') { var gs = LVT_MATH[m].filter(function(f, i){ return !st.used[m + ':' + i]; }); if (!gs.length) gs = LVT_MATH[m]; var gi = LVT_MATH[m].indexOf(lvPick(gs)); st.used[m + ':' + gi] = 1; it = LVT_MATH[m][gi](); it.say = 1; }
  else if (s === 'rus') { var r = lvFresh(LVT_RUS[m], st, m); it = { q: r[0], a: r[1], w: r.slice(2) }; }
  else if (s === 'read') {
    if (m === 1) { var wd = lvFresh(LVT_WORDS, st, m), ot = lvMix(LVT_WORDS.filter(function(x){ return x !== wd; })).slice(0, 3); it = { q: 'Прочитай слово и найди картинку', big: wd[0], a: wd[1], w: ot.map(function(x){ return x[1]; }), pico: 1 }; }
    else if (m === 2) { var se = lvFresh(LVT_SENT, st, m); it = { q: se[1], lead: se[0], a: se[2], w: se.slice(3) }; }
    else { var T = LVT_TEXT[m - 3]; it = { text: T.text, min: T.min, qs: T.qs, qi: 0, whole: 1 }; }
  } else { var lq = lvFresh(LVT_LANG[s][m - 1], st, m); it = { q: lq[0], a: lq[1], w: lq.slice(2) }; }
  if (it.w) it.opts = lvMix([it.a].concat(it.w));
  LV.it = it; if (it.text) it.t0 = 0;
}
function lvFresh(list, st, m){ var free = list.filter(function(x, i){ return !st.used[m + ':' + i]; }); if (!free.length) free = list; var x = lvPick(free); st.used[m + ':' + list.indexOf(x)] = 1; return x; }
/* Ответ: на ступени нужно 2 верных (из не более 3); текст решает сразу */
function lvAnswer(v){ var it = LV.it, st = LV.st, pass = null;
  if (it.whole) { var q = it.qs[it.qi]; it.okAll = (it.okAll !== false) && v === q[1]; it.qi++; if (it.qi < it.qs.length) { it.opts = null; return render(); }
    pass = it.okAll && it.wpm >= it.min; if (it.okAll && st.m === 3) LV.res.wpm = it.wpm; if (it.okAll && st.m === 4) LV.res.wpm = it.wpm; }
  else { if (v === it.a) st.ok++; else st.bad++; if (st.ok >= 2) pass = true; else if (st.bad >= 2) pass = false; }
  if (pass === null) { lvItem(); return render(); }
  if (pass) st.lo = st.m; else st.hi = st.m; st.ok = st.bad = 0;
  if (st.hi - st.lo <= 1) { lvSubjDone(); return render(); }
  st.m = pass ? Math.min(st.hi - 1, st.m + Math.max(1, Math.floor((st.hi - st.m) / 2))) : Math.max(st.lo + 1, st.m - Math.max(1, Math.floor((st.m - st.lo) / 2)));
  lvItem(); render(); }
function lvSubjDone(){ var st = LV.st, s = st.s, L = st.lo;
  if (s === 'math' || s === 'rus') LV.res[s] = Math.max(0, L);
  else if (s === 'read') LV.res.read = Math.max(0, Math.min(3, L - 1)); /* слова — 0, предложения — 1, текст — 2, длинный текст быстро — 3 */
  else LV.res.lg[s] = Math.max(0, L);
  lvNextSubj(); }
function lvFinish(){ var k = LV.kid, K = S.kids[k], r = LV.res; r.at = U.today(); if (!Object.keys(r.lg).length) delete r.lg;
  K.lvt = r; K.lvAsk = 0;
  ev(k, 'тест уровня', { text: lvSummary(k, r).join('; ') });
  if (FAM) famInit(); else lvApplyAll(); save(); }
function lvSummary(k, r){ var out = [];
  if (r.read != null) out.push('Чтение: ' + LVT_RD[r.read] + (r.wpm ? ' (' + r.wpm + ' сл/мин про себя)' : ''));
  if (r.rus != null) out.push('Русский язык: уровень «' + LVT_G[r.rus] + '»');
  if (r.math != null) out.push('Математика: уровень «' + LVT_G[r.math] + '»');
  Object.keys(r.lg || {}).forEach(function(l){ out.push(LVT_SUBJ[l] + ': ' + LVT_LG[r.lg[l]]); });
  return out; }

/* ---------- Программа по уровню ---------- */
/* Уровень → курс предмета: 0 — 6 лет (подготовка), 2 — курс Ярика (2 кл), 5 — курс Ани (5 кл), прочие — курсы возрастов */
function lvCourse(g, sj){ var a = g + 6, src = a === 8 ? CUR_Y : a === 11 ? CUR_A : (typeof AGE_CUR !== 'undefined' ? AGE_CUR[a] : null);
  return src && src[sj] && src[sj].units ? src[sj] : null; }
function lvU0(c){ return c && c.units && c.units[0] ? c.units[0].id : ''; }
/* Подставить курсы по тесту в cur; если курс предмета сменился — начать его с первой темы */
function lvOverride(K, cur0){ var L = K && K.lvt, c = cur0; if (!L) return c; K.lvU = K.lvU || {};
  ['math', 'rus'].forEach(function(sj){ if (L[sj] == null) return; var co = lvCourse(+L[sj], sj); if (!co) return;
    var id = lvU0(co); if (K.lvU[sj] !== id && lvU0(c[sj]) !== id) { delete K.pos[sj]; delete K.pos[sj + '_alt']; }
    K.lvU[sj] = id; c = Object.assign({}, c); c[sj] = co; });
  return c; }
/* Уроки (Ярик и Аня): курсы математики и русского по тесту; чтение и языки — только в отчёт родителю */
function lvApplyAll(){ if (FAM) return; [['yarik', CUR_Y], ['anya', CUR_A]].forEach(function(p){ var K = S.kids && S.kids[p[0]]; if (!K) return;
  KIDS_TPL[p[0]].cur = lvOverride(K, p[1]); KIDS_TPL[p[0]].lvSig = JSON.stringify(K.lvt || null); }); }
/* Тест мог прийти со снимком с другого устройства — пересобрать курсы */
function lvSync(kid){ var K = S.kids[kid], d = KIDS[kid]; if (!K || !d) return; var s = JSON.stringify(K.lvt || null); if (d.lvSig === s) return;
  if (FAM) { famInit(); if (KIDS[kid]) KIDS[kid].lvSig = s; } else lvApplyAll(); }
function lvNeed(kid){ var K = S.kids[kid]; return !TEST && K && !K.lvt && (FAM || K.lvAsk); }

/* ---------- Экраны ---------- */
function vLvTest(){
  if (!LV || LV.kid !== cur.kid) return vHome();
  var nm = U.esc(KIDS[LV.kid].name), it = LV.it;
  if (LV.done) return '<main class="wrap lvt"><article class="card lvt-c center"><h1>Готово!</h1><p>Спасибо, ' + nm + '. Теперь задания подобраны так, чтобы было интересно и по силам.</p>' +
    '<button class="btn big" data-act="lvend">К урокам</button></article></main>';
  var s = LV.st.s, nS = LV.subs.length, head = '<div class="counter">Проверим, что ты уже знаешь · ' + U.esc(LVT_SUBJ[s]) + ' · часть ' + (LV.si + 1) + ' из ' + nS + '</div>';
  if (LV.intro) return '<main class="wrap lvt">' + head + '<article class="card lvt-c center"><h1>' + U.esc(LVT_SUBJ[s]) + '</h1><p>' + (LV.si === 0 ? 'Это не контрольная и не оценка. Отвечай честно, а если не знаешь — нажми «Не знаю». Так приложение поймёт, с чего тебе начинать.' : 'Следующая часть.') +
    (s === 'read' ? ' Читай про себя, не спеши.' : '') + '</p><button class="btn big" data-act="lvgo2">Начать</button></article></main>';
  if (it.text && !it.wpm) return '<main class="wrap lvt">' + head + '<article class="card lvt-c"><p class="hint">Прочитай рассказ. Когда дочитаешь — нажми кнопку внизу. Потом будут вопросы, а текст спрячется.</p><div class="text lvt-text">' + U.esc(it.text) + '</div>' +
    '<button class="btn big" data-act="lvread">Я прочитал' + (GIRL(LV.kid) ? 'а' : '') + '</button></article></main>';
  var q = it.text ? it.qs[it.qi] : null, qq = q ? q[0] : it.q, opts = q ? (it.opts || (it.opts = lvMix(q.slice(1)))) : it.opts;
  return '<main class="wrap lvt">' + head + '<article class="card task lvt-c">' + (it.lead ? '<div class="lvt-lead">' + U.esc(it.lead) + '</div>' : '') +
    '<div class="q">' + U.esc(qq) + (it.say ? ' <button class="btn ghost small" data-act="lvsay" aria-label="Послушать">🔊</button>' : '') + '</div>' +
    (it.big ? '<div class="lvt-big">' + U.esc(it.big) + '</div>' : '') + (it.pic ? '<div class="lvt-pic">' + it.pic + '</div>' : '') +
    '<div class="opts' + (it.pico ? ' lvt-pico' : '') + '">' + opts.map(function(o){ return '<button class="opt" data-act="lvans" data-v="' + U.esc(o) + '">' + U.esc(o) + '</button>'; }).join('') + '</div>' +
    '<p class="center"><button class="btn ghost" data-act="lvans" data-v="">Не знаю</button></p></article></main>';
}
function lvAct(act, b){
  if (!/^lv/.test(act) || !LV) return act === 'lvstart' ? (lvStart(b.dataset.k, 'parent'), true) : false;
  switch (act) {
    case 'lvgo2': LV.intro = false; render(); return true;
    case 'lvread': { var it = LV.it, sec = Math.max(1, (Date.now() - it.t0) / 1000), n = it.text.split(/\s+/).length; it.wpm = Math.round(n / sec * 60); render(); return true; }
    case 'lvans': lvAnswer(b.dataset.v || ''); return true;
    case 'lvsay': try { say(LV.it.q); } catch (e) {} return true;
    case 'lvend': { var k = LV.kid; LV = null; cur.kid = k; var K = S.kids[k]; if (!K.prizesSet) { cur.prSel = []; cur.prOwn = []; cur.prBack = 'home'; go('prizes'); } else go('home'); return true; }
    case 'lvstart': lvStart(b.dataset.k, 'parent'); return true;
  }
  return false;
}
/* Время чтения текста — с момента, когда текст появился на экране */
function lvAfter(){ if (LV && LV.it && LV.it.text && !LV.it.wpm && !LV.intro && !LV.it.t0) LV.it.t0 = Date.now(); }
/* Карточка для родителя (раздел «Учёба») */
function lvCard(k){ var K = S.kids[k], r = K && K.lvt, g = GIRL(k);
  return '<div class="card lvt-p"><h2>Входной тест</h2>' + (r ? '<ul class="plain pp-list">' + lvSummary(k, r).map(function(x){ return '<li>' + U.esc(x) + '</li>'; }).join('') + '</ul><p class="hint">Пройден ' + r.at.split('-').reverse().join('.') + '. Программа по математике и русскому подобрана по этому уровню, а не по возрасту' + (FAM ? '; чтение и языки — тоже' : '') + '. Оформление остаётся по возрасту.</p>'
    : '<p class="hint">' + U.esc(KIDS[k].name) + ' ещё не проходил' + (g ? 'а' : '') + ' тест. Он занимает 10–15 минут и ставит уровень отдельно по чтению, русскому, математике и языкам.</p>') +
    '<button class="btn" data-act="lvstart" data-k="' + k + '">' + (r ? 'Пройти тест заново' : 'Пройти тест сейчас') + '</button><p class="hint">Дайте устройство ребёнку: тест начнётся сразу.</p></div>'; }
