import { pathPanel, rankPanel } from './academy-views.js';
import { branches } from './branches.js';
import { practices } from './practices.js';
import { articles } from './knowledge.js';
import { insights } from './insights.js';
import { natal, archetypes, aspects, modes, fifthHouse } from './natal.js';
import { dialogues, words } from './trainer-content.js';
import { achievements, branchIds, categories, dayKey, practiceFor, proficiency, summary } from './state.js';

export const routes = [
  ['home', 'Зал Посвящения', 'grid'], ['skills', 'Путь Силы', 'tree'],
  ['lab', 'Испытания', 'flask'], ['journal', 'Летопись Пути', 'book'],
  ['profile', 'Профиль Адепта', 'user'], ['stats', 'Хроники Развития', 'chart'],
  ['knowledge', 'Архив Голокронов', 'layers'], ['natal', 'Натальный Голокрон', 'orbit'],
  ['codex', 'Мой кодекс', 'flag'], ['settings', 'Настройки Архива', 'settings']
];
const glyphs = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  tree: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v4m-7 6v-6h14v6"/>',
  flask: '<path d="M9 3h6m-4 0v7L5 19a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-6-9V3M8 15h8"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2zM4 17h16M8 7h8m-8 4h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
  chart: '<path d="M4 4v16h17M8 16v-4m5 4V8m5 8V5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-40 12 12)"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-3 1-3 3 2 2-1 4 3 2 3-1 2 4 3-2 1-3 4-1 1-4-3-2-1-3-4 1-3-4z"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8z"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  shuffle: '<path d="M3 6h3c5 0 6 12 11 12h4m-4-4 4 4-4 4M3 18h3c2 0 3-2 4-4m4-4c1-2 2-4 4-4h3m-4-4 4 4-4 4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  flag: '<path d="M5 21V4m0 1c5-4 8 4 14 0v10c-6 4-9-4-14 0"/>',
  link: '<path d="M10 14l4-4m-8 8-2 2m4-7-3 3a3 3 0 1 0 4 4l3-3m0-10 3-3a3 3 0 1 1 4 4l-3 3"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2"/>',
  brain: '<path d="M12 5v14m0-14a3 3 0 0 0-5 2 4 4 0 0 0-3 6 4 4 0 0 0 4 5c1 3 4 2 4 1m0-14a3 3 0 0 1 5 2 4 4 0 0 1 3 6 4 4 0 0 1-4 5c-1 3-4 2-4 1"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  spark: '<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z"/>',
  chat: '<path d="M4 4h16v12H9l-5 4zM8 8h8m-8 4h5"/>'
};
export const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (glyphs[name] || glyphs.plus) + '</svg>';
const branchIcon = { vitality:'bolt', intelligence:'brain', focus:'target', awareness:'eye', curiosity:'orbit', courage:'flag', connection:'chat', play:'spark' };
const branchOrder = ['vitality', 'intelligence', 'focus', 'awareness', 'curiosity', 'courage', 'connection', 'play'];
export const escape = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = new Intl.DateTimeFormat('ru-RU', { day:'numeric', month:'short', year:'numeric' });
const longDate = new Intl.DateTimeFormat('ru-RU', { weekday:'long', day:'numeric', month:'long' });
const date = at => fmt.format(at);
const levels = ['','Легко','Средне','Сложно'];
const lead = (kicker, title, body = '') => '<header class="lead"><span class="overline">' + kicker + '</span><h1>' + title + '</h1>' + (body ? '<p>' + body + '</p>' : '') + '</header>';
const button = (action, label, value = '', type = '') => '<button type="button" class="button ' + type + '" data-action="' + action + '" data-value="' + escape(value) + '">' + label + '</button>';
const branchLink = b => '<a class="chip tint ' + b + '" href="#skills/' + b + '">' + escape(branches[b].name) + '</a>';
const progress = (value, max, label) => '<progress value="' + value + '" max="' + max + '" aria-label="' + label + '"></progress>';
const options = (values, selected = '') => values.map(([value, label]) => '<option value="' + escape(value) + '"' + (String(value) === String(selected) ? ' selected' : '') + '>' + escape(label) + '</option>').join('');
const select = (name, label, values, selected) => '<label>' + label + '<select name="' + name + '">' + options(values, selected) + '</select></label>';
const branchOptions = [['', 'Все ветки'], ...branchOrder.map(b => [b, branches[b].title])];
const noItems = text => '<p class="empty">' + text + '</p>';
const panel = (title, body, className = '') => '<section class="panel ' + className + '"><h2>' + title + '</h2>' + body + '</section>';
const rows = list => list.map(text => '<li>' + escape(text) + '</li>').join('');
const badge = b => '<span class="tile-icon tint ' + b + '">' + icon(branchIcon[b]) + '</span>';
const quick = [
  ['3', '3 минуты', 'time'], ['5', '5 минут', 'time'], ['10', '10 минут', 'time'],
  ['physical', 'Движение', 'bolt'], ['intellectual', 'Задача', 'brain'],
  ['learn', 'Узнать новое', 'orbit'], ['challenge', 'Вызов', 'flag'], ['relax', 'Переключиться', 'spark']
];

