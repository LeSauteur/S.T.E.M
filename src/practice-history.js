import { branches } from './branches.js';
import { practices } from './practices.js';

export const branchIds = Object.keys(branches);
export const byId = new Map(practices.map(p => [p.id, p]));
export const practiceFor = id => byId.get(id);

export const dayKey = (now = Date.now()) => {
  const d = new Date(now);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x, i) => String(x).padStart(i ? 2 : 4, '0')).join('-');
};

export function summary(s, history = s.history) {
  const totals = Object.fromEntries(branchIds.map(id => [id, { xp: 0, done: 0, skills: new Set() }]));
  let total = 0;
  let lifetime = 0;
  for (const h of history) {
    const p = practiceFor(h.practice);
    const stat = totals[p.branch];
    stat.done += 1;
    stat.skills.add(p.skill);
    lifetime += h.xp;
    if (h.at >= s.xpSince[p.branch]) {
      total += h.xp;
      stat.xp += h.xp;
    }
  }
  return { total, lifetime, totals, done: history.length };
}
