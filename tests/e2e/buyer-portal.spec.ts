import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const spaces = (value: string | null) => (value ?? '').replace(/[\u00a0\u202f]/g, ' ');

/** Собирает ошибки консоли и неудачные загрузки ресурсов. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  return errors;
}

/** Видимые строки позиций: таблица на компьютере, карточки на телефоне. */
function positions(page: Page) {
  return page.locator('[data-testid="position-row"]:visible, [data-testid="position-card"]:visible');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('открывается заявка №853933 без ошибок в консоли', async ({ page }) => {
  const errors = watchErrors(page);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Заявка №853933');
  await expect(page.getByTestId('processing-status')).toHaveText('Подбор товаров');
  await expect(page.getByTestId('payment-status')).toHaveText('Не оплачено');
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});

test('показаны все 10 позиций и итог 131 786 ₽', async ({ page }) => {
  await expect(positions(page)).toHaveCount(10);
  expect(spaces(await page.getByTestId('order-total').textContent())).toBe('131 786 ₽');
  const pending = page.locator('[data-status="pending"]:visible');
  await expect(pending).toHaveCount(1);
  await expect(pending).toContainText('Тройник DN160/110 45°');
  await expect(pending).toContainText('Не рассчитано');
  expect(spaces(await pending.textContent())).not.toMatch(/(^|\s)0 ₽/);
});

test('фильтры и поиск работают и не меняют итог', async ({ page }) => {
  await page.getByTestId('filter-pending').click();
  await expect(positions(page)).toHaveCount(1);
  await page.getByTestId('filter-matched').click();
  await expect(positions(page)).toHaveCount(9);
  await page.getByTestId('filter-all').click();
  await page.getByPlaceholder('Наименование или артикул').fill('sinikon');
  await expect(positions(page)).toHaveCount(1);
  await page.getByPlaceholder('Наименование или артикул').fill('такого нет');
  await expect(page.getByTestId('positions-empty')).toBeVisible();
  expect(spaces(await page.getByTestId('order-total').textContent())).toBe('131 786 ₽');
  await page.getByRole('button', { name: 'Сбросить поиск и фильтр' }).click();
  await expect(positions(page)).toHaveCount(10);
});

test('скачивается настоящий PDF-счёт', async ({ page }) => {
  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('invoice-download').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('Учебный счёт DEMO-853933 к заявке 853933.pdf');
  const path = await download.path();
  const bytes = readFileSync(path);
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(10_000);
});

test('PDF доступен по прямой ссылке', async ({ request }) => {
  const response = await request.get('/materials/invoice-demo.pdf');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('application/pdf');
});

test('предпросмотр счёта открывается и закрывается', async ({ page }) => {
  await page.getByTestId('invoice-preview-open').click();
  const dialog = page.getByRole('dialog', { name: /DEMO-853933/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Закрыть предпросмотр' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId('invoice-preview-open')).toBeFocused();
});

test('копирование реквизитов показывает уведомление', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Права на буфер обмена выдаются только в Chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Скопировать: ИНН' }).click();
  await expect(page.getByTestId('toast')).toHaveText('Скопировано: ИНН');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('0000000000');
});

test('переключение демо-состояний и возврат к исходному', async ({ page }) => {
  await page.getByTestId('scenario-A').click();
  await expect(page.getByTestId('order-total')).toHaveText('Не рассчитана');
  await expect(page.getByTestId('invoice-missing')).toBeVisible();

  await page.getByTestId('scenario-C').click();
  expect(spaces(await page.getByTestId('order-total').textContent())).toBe('138 386 ₽');
  await expect(page.getByTestId('invoice-number')).toHaveText('DEMO-853933-2');
  await expect(page.getByTestId('invoice-outdated-note')).toBeVisible();

  await page.getByTestId('scenario-D').click();
  await expect(page.getByTestId('processing-status')).toHaveText('Обработка завершена');
  await expect(page.getByTestId('payment-status')).toHaveText('Оплачено');

  await page.getByRole('button', { name: 'Вернуть исходное состояние' }).click();
  await expect(page.getByTestId('processing-status')).toHaveText('Подбор товаров');
  expect(spaces(await page.getByTestId('order-total').textContent())).toBe('131 786 ₽');
});

test('нет горизонтального переполнения страницы', async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `ширина ${width}px`).toBeLessThanOrEqual(0);
  }
});

test('на телефоне позиции показаны карточками', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Только для мобильного проекта');
  await expect(page.getByTestId('positions-cards')).toBeVisible();
  await expect(page.getByTestId('positions-table')).toBeHidden();
  await expect(page.getByTestId('invoice-download')).toBeVisible();
});

test('скриншоты для визуального контроля', async ({ page }, testInfo) => {
  const project = testInfo.project.name;
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: `test-results/screens/${project}-B.png`, fullPage: true });
  for (const id of ['A', 'C', 'D']) {
    await page.getByTestId(`scenario-${id}`).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `test-results/screens/${project}-${id}.png`, fullPage: true });
  }
  await page.getByRole('button', { name: 'Вернуть исходное состояние' }).click();
  await page.getByTestId('invoice-preview-open').click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `test-results/screens/${project}-invoice-preview.png` });
});