export function nav(route, layout = 'desktop') {
  const mobile = layout === 'mobile';
  const items = mobile ? routes.slice(0, 4) : layout === 'more' ? routes.slice(4) : routes;
  return items.map(([id, label, glyph], i) =>
    '<a href="#' + id + '"' + (id === route ? ' aria-current="page"' : '') + '>' + icon(glyph) +
    '<span>' + (mobile ? ['Зал', 'Путь', 'Испытания', 'Летопись'][i] : label) + '</span></a>'
  ).join('') + (mobile ? '<button data-action="more" aria-expanded="false">' + icon('more') + '<span>Ещё</span></button>' : '');
}
const mainButton = '<button class="button primary" data-action="random" data-value="">' + icon('bolt') + 'Мне скучно. Дай испытание</button>';
const shortcuts = () => quick.map(([id, label, glyph]) => button('random', icon(glyph) + label, id, 'shortcut')).join('');

function statsCards(s, totals) {
  return '<div class="stat-cards">' + branchOrder.map(b => {
    const stat = totals[b];
    const level = proficiency(stat.xp, 60);
    return '<a href="#skills/' + b + '" class="stat-card tint ' + b + '">' + badge(b) +
      '<div><strong>' + branches[b].name + '</strong><span>' + branches[b].title + '</span></div>' +
      '<small>LVL ' + (level.level + s.base[b] - 1) + '</small>' + progress(level.current, level.step, branches[b].name + ' XP') +
      '<span class="stat-xp">' + stat.xp + ' XP</span></a>';
  }).join('') + '</div>';
}

function daily(s) {
  const completed = new Set(s.history.filter(h => dayKey(h.at) === dayKey()).map(h => h.practice));
  return s.daily.ids.map((id, index) => {
    const p = practiceFor(id);
    const done = completed.has(id);
    return '<li class="quest">' + (p
      ? '<button class="quest-main" data-action="practice" data-value="' + id + '">' + badge(p.branch) + '<span><small>' +
        (index === 0 ? 'MAIN QUEST' : branches[p.branch].name) + '</small><strong>' + escape(p.title) +
        '</strong><span>' + p.minutes + ' мин · ' + (done ? 'Пройдено' : p.xp + ' XP') + '</span></span></button>'
      : '<span class="muted">Нет подходящей практики</span>') +
      '<button class="icon-btn" data-action="daily" data-value="' + index + '" aria-label="Заменить миссию ' + (index + 1) + '">' +
      icon('shuffle') + '</button></li>';
  }).join('');
}

