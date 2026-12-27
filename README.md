# Лабораторная работа № 6. Вариант 2

Бушуева Валерия Романовна, Группа БАС2302

[Отдельный отчёт по работе](./report.pdf)

## Запуски GitHub Actions

А. Исходный запуск  
Коммит: a145ccb  
(https://github.com/valeri0-0/testing-lab6/actions/runs/52156433632)

Б. Учебная ошибка  
Коммит: 3d433a6  
(https://github.com/valeri0-0/testing-lab6/actions/runs/52157824583)

В. Исправление  
Коммит: ffd83c0  
(https://github.com/valeri0-0/testing-lab6/actions/runs/52158765817)

## Установка и запуск

Установка зависимостей:

npm ci

Установка Chromium:

npx playwright install chromium

Запуск тестов:

npx playwright test --project=chromium

Открытие локального HTML-отчёта:

npx playwright show-report

## Настройки

Версия Playwright: 1.66.0

Образ: mcr.microsoft.com/playwright:v1.66.0-noble

Переменные окружения: STUD_NAME, STUD_GROUP.

## GitHub Actions

Задание collect выводит версии программ и формирует список тестов. Список можно скачать в разделе Artifacts.

Задание e2e выполняет браузерные тесты после успешного завершения collect.

Результаты обоих заданий доступны во вкладке Actions.

## Контролируемое падение

В коммите Б в тесте TC-01 правильная проверка группы была заменена на проверку несуществующего текста. В результате тест завершился с ошибкой. В коммите В изменения отменены командой git revert, после чего TC-01 снова успешно прошёл.