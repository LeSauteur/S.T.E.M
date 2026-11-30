import { branches } from './branches.js';
import { practices } from './practices.js';
import { words } from './trainer-content.js';
import { recordAcademyProgress } from './academy.js';
import { branchIds, dayKey, practiceFor, summary } from './practice-history.js';

export { branchIds, byId, dayKey, practiceFor, summary } from './practice-history.js';
export const categories = [...new Set(practices.map(p => p.category))];
export const categoryFor = branch => practices.find(p => p.branch === branch)?.category;
const practiceIds = new Set(practices.map(p => p.id));
const wordIds = new Set(words.map(w => w.id));
const storageKey = 'stem.newgame.v1';
export const proficiency = (xp, step = 100) => ({ level: Math.floor(xp / step) + 1, current: xp % step, step });
export const uid = () => crypto.randomUUID();
const values = (calc) => Object.fromEntries(branchIds.map(id => [id, calc(id)]));
const trim = (value, cap, fallback = '') => typeof value === 'string' ? value.slice(0, cap) : fallback;
const integer = (value, min, max, fallback = min) => Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : fallback;
const validTime = value => Number.isFinite(value) && value >= 0 && value < 8.64e15;
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const list = x => Array.isArray(x) ? x : [];
const knownBranches = x => [...new Set(list(x).filter(id => branchIds.includes(id)))];

export function fresh() {
  return {
    version: 1, name: 'THE ARCHITECT', characterClass: 'Архитектор-стратег', mode: '',
    maxMinutes: 15, difficulty: 3, priorities: [], disabled: [], disabledCategories: [], base: values(() => 1),
    goals: values(() => 0), xpSince: values(() => 0), history: [], journal: [],
    recent: [], daily: null, active: null, vocabulary: {}, project: false, code: [], usedModes: [],
    academy: { rank: 'Initiate', stage: null, darth: false }
  };
}

export function normalize(input) {
  if (!object(input) || input.version !== 1) throw new Error('Выбери резервную копию NEW GAME+ версии 1.');
  const s = fresh();
  s.name = trim(input.name, 48).trim() || s.name;
  s.characterClass = trim(input.characterClass, 72).trim() || s.characterClass;
  s.mode = trim(input.mode, 36);
  s.maxMinutes = integer(input.maxMinutes, 3, 15, 15);
  s.difficulty = integer(input.difficulty, 1, 3, 3);
  s.priorities = knownBranches(input.priorities);
  s.disabled = knownBranches(input.disabled);
  if (s.disabled.length === branchIds.length) s.disabled.pop();
  s.disabledCategories = [...new Set(list(input.disabledCategories).filter(c => categories.includes(c)))];
  if (branchIds.every(b => s.disabled.includes(b) || s.disabledCategories.includes(categoryFor(b)))) s.disabledCategories = [];
  s.base = values(id => integer(input.base?.[id], 1, 99));
  s.goals = values(id => integer(input.goals?.[id], 0, 999));
  s.xpSince = values(id => validTime(input.xpSince?.[id]) ? input.xpSince[id] : 0);
  const ids = new Set();
  s.history = list(input.history).filter(h => object(h) && validTime(h.at) && practiceIds.has(h.practice) && typeof h.id === 'string' && !ids.has(h.id) && ids.add(h.id)).map(h => ({
    id: h.id, practice: h.practice, at: h.at, xp: integer(h.xp, 0, 500), metric: trim(h.metric, 180)
  })).sort((a, b) => a.at - b.at);
  s.journal = list(input.journal).filter(j => object(j) && validTime(j.at) && typeof j.id === 'string').map(j => ({
    id: j.id, at: j.at, branch: branchIds.includes(j.branch) ? j.branch : '', body: trim(j.body, 3000)
  })).filter(j => j.body.trim());
  s.recent = list(input.recent).filter(id => practiceIds.has(id)).slice(-14);
  if (object(input.daily) && typeof input.daily.day === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(input.daily.day) && Array.isArray(input.daily.ids) && input.daily.ids.length === 5) {
    s.daily = { day: input.daily.day, ids: input.daily.ids.map(id => practiceIds.has(id) ? id : null) };
  }
  const a = input.active;
  if (object(a) && practiceIds.has(a.id) && typeof a.session === 'string' && validTime(a.started)) {
    s.active = { id: a.id, session: a.session, started: a.started, left: integer(a.left, 0, 900000), ends: validTime(a.ends) ? a.ends : 0 };
  }
  if (object(input.vocabulary)) {
    for (const [id, card] of Object.entries(input.vocabulary)) {
      if (!wordIds.has(id) || !object(card) || !validTime(card.due)) continue;
      s.vocabulary[id] = { due: card.due, box: integer(card.box, 0, 5) };
    }
  }
  s.project = input.project === true;
  const principles = new Map();
  for (const entry of list(input.code).slice(0, 40)) {
    const id = trim(entry?.id, 64);
    const text = trim(entry?.text, 240).trim();
    if (id && text && !principles.has(text)) principles.set(text, { id, text });
  }
  s.code = [...principles.values()].filter((entry, i, all) => all.findIndex(item => item.id === entry.id) === i);
  const modes = ['strategist', 'negotiator', 'explorer', 'athlete', 'performer', 'creator'];
  s.usedModes = [...new Set([...list(input.usedModes), s.mode].filter(mode => modes.includes(mode)))];
  if (object(input.academy)) s.academy = input.academy;
  recordAcademyProgress(s);
  return s;
}

