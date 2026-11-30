import { dayKey, practiceFor, summary } from './practice-history.js';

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
  ['Master', 'Мастер', ['xp', 1000], ['unique', 26], ['days', 14], ['complex', 3]]
];

const stages = [
  ['initiation', 'Посвящение', ['trials', 3], ['branches', 3], ['notes', 1], ['code', 1]],
  ['discipline', 'Формирование дисциплины', ['trials', 7], ['days', 3], ['vitality', 1], ['intelligence', 1], ['connection', 1]],
  ['resolve', 'Укрепление воли', ['trials', 12], ['courage', 2], ['complex', 1], ['priorities', 1]],
  ['archetypes', 'Освоение архетипов', ['branches', 6], ['forms', 3], ['notes', 3]],
  ['autonomy', 'Испытание автономности', ['unique', 20], ['days', 7], ['complex', 2]],
  ['architect', 'Архитектор собственной силы', ['branches', 8], ['unique', 32], ['days', 14], ['complex', 4], ['notes', 6]]
];

const darthRequirements = [['xp', 1600], ['unique', 36], ['days', 21], ['complex', 5], ['notes', 8]];

const labels = {
  xp: 'XP за всё время', trials: 'Пройденные испытания', branches: 'Опробованные ветки',
  days: 'Дни с практикой', unique: 'Разные испытания', notes: 'Записи в летописи',
  code: 'Принципы личного кодекса', complex: 'Дни с испытаниями в 3 ветках',
  vitality: 'Испытания тела', intelligence: 'Интеллектуальные испытания',
  connection: 'Испытания общения', courage: 'Испытания инициативы',
  priorities: 'Приоритетные ветки', forms: 'Использованные учебные формы'
};

export function academyProgress(state, retained) {
  const { lifetime, totals } = summary(state);
  const days = new Map();
  const unique = new Set();
  for (const entry of state.history) {
    const day = dayKey(entry.at);
    if (!days.has(day)) days.set(day, new Set());
    days.get(day).add(practiceFor(entry.practice).branch);
    unique.add(entry.practice);
  }
  const values = {
    xp: lifetime, trials: state.history.length,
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
  const sequence = (entries, key) => {
    const indexOf = id => entries.findIndex(([entryId]) => entryId === id);
    const recorded = Math.max(indexOf(state.academy?.[key]), indexOf(retained?.[key]));
    let blocked = false;
    return entries.map(([id, title, ...rules], index) => {
      const conditions = requirements(rules);
      const done = index <= recorded || (!blocked && conditions.every(condition => condition.done));
      const current = !blocked && !done;
      if (!done) blocked = true;
      return { id, title, conditions, done, current };
    });
  };
  const ranked = sequence(ranks, 'rank');
  const available = ranked.at(-1).done;
  const conditions = requirements(darthRequirements);
  return {
    rank: ranked.findLast(rank => rank.done),
    next: ranked.find(rank => rank.current),
    ranks: ranked,
    stages: sequence(stages, 'stage'),
    darth: {
      available,
      conditions,
      done: available && (state.academy?.darth === true || retained?.darth === true ||
        conditions.every(condition => condition.done))
    }
  };
}

export function recordAcademyProgress(state, retained) {
  const progress = academyProgress(state, retained);
  state.academy = {
    rank: progress.rank.id,
    stage: progress.stages.findLast(stage => stage.done)?.id ?? null,
    darth: progress.darth.done
  };
  return progress;
}
