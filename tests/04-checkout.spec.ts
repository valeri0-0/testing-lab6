import { test, expect } from '@playwright/test';

import { resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
    await resetWorkspace(request);
});

test('TC-04. Оформление заказа с пустым именем получателя', async ({ page }) => {
    await page.goto('https://testing.mtuci.tech/');

    // Авторизация
    await page.getByRole('textbox', { name: 'ФИО' }).fill(process.env.STUD_NAME!);
    await page.getByRole('textbox', { name: 'Группа' }).fill(process.env.STUD_GROUP!);
    await page.getByRole('button', { name: 'Войти в магазин' }).click();

    // Сохранение количества заказов
    await page.getByRole('link', { name: 'Мои заказы' }).click();

    const orders = page.locator('a[href^="/orders/"]');

    await expect(
        orders.first().or(page.getByText('Заказов пока нет', { exact: true }))
    ).toBeVisible();

    const before = await orders.count();

    // Очистка корзины
    await page.getByRole('link', { name: 'Корзина' }).click();
    const remove = page.getByRole('button', { name: /^Удалить:/ });

    while (await remove.count() > 0) {
        const count = await remove.count();
        await remove.first().click();
        await expect(remove).toHaveCount(count - 1);
    }

    // Добавление товаров
    await page.getByRole('link', { name: 'Каталог', exact: true }).click();
    await page.getByRole('button', { name: 'В корзину: Настольная лампа' }).click();
    await page.getByRole('button', { name: 'В корзину: Кабель' }).click();
    await page.getByRole('link', { name: 'Корзина' }).click();

    // Попытка оформления заказа с пустым именем
    const recipient = page.getByRole('textbox', { name: 'Имя получателя' });
    await recipient.fill('');
    await page.getByRole('textbox', { name: 'Адрес доставки' })
        .fill('Москва, ул. Пушкина, д. 10');
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    // Проверка блокировки оформления
    await expect(recipient).toBeFocused();
    await expect(recipient).toHaveValue('');

    await expect.poll(() =>
        recipient.evaluate((el: HTMLInputElement) =>
            el.validity.valueMissing
        )
    ).toBe(true);

    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByTestId('cart-item-p02')).toBeVisible();
    await expect(page.getByTestId('cart-item-p09')).toBeVisible();

    // Проверка отсутствия нового заказа
    await page.getByRole('link', { name: 'Мои заказы' }).click();
    await expect(orders).toHaveCount(before);
});