function storedProfile() {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

function writeProfile(profile) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function load() {
  const stored = storedProfile();
  if (!stored) return fresh();
  try {
    const s = normalize(stored);
    if (s.academy.rank !== stored.academy?.rank || s.academy.stage !== stored.academy?.stage ||
        s.academy.darth !== stored.academy?.darth) {
      writeProfile({ ...stored, academy: s.academy });
    }
    return s;
  } catch {
    return fresh();
  }
}

export function save(s) {
  // A restore or a save from another tab can carry an older Academy record.
  recordAcademyProgress(s, storedProfile()?.academy);
  return writeProfile(s);
}

export function pickPractice(s, filters = {}, source = practices) {
  const base = source.filter(p => !s.disabled.includes(p.branch) && !s.disabledCategories.includes(p.category)
    && p.difficulty <= s.difficulty && p.minutes <= (filters.minutes ?? s.maxMinutes)
    && (!filters.tag || p.tags.includes(filters.tag))
    && (!filters.branch || p.branch === filters.branch)
    && p.id !== filters.exclude);
  if (!base.length) return null;
  const recent = [...s.history.slice(-7).map(h => h.practice), ...s.recent.slice(-7)];
  const freshOptions = base.filter(p => !recent.includes(p.id));
  const eligible = freshOptions.length ? freshOptions : [...base].sort(
    (a, b) => recent.lastIndexOf(a.id) - recent.lastIndexOf(b.id)
  ).slice(0, Math.ceil(base.length / 2));
  const weighted = [...eligible, ...eligible.filter(p => s.priorities.includes(p.branch))];
  return weighted[Math.floor(Math.random() * weighted.length)];
}

export const dailySlots = [['intelligence'], ['vitality'], ['focus'], ['curiosity', 'courage', 'awareness'], ['play', 'connection']];
export function replaceDaily(s, index) {
  const ids = s.daily.ids;
  const candidates = practices.filter(p => dailySlots[index].includes(p.branch) && !ids.includes(p.id));
  const chosen = pickPractice(s, {}, candidates);
  if (chosen || !ids[index] || s.disabled.includes(practiceFor(ids[index])?.branch)) {
    ids[index] = chosen?.id || null;
  }
  return chosen;
}
export function ensureDaily(s) {
  const today = dayKey();
  if (s.daily?.day === today) return false;
  if (s.daily) s.recent = [...s.recent, ...s.daily.ids.filter(Boolean)].slice(-14);
  s.daily = { day: today, ids: dailySlots.map(() => null) };
  dailySlots.forEach((_, i) => replaceDaily(s, i));
  return true;
}

export function complete(s, active, metric = '', body = '', now = Date.now()) {
  const p = practiceFor(active?.id);
  if (!p || s.active?.session !== active.session || s.history.some(h => h.id === active.session)) return null;
  const skillSeen = s.history.some(h => {
    const done = practiceFor(h.practice);
    return done.branch === p.branch && done.skill === p.skill;
  });
  const xp = p.xp ? p.xp + (skillSeen ? 0 : 5) + (p.difficulty - 1) * 3 : 0;
  const item = { id: active.session, practice: p.id, at: now, xp, metric: trim(metric, 180).trim() };
  s.history.push(item);
  if (body.trim()) s.journal.push({ id: uid(), at: now, branch: p.branch, body: trim(body, 3000).trim() });
  s.active = null;
  return item;
}

export function achievements(s) {
  const { totals, done } = summary(s);
  const counts = new Map();
  for (const h of s.history) {
    const day = dayKey(h.at);
    if (!counts.has(day)) counts.set(day, new Set());
    counts.get(day).add(practiceFor(h.practice).branch);
  }
  const skills = Object.values(totals).reduce((sum, stat) => sum + stat.skills.size, 0);
  const learned = Object.values(s.vocabulary).filter(w => w.box >= 2).length;
  const badges = ['ATHLETE', 'ANALYST', 'FOCUS', 'OBSERVER', 'RESEARCHER', 'INITIATOR', 'MEDIATOR', 'IMPROVISER'];
  return [
    ['FIRST STEP', 'Заверши первую практику', done >= 1],
    ...branchIds.map((id, i) => [badges[i], '10 практик в ' + branches[id].name, totals[id].done >= 10]),
    ['POLYGLOT', 'Верно воспроизведи 50 слов повторно', learned >= 50],
    ['CREATOR', 'Отметь завершение собственного проекта', s.project],
    ['EXPLORER', 'Попробуй 5 разных навыков', skills >= 5],
    ['REINVENTION', 'В один день выполни практики в 4 разных ветках', [...counts.values()].some(set => set.size >= 4)],
    ['FIELD NOTES', 'Оставь 5 записей в журнале', s.journal.length >= 5],
    ['ALL-ROUND', 'Выполни практику в каждой из 8 веток', Object.values(totals).every(stat => stat.done)]
  ];
}

export function review(s, id, correct, now = Date.now()) {
  const previous = s.vocabulary[id]?.box || 0;
  const box = correct ? Math.min(5, previous + 1) : 0;
  const hours = [1 / 12, 4, 24, 72, 168, 336][box];
  s.vocabulary[id] = { box, due: now + hours * 3600000 };
}
