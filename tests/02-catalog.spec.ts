import { test, expect } from '@playwright/test';
import { resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
    await resetWorkspace(request);
});

test('TC-02. Фильтрация электроники и сортировка по возрастанию цены', async ({ page }) => {
    const fullName = process.env.STUD_NAME!;
    const group = process.env.STUD_GROUP!;

    const expectedIds = ['p09', 'p02', 'p04', 'p05'];

    // Авторизация
    await page.goto('https://testing.mtuci.tech/');
    await page.getByRole('textbox', { name: 'ФИО' }).fill(fullName);
    await page.getByRole('textbox', { name: 'Группа' }).fill(group);
    await page.getByRole('button', { name: 'Войти в магазин' }).click();

    await expect(page.getByRole('heading', {
        name: 'Каталог', exact: true
    })).toBeVisible();

    // Выбор категории и сортировки
    const category = page.getByLabel('КатегорияВсе категорииКанцелярияЭлектроникаАксессуары');
    await category.selectOption('electronics');

    const sorting = page.getByLabel('СортировкаПо умолчаниюСначала дешевлеСначала дороже');
    await sorting.selectOption('price_asc');

    // Получение товаров
    const products = page.locator('a[href^="/products/"]').filter({
        hasText: /\S/
    });

    await expect(products.first()).toBeVisible();

    // Вариант 2. Проверка сохранения категории
    const actualCategory = await category.inputValue();

    console.log('Категория после сортировки:', actualCategory || 'Все категории');
    console.log('Категория сохранена:', actualCategory === 'electronics');

    await expect.soft(category).toHaveValue('electronics');

    // Вариант 2. Проверка последовательности цен
    const priceTexts = await page.getByTestId(/^product-p\d+$/)
        .getByText('₽').allInnerTexts();

    const prices = priceTexts.map(text =>
        Number(text.replace(/\s/g, '').replace('₽', '').replace(',', '.'))
    );

    const sortedPrices = [...prices].sort((a, b) => a - b);

    expect(prices.length).toBeGreaterThan(0);
    expect(prices.length).toBe(await products.count());
    expect(prices.every(price => Number.isFinite(price))).toBe(true);

    console.log('Фактические цены:', prices);
    console.log('Ожидаемый порядок цен:', sortedPrices);
    console.log('Сортировка выполнена:', prices.every(
        (price, index) => price === sortedPrices[index]
    ));

    expect.soft(prices).toEqual(sortedPrices);

    // Проверка сортировки и количества товаров
    await expect.soft(sorting).toHaveValue('price_asc');
    await expect.soft(products).toHaveCount(expectedIds.length);

    // Получение идентификаторов товаров
    const actualIds = await products.evaluateAll(links =>
        links.map(link =>
            link.getAttribute('href')!.split('/').pop()
        )
    );

    console.log('Ожидаемые ID:', expectedIds);
    console.log('Фактические ID:', actualIds);

    // Проверка состава и порядка товаров
    expect.soft([...actualIds].sort()).toEqual([...expectedIds].sort());
    expect(actualIds).toEqual(expectedIds);
});