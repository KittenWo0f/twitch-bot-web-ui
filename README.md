# Twitch Analytics

Аналитическая платформа для анализа активности пользователей в чатах Twitch.

## Структура проекта

```
twitch-analytics/
├── server/              # Node.js + Express backend
│   ├── db/              # Пул соединений и логгер
│   ├── routes/          # Express роуты
│   ├── controllers/     # Обработчики запросов
│   ├── services/        # SQL-запросы и бизнес-логика
│   ├── index.js         # Точка входа
│   └── .env.example
├── client/              # React frontend
│   └── src/
│       ├── api/         # Обёртки над axios
│       ├── components/  # Переиспользуемые компоненты
│       └── pages/       # Страницы приложения
└── migration.sql        # SQL индексы
```

## Быстрый старт

### 1. База данных

```bash
psql -U postgres -d your_db -f migration.sql
```

### 2. Backend

```bash
cd server
cp .env.example .env
# заполните .env своими данными
npm install
npm run dev    # или npm start для прода
```

### 3. Frontend

```bash
cd client
npm install
npm start
```

Откройте http://localhost:3000

## API

| Метод | Путь                          | Описание                           |
|-------|-------------------------------|------------------------------------|
| GET   | /api/activity/summary         | Сводная статистика (по пользователю) |
| GET   | /api/activity/by-day          | Активность по дням (по пользователю) |
| GET   | /api/activity/by-hour         | Активность по часам (по пользователю) |
| GET   | /api/activity/messages        | Список сообщений (пагинация, по пользователю) |
| GET   | /api/activity/channel/summary | Сводная статистика канала           |
| GET   | /api/activity/channel/by-day  | Активность канала по дням           |
| GET   | /api/activity/channel/by-hour | Активность канала по часам          |
| GET   | /api/activity/channel/top-users | Топ пользователей канала          |
| GET   | /api/users/search?q=          | Поиск пользователей                 |
| GET   | /api/health                   | Проверка доступности                |

### Query-параметры (user-specific endpoints: `/api/activity/*`)

| Параметр  | Обязателен | Описание             |
|-----------|-----------|----------------------|
| `channel` | ✅        | Имя стримера-канала  |
| `user`    | ✅        | Имя зрителя          |
| `from`    | ❌        | Дата с (YYYY-MM-DD), по умолчанию -30 дней |
| `to`      | ❌        | Дата по (YYYY-MM-DD), по умолчанию сегодня |
| `page`    | ❌        | Страница (только /messages) |
| `limit`   | ❌        | Строк на странице (только /messages) |

### Query-параметры (channel-wide endpoints: `/api/activity/channel/*`)

| Параметр  | Обязателен | Описание             |
|-----------|-----------|----------------------|
| `channel` | ✅        | Имя стримера-канала  |
| `from`    | ❌        | Дата с (YYYY-MM-DD), по умолчанию -30 дней |
| `to`      | ❌        | Дата по (YYYY-MM-DD), по умолчанию сегодня |
| `limit`   | ❌        | Количество топ-пользователей (только /top-users, по умолчанию 10) |

## Расширение

Чтобы добавить новый модуль аналитики:

1. Создайте `server/services/newModuleService.js`
2. Создайте `server/controllers/newModuleController.js`
3. Создайте `server/routes/newModule.js` и подключите в `index.js`
4. Создайте `client/src/pages/NewModulePage.js`
5. Добавьте пункт в `NAV_ITEMS` в `client/src/components/Sidebar.js`
