import { academyProgress } from '../src/academy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { branches } from '../src/branches.js';
import { practices } from '../src/practices.js';
import { articles } from '../src/knowledge.js';
import { insights } from '../src/insights.js';
import { archetypes, natal, aspects, fifthHouse } from '../src/natal.js';
import { dialogues, words } from '../src/trainer-content.js';
import { achievements, complete, ensureDaily, fresh, normalize, pickPractice, proficiency, review, summary } from '../src/state.js';

test('content minimums and cross-references', () => {
  assert.equal(Object.keys(branches).length, 8);
  assert.ok(practices.length >= 48);
  assert.ok(articles.length >= 20);
  assert.ok(insights.length >= 25);
  assert.ok(words.length >= 50);
  assert.ok(dialogues.length >= 5);
  assert.equal(new Set(practices.map(p => p.id)).size, practices.length);
  for (const p of practices) {
    assert.ok(branches[p.branch].skills.includes(p.skill));
    assert.ok(p.steps.length && p.minutes >= 3 && p.minutes <= 15);
    assert.ok(p.archetypes.every(id => archetypes.some(a => a.id === id)));
  }
  for (const a of articles) assert.ok(practices.some(p => p.id === a.practiceId));
  assert.equal(natal.length, 14);
  assert.equal(aspects.length, 7);
  assert.match(fifthHouse, /Стрельце/);
  assert.ok(natal.some(a => a.placement.includes('27°06′')));
  assert.ok(aspects.some(a => a.includes('0°01′')));
  for (const w of words) assert.ok(w.options.includes(w.ru) && w.cloze.includes('____'));
});

test('daily snapshot, filtered variety and eligible alternatives', () => {
  const s = fresh();
  assert.ok(ensureDaily(s));
  assert.equal(new Set(s.daily.ids).size, 5);
  assert.equal(ensureDaily(s), false);
  const p = pickPractice(s, { minutes: 5, tag: 'physical' });
  assert.ok(p.minutes <= 5 && p.tags.includes('physical'));
  s.recent.push(p.id);
  const next = pickPractice(s, { minutes: 5, tag: 'physical', exclude: p.id });
  assert.ok(next && next.id !== p.id);
  s.disabled = ['vitality'];
  assert.equal(pickPractice(s, { tag: 'physical' }), null);
});

test('completion, XP, journal and backups survive import without duplication', () => {
  const s = fresh();
  const p = practices.find(x => x.xp > 0);
  for (let i = 0; i < 15; i++) {
    const a = { id: p.id, session: 'done-' + i };
    s.active = a;
    assert.ok(complete(s, a, '6 повторений', 'Наблюдение'));
    assert.equal(complete(s, a), null);
  }
  const total = summary(s);
  assert.equal(total.done, 15);
  assert.ok(proficiency(total.total).level > 1);
  assert.ok(achievements(s).find(([name]) => name === 'FIRST STEP')[2]);
  const restored = normalize(JSON.parse(JSON.stringify(s)));
  assert.equal(restored.journal.length, 15);
  assert.equal(restored.history[0].metric, '6 повторений');
  assert.deepEqual(summary(restored), total);
  restored.xpSince[p.branch] = Date.now() + 100;
  assert.equal(summary(restored).total, 0);
  assert.equal(summary(restored).done, 15);
  assert.throws(() => normalize({ version: 2 }));
});

test('vocabulary repeats on a schedule', () => {
  const s = fresh();
  const id = words[0].id;
  review(s, id, true, 1000);
  assert.deepEqual(s.vocabulary[id], { box: 1, due: 14401000 });
  review(s, id, true, 14401000);
  assert.equal(s.vocabulary[id].box, 2);
  review(s, id, false, 2000);
  assert.deepEqual(s.vocabulary[id], { box: 0, due: 302000 });
});

test('Academy ranks require breadth as well as XP and accept old profiles', () => {
  const old = { ...fresh(), code: undefined, usedModes: undefined };
  const state = normalize(old);
  const first = practices[0];
  const at = new Date(2026, 10, 30, 12).getTime();
  for (let i = 0; i < 8; i++) state.history.push({ id: 'repeat-' + i, practice: first.id, at, xp: 30 });
  assert.equal(academyProgress(state).rank.english, 'Initiate');
  for (const b of ['intelligence', 'focus', 'connection']) {
    state.history.push({ id: b, practice: practices.find(p => p.branch === b).id, at, xp: 20 });
  }
  assert.equal(academyProgress(state).rank.english, 'Acolyte');
  assert.equal(academyProgress(state).stages[0].done, false);
  state.code.push({ id: 'rule', text: 'Мой принцип' });
  state.journal.push({ id: 'note', at, branch: '', body: 'Первая запись' });
  assert.equal(academyProgress(normalize(state)).stages[0].done, true);
  assert.equal(academyProgress(normalize(state)).stages[1].done, false);
});