export function home(s, insightIndex, academy) {
  const { total, totals, done } = summary(s);
  const level = proficiency(total);
  const card = insights[insightIndex];
  const greeting = done ? 'Выбери испытание и продолжи свой путь.' : 'Первый шаг в Академии — одно короткое испытание.';
  return '<div class="home-heading"><div>' + lead('АКАДЕМИЯ', 'Зал Посвящения') + '</div><span class="date">' + longDate.format(new Date()) + '</span></div>' +
    '<div class="dashboard"><div class="main-column"><section class="hero"><div class="hero-content">' +
    '<span class="level">СТУПЕНЬ ' + String(level.level).padStart(2, '0') + '</span><h2>' + escape(s.name) + '</h2><p class="class">' + escape(s.characterClass) + '</p><p>' + greeting + '</p>' +
    '<div class="hero-meter"><span>Опыт ступени</span><strong>' + level.current + ' / ' + level.step + ' XP</strong>' +
    progress(level.current, level.step, 'Опыт ступени') + '</div><div class="hero-actions">' + mainButton + button('random', 'У меня есть 5 минут', '5', 'secondary') +
    (s.active ? button('resume', 'Продолжить испытание', '', 'secondary') : '') +
    '</div></div></section><section class="quick-panel"><h2>Быстрый старт</h2><div class="quick">' + shortcuts() + '</div></section>' +
    '<section><div class="section-heading"><h2>Характеристики</h2><a href="#skills">Путь Силы</a></div>' + statsCards(s, totals) + '</section></div>' +
    '<aside class="rail"><section class="panel missions"><div class="section-heading"><h2>Испытания дня</h2>' + icon('flag') + '</div><ol>' +
    daily(s) + '</ol></section>' + rankPanel(academy) + pathPanel(academy) + '<section class="panel insight"><div class="section-heading"><span class="overline">DAILY INSIGHT</span>' +
    '<button class="icon-btn" data-action="insight" aria-label="Другая мысль">' + icon('shuffle') + '</button></div>' +
    '<blockquote>«' + escape(card.quote) + '»</blockquote><p>' + escape(card.explanation) + '</p><p class="insight-action">' + escape(card.action) +
    '</p></section></aside></div>';
}

function practiceCard(p) {
  return '<article class="practice-card panel tint ' + p.branch + '"><div class="section-heading">' + badge(p.branch) + '<span class="mono">' +
    p.minutes + ' мин · ' + p.xp + ' XP</span></div><h3>' + escape(p.title) + '</h3><p>' + escape(p.description) +
    '</p><p class="muted">' + escape(p.skill) + ' · ' + levels[p.difficulty] + '</p>' +
    button('practice', 'Открыть испытание', p.id, 'secondary') + '</article>';
}
export function skills(s, sub) {
  const { totals } = summary(s);
  if (!branchIds.includes(sub)) return lead('SKILL TREE', 'Путь Силы', 'XP показывает игровой прогресс по каждой ветке.') +
    statsCards(s, totals);
  const b = branches[sub];
  const stat = totals[sub];
  return '<a class="back" href="#skills">Все ветки</a>' + lead(b.name, escape(b.title), escape(b.description)) +
    '<div class="detail-grid">' + panel('Навыки', '<ul class="clean-list">' + b.skills.map(skill => '<li>' + escape(skill) + ' <small>' +
      (stat.skills.has(skill) ? 'Опробован' : 'Доступен') + '</small></li>').join('') + '</ul>') +
    panel('Прогресс', '<p>' + stat.xp + ' XP · выполнено ' + stat.done + '</p>' +
      (sub === 'focus' ? '<a href="#knowledge/flow">FLOW</a>' : sub === 'curiosity' ? '<a href="#lab/english">Английский тренажёр</a>' :
      sub === 'connection' ? '<a href="#lab/dialogues">Симуляции диалогов</a>' : '') +
      historyView(s.history.filter(h => practiceFor(h.practice).branch === sub).slice(-5).reverse())) +
    '</div><h2>Практики ветки</h2><div class="card-grid">' + practices.filter(p => p.branch === sub).map(practiceCard).join('') + '</div>';
}

