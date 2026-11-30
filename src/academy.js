import { dayKey, practiceFor, summary } from './state.js';

export const tenets = [
  ['attention', 'Я замечаю первую реакцию и сам выбираю, как ответить.'],
  ['action', 'Я превращаю знание в одно конкретное действие.'],
  ['discipline', 'Я укрепляю дисциплину посильными действиями.'],
  ['start', 'Я начинаю с шага, который могу сделать сегодня.'],
  ['word', 'Я говорю ясно и оставляю другому право выбора.'],
  ['recovery', 'Я включаю восстановление в свою дисциплину.']
];

const ranks = [
  ['Initiate', 'Посвящённый'],
  ['Acolyte', 'Аколит', ['xp', 65], ['branches', 4]],
  ['Apprentice', 'Ученик', ['xp', 160], ['trials', 7], ['days', 3], ['code', 1]],
  ['Adept', 'Адепт', ['xp', 340], ['branches', 6], ['complex', 1], ['notes', 2]],
  ['Lord', 'Лорд', ['xp', 620], ['unique', 18], ['branches', 8], ['days', 7]],
  ['Master', 'Мастер', ['xp', 1000], ['unique', 26], ['days', 14], ['complex', 3]],
  ['Darth', 'Дарт', ['xp', 1600], ['unique', 36], ['days', 21], ['complex', 5], ['notes', 8]]
];

const stages = [
  ['Посвящение', ['trials', 3], ['branches', 3], ['notes', 1], ['code', 1]],
  ['Формирование дисциплины', ['trials', 7], ['days', 3], ['vitality', 1], ['intelligence', 1], ['connection', 1]],
  ['Укрепление воли', ['trials', 12], ['courage', 2], ['complex', 1], ['priorities', 1]],
  ['Освоение архетипов', ['branches', 6], ['forms', 3], ['notes', 3]],
  ['Испытание автономности', ['unique', 20], ['days', 7], ['complex', 2]],
  ['Архитектор собственной силы', ['branches', 8], ['unique', 32], ['days', 14], ['complex', 4], ['notes', 6]]
];

const labels = {
  xp: 'Игровой XP', trials: 'Пройденные испытания', branches: 'Опробованные ветки',
  days: 'Дни с практикой', unique: 'Разные испытания', notes: 'Записи в летописи',
  code: 'Принципы личного кодекса', complex: 'Дни с испытаниями в 3 ветках',
  vitality: 'Испытания тела', intelligence: 'Интеллектуальные испытания',
  connection: 'Испытания общения', courage: 'Испытания инициативы',
  priorities: 'Приоритетные ветки', forms: 'Использованные учебные формы'
};

export function academyProgress(state) {
  const { total, totals } = summary(state);
  const days = new Map();
  const unique = new Set();
  for (const entry of state.history) {
    const day = dayKey(entry.at);
    if (!days.has(day)) days.set(day, new Set());
    days.get(day).add(practiceFor(entry.practice).branch);
    unique.add(entry.practice);
  }
  const values = {
    xp: total, trials: state.history.length,
    branches: Object.values(totals).filter(branch => branch.done).length,
    days: days.size, unique: unique.size, notes: state.journal.length, code: state.code.length,
    complex: [...days.values()].filter(branches => branches.size >= 3).length,
    vitality: totals.vitality.done, intelligence: totals.intelligence.done,
    connection: totals.connection.done, courage: totals.courage.done,
    priorities: state.priorities.length, forms: state.usedModes.length
  };
  const requirements = entries => entries.map(([key, target]) => ({
    id: key, label: labels[key], target, value: values[key], done: values[key] >= target
  }));
  const sequence = entries => {
    let blocked = false;
    return entries.map(entry => {
      const conditions = requirements(entry.conditions);
      const done = !blocked && conditions.every(condition => condition.done);
      const current = !blocked && !done;
      if (!done) blocked = true;
      return { ...entry, conditions, done, current };
    });
  };
  const ranked = sequence(ranks.map(([english, title, ...conditions]) => ({english,title,conditions})));
  return {
    rank: ranked.findLast(rank => rank.done),
    next: ranked.find(rank => rank.current),
    ranks: ranked,
    stages: sequence(stages.map(([title, ...conditions]) => ({title,conditions})))
  };
}
