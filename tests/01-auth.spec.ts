import { test, expect } from '@playwright/test';

import { resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
    await resetWorkspace(request);
});

test('TC-01. Вход в магазин и выход из аккаунта', async ({ page }) => {
    const fullName = process.env.STUD_NAME!;
    const group = process.env.STUD_GROUP!;

  // Открытие страницы магазина
  await page.goto('https://testing.mtuci.tech/');

  // Проверка наличия формы входа
  await expect(page.getByPlaceholder('Иванов Иван Иванович')).toBeVisible();
  await expect(page.getByPlaceholder('БВТ2301')).toBeVisible();

  // Заполнение формы авторизации
  await page.getByPlaceholder('Иванов Иван Иванович').fill(fullName);
  await page.getByPlaceholder('БВТ2301').fill(group);

  // Вход в магазин
  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  // Проверка ФИО и группы
  await expect(page.getByText(fullName, { exact: true })).toBeVisible();
  await expect(page.getByText('НЕВЕРНАЯ_ГРУППА', { exact: true })).toBeVisible();

  // Выход из аккаунта
  await page.getByText('Выйти', { exact: true }).click();

  // Проверка повторного отображения формы входа
  await expect(page.getByPlaceholder('Иванов Иван Иванович')).toBeVisible();
  await expect(page.getByPlaceholder('БВТ2301')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Войти в магазин' })).toBeVisible();
});