export function lab(f) {
  const gear = [...new Set(practices.map(p => p.equipment))];
  const found = practices.filter(p => (!f.minutes || p.minutes <= Number(f.minutes)) && (!f.difficulty || String(p.difficulty) === f.difficulty) &&
    (!f.category || p.category === f.category) && (!f.branch || p.branch === f.branch) && (!f.equipment || p.equipment === f.equipment) &&
    (!f.tag || p.tags.includes(f.tag)) && (!f.q || (p.title + ' ' + p.goal + ' ' + p.skill).toLowerCase().includes(f.q.toLowerCase())));
  return lead('ПРАКТИКА', 'Испытания Академии', 'Выбери задачу, которую можно сделать прямо сейчас.') +
    '<div class="actions"><a class="button secondary" href="#lab/english">Английский</a><a class="button secondary" href="#lab/dialogues">Диалоги</a></div>' +
    '<form class="filter-grid panel" id="lab-filter"><label>Поиск<input name="q" placeholder="Название или цель" value="' + escape(f.q) + '"></label>' +
    select('minutes','Время',[['','Любое'], [3,'До 3 мин'],[5,'До 5 мин'],[10,'До 10 мин'],[15,'До 15 мин']],f.minutes) +
    select('branch','Ветка',branchOptions,f.branch) + select('difficulty','Сложность',[['','Любая'],[1,levels[1]],[2,levels[2]],[3,levels[3]]],f.difficulty) +
    select('category','Категория',[['','Все'],...categories.map(v => [v,v])],f.category) +
    select('equipment','Оборудование',[['','Любое'],...gear.map(v => [v,v])],f.equipment) +
    select('tag','Текущая цель',[['','Любая'],...quick.slice(3).map(([id,title]) => [id,title])],f.tag) +
    '<div class="actions"><button class="button secondary" type="submit">Найти</button>' + button('clear-lab','Сбросить') + '</div></form>' +
    '<p class="muted" role="status">Найдено ' + found.length + '</p><div class="card-grid">' + found.map(practiceCard).join('') +
    '</div>' + (found.length ? '' : noItems('Измени фильтры, чтобы найти подходящую практику.'));
}

export function english(s, session) {
  const w = words.find(x => x.id === session.id);
  const learned = Object.values(s.vocabulary).filter(x => x.box >= 2).length;
  const waiting = words.filter(x => s.vocabulary[x.id] && s.vocabulary[x.id].due <= Date.now()).length;
  const intro = '<a class="back" href="#lab">К практикам</a>' + lead('LANGUAGE LAB', 'Английский') +
    '<p>Закреплено ' + learned + ' из ' + words.length + ' слов · Пора повторить ' + waiting + '</p>';
  if (!w) return intro + panel('Карточки', '<p>Выбери перевод, восстанови пропуск в предложении или составь свой пример.</p>' + button('word-next','Начать', '', 'primary'));
  const answer = session.kind === 'choice' ? '<div class="actions">' + session.options.map(v =>
    button('word-choice', escape(v), v, 'secondary')).join('') + '</div>' :
    '<form id="word-answer" class="stack"><label>Слово<input name="answer" required autocomplete="off"></label><button class="button primary">Проверить</button></form>';
  return intro + panel(session.kind === 'choice' ? escape(w.en) : 'Восстанови слово',
    '<p class="large">' + escape(session.kind === 'choice' ? w.example : w.cloze) + '</p>' +
    (session.checked ? '<p role="status">' + (session.correct ? 'Верно.' : 'Попробуй запомнить пару.') + ' <strong>' +
    escape(w.en + ' — ' + w.ru) + '</strong></p><p>' + escape(w.example) + '</p>' +
    '<label>Твоя фраза с этим словом<textarea rows="2" placeholder="Используй слово в своей ситуации"></textarea></label>' +
    button('word-next','Следующая карточка','','primary') : answer), 'reading');
}

export function dialogue(id, reply) {
  const d = dialogues.find(x => x.id === id) || dialogues[0];
  return '<a class="back" href="#lab">К практикам</a>' + lead('CONNECTION', 'Симуляции диалогов') +
    '<div class="actions">' + dialogues.map(x => button('dialogue', escape(x.title), x.id, x.id === d.id ? 'selected' : 'secondary')).join('') + '</div>' +
    panel(escape(d.title), '<p>' + escape(d.situation) + '</p><div class="stack">' + d.options.map((o, i) =>
      button('dialogue-reply', escape(o.reply), i, i === reply ? 'selected' : 'secondary')).join('') + '</div>' +
      (Number.isInteger(reply) ? '<div class="feedback" role="status"><strong>' + (d.options[reply].good ? 'Конструктивный ответ' : 'Что можно улучшить') +
      '</strong><p>' + escape(d.options[reply].feedback) + '</p></div>' : ''), 'reading');
}

