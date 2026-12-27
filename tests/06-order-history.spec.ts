import { test, expect } from '@playwright/test';

import { resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
    await resetWorkspace(request);
});

test('TC-06. Проверка неизменности оформленного заказа', async ({ page }) => {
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

    // Подготовка первоначального заказа
    await catalog.click();
    await page.getByRole('button', { name: 'В корзину: Настольная лампа' }).click();
    await page.getByRole('button', { name: 'В корзину: Кабель' }).click();
    await cart.click();

    await page.getByRole('spinbutton', { name: 'Количество: Кабель' }).fill('2');
    await page.getByTestId('cart-item-p09')
        .getByRole('button', { name: 'Обновить' }).click();

    await catalog.click();
    await cart.click();

    // Оформление заказа
    await page.getByRole('textbox', { name: 'Имя получателя' })
        .fill(process.env.STUD_NAME!);
    await page.getByRole('textbox', { name: 'Адрес доставки' })
        .fill('Москва, ул. Пушкина, д. 10');
    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(page.getByText('Заказ успешно оформлен')).toBeVisible();
    const orderUrl = page.url();

    // Открытие заказа из истории
    const orders = page.getByRole('link', { name: 'Мои заказы' });
    const orderLink = page.locator(`a[href="${new URL(orderUrl).pathname}"]`);

    await orders.click();
    await orderLink.click();
    await expect(page.getByText('Состав заказа', { exact: true })).toBeVisible();

    // Сохранение данных заказа
    const order = page.locator('main');
    const before = (await order.innerText())
        .split('Состав заказа')[1].trim();

    // Добавление лампы в новую корзину
    await catalog.click();
    await page.getByRole('button', { name: 'В корзину: Настольная лампа' }).click();
    await cart.click();

    await expect(page.getByRole('spinbutton', {
        name: 'Количество: Настольная лампа'
    })).toHaveValue('1');

    await expect(page.getByText('1 300,00 ₽', { exact: true })).toBeVisible();

    // Повторное открытие первоначального заказа
    await orders.click();
    await orderLink.click();

    // Проверка неизменности данных
    await expect(page).toHaveURL(orderUrl);
    await expect(page.getByText('Состав заказа', { exact: true })).toBeVisible();

    const after = (await order.innerText())
        .split('Состав заказа')[1].trim();

    expect(after).toBe(before);
});