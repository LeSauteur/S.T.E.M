import { academyProgress, tenets } from './academy.js';
import { codexPage } from './academy-views.js';
import { branches } from './branches.js';
import { insights } from './insights.js';
import { words, dialogues } from './trainer-content.js';
import {
  branchIds, categories, categoryFor, complete, dayKey, ensureDaily, load, normalize, pickPractice,
  practiceFor, replaceDaily, review, save, summary, uid, proficiency
} from './state.js';
import {
  dialogue, english, escape, home, icon, journal, knowledge, lab, natalPage, nav,
  profile, routes, settings, skills, stats
} from './views.js';

let state = load();
let insightIndex = Math.floor(Date.now() / 86400000) % insights.length;
let period = 30;
let grain = 'week';
let labFilters = {};
let journalFilters = {};
let wordSession = {};
let dialogueId = dialogues[0].id;
let dialogueReply;
let installPrompt;
let toastTimer;
let selection;
let pickFilter;
let moreOpen = false;
const shell = document.querySelector('#shell');
const mission = document.querySelector('#mission');
const notice = document.querySelector('#notice');

function tell(message) {
  clearTimeout(toastTimer);
  notice.textContent = message;
  notice.classList.add('visible');
  toastTimer = setTimeout(() => {
    notice.classList.remove('visible');
    notice.textContent = '';
  }, 4800);
}
function persist() {
  const saved = save(state);
  if (!saved) tell('Браузер не сохранил изменения. Экспортируй профиль из настроек.');
  return saved;
}
const getRoute = () => {
  const [page, sub] = location.hash.slice(1).split('/');
  return [routes.some(([id]) => id === page) ? page : 'home', sub];
};
function render() {
  if (ensureDaily(state)) persist();
  const [page, sub] = getRoute();
  const label = routes.find(([id]) => id === page)[1];
  document.title = label + ' · NEW GAME+';
  const academy = academyProgress(state);
  const content = {
    home: () => home(state, insightIndex, academy),
    skills: () => skills(state, sub),
    lab: () => sub === 'english' ? english(state, wordSession) : sub === 'dialogues' ? dialogue(dialogueId, dialogueReply) : lab(labFilters),
    journal: () => journal(state, journalFilters),
    profile: () => profile(state, academy),
    stats: () => stats(state, period, grain),
    knowledge: () => knowledge(sub),
    natal: natalPage,
    settings: () => settings(state),
    codex: () => codexPage(state)
  }[page]();
  const logo = '<a class="brand" href="#home"><span class="brand-icon">' + icon('plus') +
    '</span><span>NEW GAME<strong>+</strong><small>S.T.E.M</small></span></a>';
  shell.innerHTML = '<aside class="sidebar">' + logo + '<nav aria-label="Основная навигация">' + nav(page) +
    '</nav><div class="sidebar-foot"><span></span> Локальный профиль</div></aside>' +
    '<div class="mobile-header">' + logo + '</div><main id="main" tabindex="-1">' + content + '</main>' +
    '<nav class="bottom-nav" aria-label="Основная навигация">' + nav(page, 'mobile') +
    '</nav><nav class="more-menu panel" aria-label="Другие разделы" hidden>' +
    nav(page, 'more') + '</nav>';
  if (moreOpen) toggleMore(true);
}
function toggleMore(open = !moreOpen) {
  moreOpen = open;
  shell.querySelector('.more-menu').hidden = !open;
  shell.querySelector('[data-action="more"]').setAttribute('aria-expanded', String(open));
}

const selected = p => {
  selection = p;
  renderMission();
  if (!mission.open) mission.showModal();
};
function choose(filter, exclude) {
  const p = pickPractice(state, { ...filter, exclude });
  if (!p) {
    tell('Подходящих практик нет. Проверь длительность, сложность и включённые ветки.');
    return;
  }
  state.recent = [...state.recent, p.id].slice(-14);
  persist();
  pickFilter = filter;
  selected(p);
}
const btn = (action, label, cls = 'secondary') => '<button type="button" data-action="' + action +
  '" class="button ' + cls + '">' + label + '</button>';