const archives = [
  [
    "discipline",
    "Голокрон дисциплины",
    [
      "vitality",
      "focus"
    ],
    "Внимание, нагрузка и восстановление"
  ],
  [
    "strategy",
    "Голокрон стратегии",
    [
      "intelligence"
    ],
    "Память, решения и работа с информацией"
  ],
  [
    "word",
    "Голокрон слова",
    [
      "connection"
    ],
    "Общение и совместная работа"
  ],
  [
    "observer",
    "Голокрон наблюдателя",
    [
      "awareness",
      "curiosity"
    ],
    "Восприятие, исследование и обучение"
  ],
  [
    "control",
    "Голокрон самоконтроля",
    [
      "courage"
    ],
    "Инициатива и управление реакциями"
  ],
  [
    "creation",
    "Голокрон творчества",
    [
      "play"
    ],
    "Эксперименты и импровизация"
  ]
];
export function knowledge(sub) {
  const a = articles.find(v => v.id === sub);
  if (a) return '<a class="back" href="#knowledge">Все материалы</a>' + lead('KNOWLEDGE BASE', escape(a.title)) +
    '<article class="panel reading"><div class="actions">' + branchLink(a.branch) + '<span class="chip">' + escape(a.kind) + '</span></div>' +
    [['Что это',a.summary],['Как работает',a.mechanism],['Почему важно',a.value],['Как применить',a.action],['Что попробовать',a.practice]]
      .map(([title, body]) => '<h2>' + title + '</h2><p>' + escape(body) + '</p>').join('') +
    (a.practiceId ? button('practice', 'Открыть упражнение', a.practiceId, 'secondary') : '') +
    (a.source ? '<p><a href="' + escape(a.source) + '" target="_blank" rel="noopener noreferrer">' + escape(a.sourceLabel || 'Источник') + '</a></p>' : '') + '</article>';
  const archive = archives.find(([id]) => sub === 'group-' + id);
  if (archive) {
    const [,title,group,description] = archive;
    return '<a class="back" href="#knowledge">К архиву</a>' + lead('АРХИВ', title, description) +
      '<div class="card-grid">' + articles.filter(item => group.includes(item.branch)).map(item =>
        '<article class="panel"><span class="overline">' + escape(item.kind) + '</span><h2><a href="#knowledge/' +
        item.id + '">' + escape(item.title) + '</a></h2><p>' + escape(item.summary) + '</p></article>').join('') + '</div>';
  }
  return lead('АРХИВ АКАДЕМИИ', 'Архив Голокронов', 'Записи о навыках с испытаниями для практики.') +
    '<div class="card-grid">' + archives.map(([id,title,group,description]) =>
      '<a class="panel holocron" href="#knowledge/group-' + id + '"><span class="relic" aria-hidden="true">' +
      icon('layers') + '</span><h2>' + title + '</h2><p>' + description + '</p><small>Записей: ' +
      articles.filter(item => group.includes(item.branch)).length + '</small></a>').join('') +
    '<a class="panel holocron" href="#codex"><span class="relic" aria-hidden="true">' + icon('flag') +
    '</span><h2>Голокрон внутреннего кодекса</h2><p>Принципы, по которым ты выбираешь действовать</p></a></div>';
}
function natalCards(list) {
  return list.map(a => '<details class="panel"><summary><span>' + escape(a.title) + '</span><small>' + escape(a.placement) +
    '</small></summary><div class="details-content"><h3>' + escape(a.archetype) + '</h3>' +
    [['Потенциал',a.potential],['Обратная сторона',a.risk],['Навыки',a.skills.join(' · ')],['Упражнение',a.exercise],['Практический результат',a.result]]
      .map(([label, value]) => '<p><strong>' + label + '</strong><br>' + escape(value) + '</p>').join('') +
    '<div class="actions">' + a.branches.map(branchLink).join('') + '</div></div></details>').join('');
}
export function natalPage() {
  return lead('NATAL ARCHITECTURE', 'Натальный Голокрон', 'Символическая карта для саморефлексии. Положения и аспекты приведены по исходному профилю.') +
    '<h2>Архетипы</h2><div class="details-grid">' + natalCards(archetypes) + '</div><h2>Положения</h2><p>' +
    escape(fifthHouse) + '</p><div class="details-grid">' + natalCards(natal) + '</div>' +
    panel('Аспекты', '<ul class="clean-list">' + rows(aspects) + '</ul>', 'spaced');
}

