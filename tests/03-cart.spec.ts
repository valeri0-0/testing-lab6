import { test, expect } from '@playwright/test';

import { resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
    await resetWorkspace(request);
});

test('TC-03. Изменение количества товаров в корзине', async ({ page }) => {
    // Авторизация
    await page.goto('https://testing.mtuci.tech/');
    await page.getByRole('textbox', { name: 'ФИО' }).fill(process.env.STUD_NAME!);
    await page.getByRole('textbox', { name: 'Группа' }).fill(process.env.STUD_GROUP!);
    await page.getByRole('button', { name: 'Войти в магазин' }).click();

    const cart = page.getByRole('link', { name: 'Корзина' });
    const catalog = page.getByRole('link', { name: 'Каталог', exact: true });
    const items = page.getByTestId(/^cart-item-/);
    const lamp = page.getByTestId('cart-item-p02');
    const cable = page.getByTestId('cart-item-p09');

    const lampQty = page.getByRole('spinbutton', { name: 'Количество: Настольная лампа' });
    const cableQty = page.getByRole('spinbutton', { name: 'Количество: Кабель' });

    // Очистка корзины перед тестированием
    await cart.click();
    while (await items.count() > 0) {
        const count = await items.count();
        await items.first().getByText('Удалить', { exact: true }).click();
        await expect(items).toHaveCount(count - 1);
    }

    // Добавление лампы
    await catalog.click();
    await page.getByRole('button', { name: 'В корзину: Настольная лампа' }).click();
    await cart.click();

    await expect.soft(lampQty).toHaveValue('1');
    await expect.soft(page.getByText('1 300,00 ₽', { exact: true })).toBeVisible();

    // Увеличение количества ламп до двух
    await lampQty.fill('2');
    await lamp.getByRole('button', { name: 'Обновить' }).click();

    await expect.soft(lampQty).toHaveValue('2');
    await expect.soft(lamp.getByText('2 000,00 ₽', { exact: true })).toBeVisible();
    await expect.soft(page.getByText('2 300,00 ₽', { exact: true })).toBeVisible();

    // Добавление кабеля
    await catalog.click();
    await page.getByRole('button', { name: 'В корзину: Кабель' }).click();
    await cart.click();

    await expect.soft(items).toHaveCount(2);
    await expect.soft(lampQty).toHaveValue('2');
    await expect.soft(cableQty).toHaveValue('1');
    await expect.soft(page.getByText('2 700,00 ₽', { exact: true })).toBeVisible();

    // Уменьшение количества ламп до одной
    await lampQty.fill('1');
    await lamp.getByRole('button', { name: 'Обновить' }).click();

    // Проверка состояния корзины
    const checkCart = async () => {
        await expect.soft(items).toHaveCount(2);
        await expect.soft(lampQty).toHaveValue('1');
        await expect.soft(cableQty).toHaveValue('1');
        await expect.soft(lamp.getByText('1 000,00 ₽', { exact: true })).toBeVisible();
        await expect.soft(cable.getByText('400,00 ₽', { exact: true })).toBeVisible();
        await expect.soft(page.getByText('1 400,00 ₽', { exact: true })).toBeVisible();
        await expect.soft(page.getByText('1 700,00 ₽', { exact: true })).toBeVisible();
    };

    // Проверка сразу после изменения количества
    await checkCart();

    // Повторное открытие корзины и проверка сохранения данных
    await catalog.click();
    await cart.click();
    await checkCart();
});