function renderMission() {
  if (!selection) return;
  const p = selection;
  const active = state.active?.id === p.id ? state.active : null;
  const clock = active ? '<section class="timer"><output id="timer" aria-label="Осталось времени">00:00</output>' +
    btn('pause', active.ends ? 'Пауза' : active.left ? 'Продолжить таймер' : 'Время вышло') + btn('restart', 'Сбросить таймер') +
    '</section><form id="mission-finish" class="stack"><label>Измеримый результат <small>· необязательно</small><input name="metric" maxlength="180" placeholder="Например, 6 повторений или 8 деталей"></label>' +
    '<label>Заметка в журнал <small>· необязательно</small><textarea name="body" maxlength="3000" rows="2" placeholder="Что получилось? Что стоит повторить?"></textarea></label>' +
    '<button class="button primary" type="submit">Отметить прохождение</button>' + btn('abandon', 'Завершить без записи') + '</form>' : '';
  const caution = [['Меры предосторожности', p.safety], ['Типичные ошибки', p.mistakes], ['Упростить', p.easier], ['Усложнить', p.harder]]
    .filter(([,v]) => v).map(([k,v]) => '<p><strong>' + k + '</strong><br>' + escape(v) + '</p>').join('');
  const related = p.archetypes?.length ? '<p class="muted">Также в <a href="#natal" data-action="close">натальной архитектуре</a></p>' : '';
  const draft = new FormData(mission.querySelector('form') || document.createElement('form'));
  mission.innerHTML = '<div class="section-heading"><span class="overline">' + branches[p.branch].name +
    ' · Испытание</span><button class="icon-btn close" data-action="close" aria-label="Закрыть" autofocus>×</button></div>' +
    '<h2 id="mission-title">' + escape(p.title) + '</h2><p class="mono">' + p.minutes + ' мин · ' +
    ['','Легко','Средне','Сложно'][p.difficulty] + ' · ' + p.xp + ' базовых XP</p><p>' + escape(p.description) +
    '</p><p><strong>Цель</strong><br>' + escape(p.goal) + '</p><p><strong>Оборудование</strong><br>' +
    escape(p.equipment) + '</p><h3>Как выполнить</h3><ol class="steps">' +
    p.steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol><p><strong>Результат и критерий прохождения</strong><br>' +
    escape(p.criterion) + '</p>' + (caution ? '<details><summary>Адаптация и техника</summary>' + caution + '</details>' : '') +
    (p.source?.url ? '<p><a href="' + escape(p.source.url) + '" target="_blank" rel="noopener noreferrer">' + escape(p.source.title) + '</a></p>' : '') +
    related + (clock || '<div class="actions">' + btn('start', 'Начать испытание', 'primary') +
      (pickFilter ? btn('another', 'Другое испытание') : '') + '</div>');
  if (active) {
    const form = mission.querySelector('form');
    form.elements.metric.value = draft.get('metric') || '';
    form.elements.body.value = draft.get('body') || '';
  }
  if (active && !active.ends && !active.left) mission.querySelector('[data-action="pause"]').disabled = true;
  updateTimer();
}
function remaining(a) { return a.ends ? Math.max(0, a.ends - Date.now()) : a.left; }
function updateTimer() {
  const time = mission.querySelector('#timer');
  const a = state.active;
  if (!time || !a || a.id !== selection?.id) return;
  const seconds = Math.ceil(remaining(a) / 1000);
  time.value = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  if (a.ends && !seconds) {
    a.ends = 0;
    a.left = 0;
    persist();
    const pause = mission.querySelector('[data-action="pause"]');
    pause.disabled = true;
    pause.textContent = 'Время вышло';
  }
}
setInterval(updateTimer, 250);

