# Warehouse Backend

Простий Express сервер для управління інвентарем складу.

## Встановлення і запуск

```bash
npm install
npm run dev    # з авто-перезапуском (nodemon)
# або
npm start      # звичайний запуск
```

Сервер запуститься на http://localhost:3001

## Ендпоінти

| Метод  | URL                      | Формат           | Опис                    |
|--------|--------------------------|------------------|-------------------------|
| GET    | /inventory               | —                | Список всього інвентарю |
| GET    | /inventory/:id           | —                | Деталі однієї позиції   |
| GET    | /inventory/:id/photo     | —                | Фото позиції            |
| POST   | /register                | multipart/form-data | Створити позицію     |
| PUT    | /inventory/:id           | application/json | Оновити назву/опис      |
| PUT    | /inventory/:id/photo     | multipart/form-data | Оновити фото         |
| DELETE | /inventory/:id           | —                | Видалити позицію        |

## Як зберігаються дані

- `db.json` — всі позиції інвентарю (назва, опис, id)
- `uploads/` — фото позицій
