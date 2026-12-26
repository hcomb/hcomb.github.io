# Как временно отключить калькулятор контактов

Инструкция для репозитория Honeycomb Structures. Возвращает страницу контактов к виду до добавления калькулятора, не удаляя сам калькулятор и его файлы.

## Отключить калькулятор

Откройте оба файла:

- `pages/contacts.html`
- `en/pages/contacts.html`

В каждом файле удалите три подключения/вставки калькулятора:

1. Внутри `<head>` — строку подключения `calculator.css`:
   - UA: `<link rel="stylesheet" href="../assets/calculator.css?v=1">`
   - EN: `<link rel="stylesheet" href="../../assets/calculator.css?v=1">`

2. Между блоком `page-hero` и блоком `contact-grid` — секцию:
   `<section class="hc-calc-section"><div class="wrap"><div data-hc-calculator></div></div></section>`

3. Внизу страницы, перед `site.js` — подключение `calculator.js`:
   - UA: `<script src="../assets/calculator.js?v=1"></script>`
   - EN: `<script src="../../assets/calculator.js?v=1"></script>`

Сохраните оба файла и внесите commit в ветку `main`. Страницы контактов снова будут выглядеть как до появления калькулятора. Контактные блоки, стили сайта и остальные страницы не затрагиваются.

## Включить калькулятор обратно

Верните в оба файла те же три элемента из списка выше: подключение CSS в `<head>`, секцию калькулятора после `page-hero` и подключение JS перед `site.js`. Пути UA и EN указаны выше. Сохраните изменения в `main`.

## Важно

- Не удаляйте `assets/calculator.js` и `assets/calculator.css`: они нужны для повторного включения.
- Не удаляйте секцию `contact-grid` — это прежнее содержимое страницы контактов.
- Все три изменения нужно сделать и в украинской, и в английской версии.