function nextWord() {
  const available = words.filter(w => !state.vocabulary[w.id] || state.vocabulary[w.id].due <= Date.now());
  const due = available.filter(w => state.vocabulary[w.id]);
  const next = due.find(w => w.id !== wordSession.id) || available.find(w => w.id !== wordSession.id);
  if (!next) {
    wordSession = {};
    tell('На сегодня новые карточки закончились. Следующие повторения появятся по расписанию.');
  } else {
    const options = [...next.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    wordSession = { id: next.id, options, kind: state.vocabulary[next.id]?.box ? 'cloze' : 'choice' };
  }
  render();
}
function checkWord(value) {
  if (wordSession.checked) return;
  const w = words.find(x => x.id === wordSession.id);
  if (!w) return;
  const expected = wordSession.kind === 'choice' ? w.ru : w.en;
  wordSession.correct = value.trim().toLowerCase() === expected.toLowerCase();
  wordSession.checked = true;
  review(state, w.id, wordSession.correct);
  persist();
  render();
}
function addPrinciple(value) {
  const text = value?.trim().slice(0,240);
  if (!text) { tell('Впиши свой принцип.'); return; }
  if (state.code.some(item => item.text === text)) { tell('Этот принцип уже в кодексе.'); return; }
  if (state.code.length >= 40) { tell('В кодексе помещается 40 принципов.'); return; }
  state.code.push({ id: uid(), text });
  if (persist()) tell('Принцип сохранён.');
  render();
}
const actions = {
  more: () => toggleMore(),
  random: value => choose(value ? (/^\d+$/.test(value) ? { minutes: Number(value) } : { tag: value }) : {}),
  another: () => choose(pickFilter || {}, selection.id),
  practice: id => { pickFilter = null; const p = practiceFor(id); if (p) selected(p); },
  resume: () => { pickFilter = null; selected(practiceFor(state.active.id)); },
  close: () => mission.close(),
  start: () => {
    if (state.active && state.active.id !== selection.id &&
        !confirm('Начать новую практику вместо текущей?')) return;
    const now = Date.now();
    const left = selection.minutes * 60000;
    state.active = { id: selection.id, session: uid(), started: now, left, ends: now + left };
    persist();
    render();
    renderMission();
    mission.querySelector('#timer').scrollIntoView({ block: 'nearest' });
  },
  pause: () => {
    const a = state.active;
    if (a.ends) {
      a.left = remaining(a);
      a.ends = 0;
    } else if (a.left) a.ends = Date.now() + a.left;
    persist();
    renderMission();
  },
  restart: () => {
    state.active.left = selection.minutes * 60000;
    state.active.ends = Date.now() + state.active.left;
    persist();
    renderMission();
  },
  abandon: () => { state.active = null; persist(); mission.close(); render(); },
  daily: index => {
    ensureDaily(state);
    if (!replaceDaily(state, Number(index))) tell('Для этой миссии сейчас нет замены.');
    persist();
    render();
  },
  insight: () => {
    insightIndex = (insightIndex + 1 + Math.floor(Math.random() * (insights.length - 1))) % insights.length;
    render();
    shell.querySelector('[data-action="insight"]')?.focus();
  },
  'clear-lab': () => { labFilters = {}; render(); },
  'clear-journal': () => { journalFilters = {}; render(); },
  'word-next': nextWord,
  'word-choice': checkWord,
  dialogue: id => { dialogueId = id; dialogueReply = undefined; render(); },
  'dialogue-reply': index => { dialogueReply = Number(index); render(); },
  mode: id => {
    state.mode = state.mode === id ? '' : id;
    if (state.mode && !state.usedModes.includes(id)) state.usedModes.push(id);
    persist();
    render();
  },
  'add-tenet': id => addPrinciple(tenets.find(item => item[0] === id)?.[1]),
  'remove-principle': id => {
    state.code = state.code.filter(item => item.id !== id);
    persist();
    render();
  },
  project: () => { state.project = true; persist(); render(); },
  period: value => { period = Number(value); render(); },
  grain: value => { grain = value; render(); },
  'reset-xp': id => {
    if (!confirm('Сбросить XP ветки ' + branches[id].name + '? История практик сохранится.')) return;
    state.xpSince[id] = Date.now() + 1;
    persist();
    render();
  },
  export: () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'new-game-plus-' + dayKey() + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  },
  install: async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      installPrompt = undefined;
    } else {
      tell('Проверь пункт установки или добавления на главный экран в меню браузера.');
    }
  }
};