function historyView(list) {
  if (!list.length) return noItems('Здесь появятся завершённые практики.');
  return '<ul class="clean-list history">' + list.map(h => '<li><span>' + escape(practiceFor(h.practice).title) +
    '<small>' + date(h.at) + ' · +' + h.xp + ' XP</small></span>' + (h.metric ? '<span class="metric">' + escape(h.metric) + '</span>' : '') + '</li>').join('') + '</ul>';
}
function branchBars(totals) {
  const max = Math.max(1, ...branchIds.map(b => totals[b].xp));
  return '<div class="bars">' + branchOrder.map(b => '<div class="tint ' + b + '"><span>' + branches[b].name +
    '</span>' + progress(totals[b].xp, max, branches[b].name + ' XP') + '<strong>' + totals[b].xp + '</strong></div>').join('') + '</div>';
}
const formTitles = { strategist:'Форма Стратега', negotiator:'Форма Переговорщика', explorer:'Форма Исследователя', athlete:'Форма Атлета', performer:'Форма Перформера', creator:'Форма Архитектора' };
export function profile(s, academy) {
  const { total, totals, done } = summary(s);
  const level = proficiency(total);
  const unlocked = achievements(s);
  return lead('CHARACTER PROFILE', escape(s.name), escape(s.characterClass)) +
    '<div class="metrics"><div class="panel"><strong>' + level.level + '</strong><span>Ступень</span></div><div class="panel"><strong>' + total +
    '</strong><span>Игровой опыт</span></div><div class="panel"><strong>' + done + '</strong><span>Практики</span></div></div>' +
    '<div class="detail-grid">' + rankPanel(academy, true) + pathPanel(academy, true) + '</div>' +
    '<div class="detail-grid">' + panel('Распределение опыта', branchBars(totals)) +
    panel('Открытые навыки', '<ul class="clean-list">' + branchOrder.map(b =>
      '<li><a href="#skills/' + b + '">' + branches[b].name + '</a><small>' + totals[b].skills.size + ' из ' +
      branches[b].skills.length + '</small></li>').join('') + '</ul>') + '</div>' +
    '<h2>Характеристики</h2>' + statsCards(s, totals) + '<h2>Учебные формы</h2><p class="muted">Выбери форму под предстоящее испытание.</p><div class="card-grid">' +
    modes.map(m => '<article class="panel"><span class="overline">' + (s.mode === m.id ? 'АКТИВНА' : m.title) + '</span><h3>' +
      formTitles[m.id] + '</h3><p>' + escape(m.description) + '</p><blockquote>«' + escape(m.phrase) + '»</blockquote><p>' +
      escape(m.qualities.join(' · ')) + '</p><p>' + escape(m.scenario) + '</p><div class="actions">' + branchLink(m.branch) +
      button('mode', s.mode === m.id ? 'Выключить' : 'Активировать', m.id, 'secondary') + '</div></article>').join('') +
    '</div><h2>Достижения</h2><div class="card-grid">' + unlocked.map(([title, desc, enabled]) =>
      '<article class="panel achievement ' + (enabled ? 'earned' : '') + '">' + icon(enabled ? 'check' : 'flag') + '<h3>' + title +
      '</h3><p>' + desc + '</p>' + (title === 'CREATOR' && !enabled ? button('project','Проект завершён','','secondary') : '') + '</article>').join('') +
    '</div><h2>Последние практики</h2>' + historyView(s.history.slice(-10).reverse()) + '<a href="#stats">Динамика активности</a>';
}

