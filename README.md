<p align="center">
  <img src="./public/images/banner.png" alt="DimZillo: find your perfect home in Kyiv" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=000" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=fff" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=fff" alt="MongoDB" />
  <img src="https://img.shields.io/badge/MapLibre-GL-396CB2?logo=maplibre&logoColor=fff" alt="MapLibre GL" />
</p>

**DimZillo** — інтерактивна 3D-карта нерухомості Києва. Обирайте будинок на карті, переглядайте
квартири в ньому та порівнюйте ціни.

## ✨ Можливості

- 🏙️ 3D-карта з підсвіткою вибраного будинку та ціновими мітками
- 🔎 Пошук за адресою, фільтри за кількістю кімнат і ціною
- 📊 Аналітика: медіанні ціни за кімнатами та районами, оренда й продаж
- 🔐 Реєстрація та вхід (JWT у httpOnly cookie, паролі хешуються bcrypt)
- 📥 Імпорт оголошень з DOM.RIA через Apify

## 🛠️ Технології

| Частина     | Стек                                                 |
| ----------- | ---------------------------------------------------- |
| Фронтенд    | Next.js (App Router), React, TypeScript, CSS Modules |
| Карта       | MapLibre GL, тайли OpenFreeMap                       |
| Форми       | Formik, Yup                                          |
| Бекенд      | Next.js Route Handlers, MongoDB, Mongoose            |
| Авторизація | jose, bcryptjs                                       |
| Дані        | Apify                                                |

## 🚀 Запуск

Потрібні Node.js 20.19 або новіший та база MongoDB.

```bash
git clone <посилання-на-репозиторій>
cd DimZillo
npm install
```

Створіть файл `.env.local` у корені проєкту:

```env
MONGODB_URI=рядок_підключення_до_MongoDB
JWT_SECRET=довгий_випадковий_рядок
IMPORT_SECRET=секрет_для_імпорту
APIFY_TOKEN=токен_Apify
```

Запустіть сервер розробки:

```bash
npm run dev
```

Відкрийте [http://localhost:3000](http://localhost:3000).

## 📥 Імпорт оголошень

При запущеному сервері (PowerShell):

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/import/domria `
  -Headers @{ 'x-import-secret' = 'ВАШ_IMPORT_SECRET' }
```

Без параметрів завантажується оренда квартир у Києві. У тілі запиту можна передати `urls` (сторінки
пошуку) або `datasetId` (готовий датасет).

> ⚠️ Новий запуск актора Apify платний і може тривати кілька хвилин.

## 📁 Структура

```
app/           сторінки та API
components/    UI-компоненти
lib/           база даних, авторизація, фільтри, імпорт
models/        моделі User, Building, Listing
public/        іконки та зображення
```

## 📜 Скрипти

| Команда         | Дія                      |
| --------------- | ------------------------ |
| `npm run dev`   | режим розробки           |
| `npm run build` | збірка                   |
| `npm start`     | запуск зібраного проєкту |
| `npm run lint`  | перевірка ESLint         |