document.addEventListener('click', e => {
  const target = e.target.closest('[data-action]');
  if (!target || target.disabled) return;
  if (target.tagName !== 'A') e.preventDefault();
  actions[target.dataset.action]?.(target.dataset.value);
});
document.addEventListener('submit', async e => {
  const data = new FormData(e.target);
  const values = Object.fromEntries(data);
  const id = e.target.id;
  e.preventDefault();
  if (id === 'mission-finish') {
    const current = state.active;
    const apply = () => {
      const latest = load();
      if (latest.active?.session === current?.session || latest.history.some(h => h.id === current?.session)) state = latest;
      const previousLevel = proficiency(summary(state).total).level;
      const previousAcademy = academyProgress(state);
      const item = complete(state, current, values.metric, values.body);
      if (!item) return;
      mission.close();
      const level = proficiency(summary(state).total).level;
      if (persist()) {
        const { rank, darth } = academyProgress(state);
        let award = level > previousLevel ? ' · Ступень ' + level : '';
        if (rank.id !== previousAcademy.rank.id) award = ' · Ранг: ' + rank.title;
        if (darth.done && !previousAcademy.darth.done) award = ' · Титул Darth';
        tell('Испытание пройдено · +' + item.xp + ' XP' + award);
      }
      render();
    };
    if (navigator.locks) await navigator.locks.request('stem-practice', apply);
    else apply();
    return;
  }
  if (id === 'codex-add') { addPrinciple(values.principle); return; }
  if (id === 'word-answer') { checkWord(values.answer); return; }
  if (id === 'lab-filter') labFilters = values;
  if (id === 'journal-filter') journalFilters = values;
  if (id === 'journal-new') {
    const body = values.body.trim();
    if (!body) { tell('Напиши несколько слов для записи.'); return; }
    state.journal.push({ id: uid(), at: Date.now(), branch: values.branch, body });
    if (persist()) tell('Запись сохранена.');
  }
  if (id === 'settings') {
    const disabled = data.getAll('disabled');
    const disabledCategories = data.getAll('disabled-category');
    if (branchIds.every(b => disabled.includes(b) || disabledCategories.includes(categoryFor(b))) ||
        disabledCategories.length === categories.length) {
      tell('Оставь хотя бы одну ветку для подбора.');
      return;
    }
    state = normalize({
      ...state, name: values.name, characterClass: values.class,
      maxMinutes: Number(values.minutes), difficulty: Number(values.difficulty),
      priorities: data.getAll('priority'), disabled, disabledCategories,
      base: Object.fromEntries(branchIds.map(b => [b, Number(values['base-' + b])])),
      goals: Object.fromEntries(branchIds.map(b => [b, Number(values['goal-' + b])])),
      daily: null
    });
    if (persist()) tell('Настройки сохранены.');
  }
  render();
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'import' || !e.target.files[0]) return;
  const input = e.target;
  try {
    const next = normalize(JSON.parse(await input.files[0].text()));
    if (!confirm('Заменить текущий профиль данными из файла?')) return;
    state = next;
    wordSession = {};
    if (persist()) tell('Профиль восстановлен.');
    render();
  } catch (error) {
    tell(error instanceof SyntaxError ? 'Не удалось прочитать JSON.' : error.message);
  } finally {
    input.value = '';
  }
});

addEventListener('hashchange', () => {
  if (location.hash === '#main') return;
  moreOpen = false;
  if (mission.open) mission.close();
  render();
  document.querySelector('#main').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
});
addEventListener('storage', event => {
  if (event.key !== 'stem.newgame.v1') return;
  state = load();
  if (mission.open) renderMission();
  render();
});
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ensureDaily(state)) { persist(); if (getRoute()[0] === 'home') render(); }
});
render();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => tell('Офлайн-режим пока недоступен.'));
}