export function journal(s, f) {
  const found = [...s.journal].reverse().filter(j => (!f.branch || j.branch === f.branch) &&
    (!f.q || j.body.toLowerCase().includes(f.q.toLowerCase())) && (!f.start || dayKey(j.at) >= f.start) && (!f.end || dayKey(j.at) <= f.end));
  return lead('JOURNAL', 'Летопись Пути') +
    '<form id="journal-new" class="panel stack"><label>Новая запись<textarea required name="body" maxlength="3000" rows="3" placeholder="Что удалось? Что стоит повторить?"></textarea></label>' +
    select('branch','Ветка',[['','Свободная запись'],...branchOptions.slice(1)],'') + '<button class="button primary">Сохранить запись</button></form>' +
    '<form class="filter-grid panel spaced" id="journal-filter"><label>Поиск<input name="q" value="' + escape(f.q) + '"></label>' +
    select('branch','Ветка',branchOptions,f.branch) + '<label>С<input type="date" name="start" value="' + escape(f.start) +
    '"></label><label>По<input type="date" name="end" value="' + escape(f.end) +
    '"></label><div class="actions"><button class="button secondary">Найти</button>' + button('clear-journal','Сбросить') + '</div></form>' +
    '<div class="stack spaced">' + found.map(j => '<article class="panel"><div class="section-heading"><small>' + date(j.at) +
      '</small>' + (j.branch ? branchLink(j.branch) : '') + '</div><p class="journal-text">' + escape(j.body) + '</p></article>').join('') +
    '</div>' + (found.length ? '' : noItems('Подходящих записей пока нет.'));
}

export function stats(s, days, grain) {
  const dates = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setHours(0,0,0,0);
    d.setDate(d.getDate() - days + 1 + i);
    return d;
  });
  const keys = dates.map(d => dayKey(d));
  const recent = s.history.filter(h => dayKey(h.at) >= keys[0] && dayKey(h.at) <= keys.at(-1));
  const { total, totals, done } = summary(s, recent);
  const sorted = [...branchOrder].sort((a,b) => totals[b].xp - totals[a].xp || totals[b].done - totals[a].done);
  const repeat = new Map();
  recent.forEach(h => repeat.set(h.practice, (repeat.get(h.practice) || 0) + 1));
  const groups = new Map();
  const groupKey = (key, i) => grain === 'month' ? key.slice(0,7) : keys[Math.floor(i / 7) * 7];
  keys.forEach((key, i) => groups.set(groupKey(key,i), 0));
  recent.forEach(h => {
    const key = dayKey(h.at);
    const group = groupKey(key,keys.indexOf(key));
    groups.set(group, groups.get(group) + 1);
  });
  const min = [...sorted].reverse().find(b => !s.disabled.includes(b));
  const goalStats = summary(s).totals;
  return lead('DEVELOPMENT ANALYTICS', 'Хроники Развития', 'Статистика выполненных практик и игрового опыта.') +
    '<div class="actions">' + [7,30,90].map(v => button('period',v + ' дней',v, v === days ? 'selected' : 'secondary')).join('') +
    '</div><div class="metrics"><div class="panel"><strong>' + done + '</strong><span>Практики</span></div><div class="panel"><strong>' +
    total + '</strong><span>Игровой XP</span></div><div class="panel"><strong>' + repeat.size + '</strong><span>Разных практик</span></div></div>' +
    '<div class="detail-grid">' + panel('XP по веткам', branchBars(totals)) +
    panel('Активность', '<div class="actions">' + button('grain','По неделям','week',grain === 'week' ? 'selected' : 'secondary') +
      button('grain','По месяцам','month',grain === 'month' ? 'selected' : 'secondary') + '</div><div class="bars timeline">' +
      [...groups].map(([key,count]) => '<div><span>' + key + '</span>' +
        progress(count,Math.max(1,...groups.values()),'Практики ' + key) + '<strong>' + count + '</strong></div>').join('') + '</div>') +
    panel('Рекомендация', done && min ? '<p>За ' + days + ' дней ведущая ветка — ' + branches[sorted[0]].name + '. В ' +
      branches[min].name + ' выполнено ' + totals[min].done + '. Если хочешь добавить разнообразия, открой её практики.</p>' + branchLink(min) :
      noItems('Рекомендация появится после первой практики за выбранный период.')) +
    panel('Освоенные навыки', '<ul class="clean-list">' + sorted.filter(b => totals[b].skills.size).map(b =>
      '<li>' + branches[b].name + '<small>' + escape([...totals[b].skills].join(', ')) + '</small></li>').join('') + '</ul>' +
      (done ? '' : noItems('За период практик нет.'))) +
    panel('Повторяемость', '<ul class="clean-list">' + [...repeat].sort((a,b) => b[1] - a[1]).slice(0, 10).map(([id,n]) =>
      '<li>' + escape(practiceFor(id).title) + '<small>' + n + '</small></li>').join('') + '</ul>') +
    panel('Цели по веткам', branchOrder.filter(b => s.goals[b]).map(b => '<p>' + branches[b].name + ' · ' + goalStats[b].done + ' / ' + s.goals[b] +
      '</p>' + progress(Math.min(goalStats[b].done,s.goals[b]),s.goals[b],branches[b].name + ' цель')).join('') ||
      '<a href="#settings">Задать цели</a>') +
    '</div><h2>Измеримые результаты</h2>' + historyView(recent.filter(h => h.metric).reverse());
}

