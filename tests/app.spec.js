import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { dayKey, fresh } from '../src/state.js';

const root = '/S.T.E.M/';
const heading = name => ({ name, exact: true });
for (const [width, height] of [[360,800], [390,844], [430,932], [1440,900]]) {
  test('layout and navigation at ' + width + '×' + height, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({ width, height });
    await page.goto(root);
    await expect(page.getByRole('heading', heading('Зал Посвящения'))).toBeVisible();
    await expect(page.getByRole('button', { name: 'Мне скучно. Дай испытание' })).toBeVisible();
    const sections = [
      ['home','Зал Посвящения'], ['skills','Путь Силы'], ['skills/focus','Внимание и концентрация'],
      ['lab','Испытания Академии'], ['lab/english','Английский'], ['lab/dialogues','Симуляции диалогов'],
      ['journal','Летопись Пути'], ['profile','THE ARCHITECT'], ['stats','Хроники Развития'],
      ['knowledge','Архив Голокронов'], ['natal','Натальный Голокрон'], ['settings','Настройки Архива'], ['codex','Мой кодекс']
    ];
    for (const [hash,name] of sections) {
      await page.evaluate(value => { location.hash = value; }, hash);
      await expect(page.getByRole('heading', heading(name))).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    if (width < 500) {
      await page.getByRole('button', { name: 'Ещё' }).click();
      await page.getByRole('link', { name: 'Профиль Адепта', exact: true }).click();
      await expect(page.getByRole('heading', heading('THE ARCHITECT'))).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('quick practice, reroll, persisted timer, awards, journal and offline', async ({ page, context }) => {
  await page.goto(root);
  await expect(page.getByRole('heading', heading('Зал Посвящения'))).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'У меня есть 5 минут' }).click();
  await expect(dialog.getByText(/[345] мин ·/)).toBeVisible();
  const first = await dialog.getByRole('heading', { level: 2 }).innerText();
  await dialog.getByRole('button', { name: 'Другое испытание' }).click();
  await expect(dialog.getByRole('heading', { level: 2 })).not.toHaveText(first);
  await dialog.getByRole('button', { name: 'Начать испытание' }).click();
  await expect(dialog.locator('#timer')).toHaveText(/^[0-9]{2}:[0-9]{2}$/);
  await dialog.getByRole('button', { name: 'Пауза' }).click();
  const paused = await dialog.locator('#timer').innerText();
  await page.reload();
  await page.getByRole('button', { name: 'Продолжить испытание' }).click();
  await expect(dialog.locator('#timer')).toHaveText(paused);
  await dialog.getByRole('button', { name: 'Продолжить таймер' }).click();
  await expect(dialog.getByRole('button', { name: 'Пауза' })).toBeVisible();
  await dialog.getByRole('textbox', { name: 'Измеримый результат' }).fill('6 повторений');
  await dialog.getByRole('textbox', { name: 'Заметка в журнал' }).fill('Проверка журнала');
  await dialog.getByRole('button', { name: 'Отметить прохождение' }).click();
  await expect(page.getByText(/Испытание пройдено · \+\d+ XP/)).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', heading('Зал Посвящения'))).toBeVisible();
  await page.getByRole('link', { name: 'Летопись Пути', exact: true }).click();
  await expect(page.getByText('Проверка журнала')).toBeVisible();
  await page.evaluate(() => { location.hash = '#stats'; });
  await expect(page.getByText('6 повторений')).toBeVisible();
  const manifest = await page.evaluate(async () => (await (await fetch('./manifest.webmanifest')).json()));
  expect(manifest).toMatchObject({ display: 'standalone', start_url: './' });
  for (const asset of manifest.icons) expect(await page.evaluate(async src => (await fetch(src)).ok, asset.src)).toBe(true);
});

test('lab filters, knowledge links, dialogue and local import/export', async ({ page }) => {
  await page.goto(root + '#lab');
  await page.getByLabel('Ветка').selectOption('intelligence');
  await page.getByRole('button', { name: 'Найти' }).click();
  await expect(page.getByText('Найдено 6', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Английский', exact: true }).click();
  await page.getByRole('button', { name: 'Начать' }).click();
  await page.locator('.reading .actions button').first().click();
  await expect(page.locator('.reading [role=status]')).toBeVisible();
  await page.evaluate(() => { location.hash = '#lab/dialogues'; });
  await page.locator('.reading .stack button').first().click();
  await expect(page.locator('.feedback')).toBeVisible();
  await page.evaluate(() => { location.hash = '#knowledge/flow'; });
  await expect(page.getByRole('button', { name: 'Открыть упражнение' })).toBeVisible();
  await page.evaluate(() => { location.hash = '#settings'; });
  await page.getByLabel('Имя персонажа').fill('АРХИТЕКТОР');
  await page.getByRole('button', { name: 'Сохранить настройки' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Экспорт JSON' }).click();
  const file = await (await downloadPromise).path();
  await page.getByLabel('Имя персонажа').fill('ДРУГОЙ');
  await page.getByRole('button', { name: 'Сохранить настройки' }).click();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#import').setInputFiles(file);
  await expect(page.getByLabel('Имя персонажа')).toHaveValue('АРХИТЕКТОР');
  await page.evaluate(() => { location.hash = '#codex'; });
  await page.getByRole('button', { name: 'Принять' }).first().click();
  await page.getByLabel('Свой принцип').fill('Сначала проверяю на малом примере.');
  await page.getByRole('button', { name: 'Добавить принцип' }).click();
  await page.reload();
  await expect(page.getByText('Сначала проверяю на малом примере.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'В кодексе' })).toBeDisabled();
  await page.getByText('Сначала проверяю на малом примере.').locator('..').getByRole('button', { name: 'Убрать принцип' }).click();
  await expect(page.getByText('Сначала проверяю на малом примере.')).toHaveCount(0);
  await page.evaluate(() => { location.hash = '#knowledge'; });
  await page.getByRole('link', { name: /Голокрон дисциплины/ }).click();
  await expect(page.getByRole('heading', { name: 'Голокрон дисциплины' })).toBeVisible();
});

test('earned Academy rank and stage survive XP reset, code removal, reload and backup restore', async ({ page, context }) => {
  const { academy, ...legacy } = fresh();
  const at = Date.now();
  legacy.name = 'ТЕСТОВЫЙ АДЕПТ';
  legacy.code = [{ id: 'first-rule', text: 'Проверяю выводы действием' }];
  legacy.journal = [{ id: 'first-note', at, branch: 'vitality', body: 'Запись до обновления' }];
  legacy.priorities = ['focus'];
  legacy.vocabulary = { notice: { due: at, box: 2 } };
  legacy.daily = { day: dayKey(at), ids: ['cause-map', 'chair-rise', 'single-object', 'prediction-log', 'listen-back'] };
  legacy.history = ['chair-rise', 'cause-map', 'chair-rise', 'single-object', 'chair-rise', 'listen-back']
    .map((practice, i) => ({ id: 'previous-' + i, practice, at: at - (i % 3) * 86400000, xp: 25, metric: '' }))
    .sort((a,b) => a.at - b.at);

  const importProfile = async (tab, file) => {
    tab.once('dialog', dialog => dialog.accept());
    await tab.locator('#import').setInputFiles(file);
    await expect(tab.getByLabel('Имя персонажа')).toHaveValue(legacy.name);
  };
  const go = (tab, hash) => tab.evaluate(value => { location.hash = value; }, hash);
  const legacyFile = { name: 'legacy.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(legacy)) };
  await page.goto(root + '#settings');
  await importProfile(page, legacyFile);
  await go(page, '#profile');
  await expect(page.locator('.rank-title')).toHaveText('Аколит');
  await expect(page.locator('.path-stages summary').filter({ hasText: 'Посвящение' })).toContainText('Пройден');

  await go(page, '#skills/vitality');
  await page.locator('.practice-card').filter({ hasText: 'Подъём со стула' }).getByRole('button', { name: 'Открыть испытание' }).click();
  await page.getByRole('button', { name: 'Начать испытание' }).click();
  await page.getByRole('button', { name: 'Отметить прохождение' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Ранг: Ученик' })).toBeVisible();

  await go(page, '#settings');
  page.once('dialog', dialog => dialog.accept());
  await page.locator('fieldset').filter({ hasText: 'VITALITY' }).getByRole('button', { name: 'Сбросить XP' }).click();
  await go(page, '#codex');
  await page.getByRole('button', { name: 'Убрать принцип' }).click();
  await go(page, '#profile');
  await page.reload();
  await expect(page.locator('.rank-title')).toHaveText('Ученик');
  await expect(page.locator('.path-stages summary').filter({ hasText: 'Посвящение' })).toContainText('Пройден');
  await expect(page.locator('.metrics .panel').filter({ hasText: 'Игровой опыт' })).toHaveText('75Игровой опыт');

  await go(page, '#settings');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Экспорт JSON' }).click();
  const file = await (await downloadPromise).path();
  const backup = JSON.parse(await readFile(file, 'utf8'));
  expect(backup.academy).toEqual({ rank: 'Apprentice', stage: 'discipline', darth: false });
  expect(backup.history).toHaveLength(7);
  expect(backup.history.slice(0, 6)).toEqual(legacy.history);
  expect(backup.journal).toEqual(legacy.journal);
  expect(backup.priorities).toEqual(legacy.priorities);
  expect(backup.vocabulary).toEqual(legacy.vocabulary);
  expect(backup.daily).toEqual(legacy.daily);
  expect(backup.code).toEqual([]);
  expect(backup.xpSince.vitality).toBeGreaterThan(at);

  const cleanContext = await context.browser().newContext();
  try {
    const restored = await cleanContext.newPage();
    await restored.goto(new URL(root + '#settings', page.url()).href);
    await importProfile(restored, file);
    await go(restored, '#profile');
    await expect(restored.locator('.rank-title')).toHaveText('Ученик');
    await expect(restored.locator('.path-stages summary').filter({ hasText: 'Посвящение' })).toContainText('Пройден');
  } finally {
    await cleanContext.close();
  }

  await importProfile(page, legacyFile);
  await go(page, '#profile');
  await expect(page.locator('.rank-title')).toHaveText('Ученик');
});
