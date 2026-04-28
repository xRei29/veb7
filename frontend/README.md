# Warehouse App — Лаб. 7–8

## Стек
- React 18 + Vite
- react-router-dom v6
- axios
- CSS Modules

## Запуск

```bash
npm install
npm run dev
```

Додаток доступний на http://localhost:5173

## API
Адреса API задається у файлі `.env`:
```
VITE_API_URL=http://localhost:3001
```

## Структура
```
src/
├── components/
│   ├── inventory/       # InventoryTable, InventoryForm, InventoryDetails, ConfirmModal
│   └── layout/          # AdminLayout, PageHeader
├── pages/               # AdminInventory, Create, Edit, Details
├── services/            # inventoryApi.js
└── store/               # InventoryContext
```

## Маршрути
| Шлях | Сторінка |
|------|----------|
| `/inventory` | Список інвентарю |
| `/inventory/create` | Створення |
| `/inventory/:id` | Деталі |
| `/inventory/:id/edit` | Редагування |