export function settings(s) {
  return lead('SETTINGS', 'Настройки Архива') + '<form id="settings" class="panel stack"><div class="filter-grid">' +
    '<label>Имя персонажа<input name="name" required maxlength="48" value="' + escape(s.name) + '"></label>' +
    '<label>Основной класс<input name="class" required maxlength="72" value="' + escape(s.characterClass) + '"></label>' +
    select('minutes','Длительность быстрых практик',[3,5,10,15].map(n => [n, 'До ' + n + ' мин']),s.maxMinutes) +
    select('difficulty','Максимальная сложность',[[1,'Легко'],[2,'Средне'],[3,'Сложно']],s.difficulty) + '</div>' +
    '<h2>Ветки</h2><p class="muted">Приоритет влияет на подбор. Цель задаётся числом завершений.</p><div class="settings-branches">' +
    branchOrder.map(b => '<fieldset><legend>' + branches[b].name + '</legend><div class="settings-row">' +
      '<label class="check"><input type="checkbox" name="priority" value="' + b + '"' + (s.priorities.includes(b) ? ' checked' : '') +
      '>Приоритет</label><label class="check"><input type="checkbox" name="disabled" value="' + b + '"' + (s.disabled.includes(b) ? ' checked' : '') +
      '>Исключить из подбора</label><label>Базовый LVL<input type="number" min="1" max="99" name="base-' + b + '" value="' + s.base[b] +
      '"></label><label>Цель<input type="number" min="0" max="999" name="goal-' + b + '" value="' + s.goals[b] + '"></label>' +
      button('reset-xp','Сбросить XP',b,'secondary') + '</div></fieldset>').join('') +
    '</div><fieldset><legend>Категории для подбора</legend><div class="settings-row">' +
    categories.map(category => '<label class="check"><input type="checkbox" name="disabled-category" value="' + escape(category) + '"' +
      (s.disabledCategories.includes(category) ? ' checked' : '') + '>Отключить ' + escape(category) + '</label>').join('') +
    '</div></fieldset><button class="button primary">Сохранить настройки</button></form>' +
    panel('Резервная копия', '<p>Летопись, кодекс, XP и настройки хранятся в этом браузере.</p><div class="actions">' +
      button('export','Экспорт JSON','','secondary') + '<label class="button secondary upload">Импорт JSON<input id="import" type="file" accept="application/json,.json" aria-label="Импорт JSON"></label></div>', 'spaced') +
    panel('Мой кодекс', '<a class="button secondary" href="#codex">Открыть личный кодекс</a>', 'spaced') +
    panel('На главном экране', '<p>Установи NEW GAME+ из меню браузера. На iPhone открой меню «Поделиться» и выбери «На экран Домой».</p>' +
      button('install','Установить','','secondary'), 'spaced');
}
