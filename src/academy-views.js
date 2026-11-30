import { tenets } from './academy.js';

const escape = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function conditionList(conditions, recorded = false) {
  return '<ul class="clean-list rank-conditions">' + conditions.map(item =>
    '<li><span>' + item.label + '</span><strong class="' + (recorded || item.done ? 'met' : '') + '">' +
    (recorded ? item.target : Math.min(item.value, item.target)) + ' / ' + item.target + '</strong></li>'
  ).join('') + '</ul>';
}

export function rankPanel(academy, full = false) {
  const next = academy.next;
  const completed = academy.ranks.filter(rank => rank.done).length;
  const detail = next ? '<p class="rank-next">Следующий ранг · ' + next.title + '</p>' + conditionList(next.conditions) :
    '<p>Все ранги открыты.</p>';
  const title = academy.darth.available ? '<p class="rank-next">Особый титул · Darth</p>' +
    (academy.darth.done ? '<p class="overline">Титул присвоен</p>' : conditionList(academy.darth.conditions)) : '';
  return '<section class="panel rank-panel"><div class="section-heading"><h2>Ранг Академии</h2><span class="overline">' +
    academy.rank.id + '</span></div><p class="rank-title">' + academy.rank.title + '</p>' +
    '<progress value="' + completed + '" max="' + academy.ranks.length + '" aria-label="Открытые ранги"></progress>' + detail + title +
    (full ? '<details class="rank-all"><summary>Все ранги</summary><ol class="clean-list">' +
      academy.ranks.map(rank => '<li><span>' + rank.title + '</span><small>' +
        (rank.done ? 'Открыт' : rank.current ? 'Следующий' : 'Предстоит') + '</small></li>').join('') +
      '</ol></details>' : '<a href="#profile">Профиль адепта</a>') + '</section>';
}

export function pathPanel(academy, full = false) {
  const completed = academy.stages.filter(stage => stage.done).length;
  const current = academy.stages.find(stage => stage.current);
  return '<section class="panel path-panel"><div class="section-heading"><h2>Путь ученика</h2><span class="overline">' +
    completed + ' / ' + academy.stages.length + '</span></div><progress value="' + completed + '" max="' +
    academy.stages.length + '" aria-label="Этапы пути ученика"></progress>' +
    (full ? '<div class="path-stages">' + academy.stages.map(stage =>
      '<details' + (stage.current ? ' open' : '') + '><summary>' + stage.title + '<small>' +
      (stage.done ? 'Пройден' : stage.current ? 'Текущий этап' : 'Предстоит') + '</small></summary>' +
      conditionList(stage.conditions, stage.done) + '</details>').join('') + '</div>' :
      (current ? '<h3>' + current.title + '</h3>' + conditionList(current.conditions) : '<p>Путь завершён.</p>') +
      '<a href="#profile">Все этапы</a>') + '</section>';
}

export function codexPage(state) {
  return '<header class="lead"><span class="overline">АКАДЕМИЯ</span><h1>Мой кодекс</h1><p>Сохрани принципы, по которым хочешь действовать.</p></header>' +
    '<div class="detail-grid"><section class="panel"><h2>Личные принципы</h2>' +
    (state.code.length ? '<ol class="codex-list">' + state.code.map(item => '<li><span>' + escape(item.text) + '</span>' +
      '<button type="button" class="button secondary" data-action="remove-principle" data-value="' +
      escape(item.id) + '" aria-label="Убрать принцип">Убрать</button></li>').join('') + '</ol>' :
      '<p class="muted">Добавь первый принцип из списка или сформулируй свой.</p>') +
    '<form id="codex-add" class="stack"><label>Свой принцип<textarea rows="2" name="principle" maxlength="240" required></textarea></label>' +
    '<button class="button primary">Добавить принцип</button></form></section>' +
    '<section class="panel"><h2>Принципы Академии</h2><ul class="codex-list">' + tenets.map(([id,text]) => {
      const added = state.code.some(item => item.text === text);
      return '<li><span>' + escape(text) + '</span><button class="button secondary" data-action="add-tenet" data-value="' + id + '"' +
        (added ? ' disabled' : '') + '>' + (added ? 'В кодексе' : 'Принять') + '</button></li>';
    }).join('') + '</ul></section></div>';
}
