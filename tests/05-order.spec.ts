import { test, expect } from '@playwright/test';

import { resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
    await resetWorkspace(request);
});

test('TC-05. Оформление заказа без скидки', async ({ page }) => {
    await page.goto('https://testing.mtuci.tech/');

    // Авторизация
    await page.getByRole('textbox', { name: 'ФИО' }).fill(process.env.STUD_NAME!);
    await page.getByRole('textbox', { name: 'Группа' }).fill(process.env.STUD_GROUP!);
    await page.getByRole('button', { name: 'Войти в магазин' }).click();

    const cart = page.getByRole('link', { name: 'Корзина' });
    const catalog = page.getByRole('link', { name: 'Каталог', exact: true });

    // Очистка корзины
    await cart.click();
    const remove = page.getByRole('button', { name: /^Удалить:/ });

    while (await remove.count() > 0) {
        const count = await remove.count();
        await remove.first().click();
        await expect(remove).toHaveCount(count - 1);
    }

    // Добавление одной лампы и двух кабелей
    await catalog.click();
    await page.getByRole('button', { name: 'В корзину: Настольная лампа' }).click();
    await page.getByRole('button', { name: 'В корзину: Кабель' }).click();
    await cart.click();

    const cableQty = page.getByRole('spinbutton', { name: 'Количество: Кабель' });
    await cableQty.fill('2');
    await page.getByTestId('cart-item-p09')
        .getByRole('button', { name: 'Обновить' }).click();

    // Проверка пересчёта стоимости
    await expect(cableQty).toHaveValue('2');
    await expect.soft(page.getByText('2 100,00 ₽', { exact: true })).toBeVisible();

    // Повторный переход в корзину
    await catalog.click();
    await cart.click();

    await expect(page.getByText('2 100,00 ₽', { exact: true })).toBeVisible();

    // Оформление заказа
    await page.getByRole('textbox', { name: 'Имя получателя' })
        .fill(process.env.STUD_NAME!);
    await page.getByRole('textbox', { name: 'Адрес доставки' })
        .fill('Москва, ул. Пушкина, д. 10');
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    // Проверка состава и стоимости заказа
    await expect(page.getByText('Заказ успешно оформлен')).toBeVisible();

    for (const value of [
        'Настольная лампа',
        'Кабель',
        '1 шт. × 1 000,00 ₽',
        '2 шт. × 400,00 ₽',
        '800,00 ₽',
        '1 800,00 ₽',
        '300,00 ₽',
        '2 100,00 ₽'
    ]) {
        await expect.soft(page.getByText(value, { exact: true })).toBeVisible();
    }

    // Отсутствие скидки подтверждается итоговой стоимостью:
    // 1800 + 300 = 2100 рублей
    await expect.soft(page.getByText('2 100,00 ₽', { exact: true })).toBeVisible();

    // Проверка появления заказа в истории
    const orderPath = new URL(page.url()).pathname;
    await page.getByRole('link', { name: 'Мои заказы' }).click();
    await expect(page.locator(`a[href="${orderPath}"]`)).toBeVisible();

    // Проверка очистки корзины
    await cart.click();
    await expect(remove).toHaveCount(0);
});