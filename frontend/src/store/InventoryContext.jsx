import { createContext, useContext, useState, useCallback } from 'react'
import { inventoryApi } from '../services/inventoryApi.js'

// createContext — створює "контейнер" для глобальних даних
// null — початкове значення до того як провайдер надасть реальні дані
// Контекст вирішує проблему: як передати дані компоненту через 5 рівнів вкладеності
// Без контексту: App → Layout → Page → Table → Row → Button (пропси на кожному рівні)
// З контекстом: будь-який компонент викликає useInventory() і одразу отримує дані
const InventoryContext = createContext(null)

// InventoryProvider — компонент-обгортка який надає доступ до даних
// children — це всі компоненти всередині провайдера (весь наш застосунок)
export function InventoryProvider({ children }) {

  // useState — хук для зберігання даних всередині компонента
  // При зміні стану React автоматично перемальовує компонент

  // items — масив всіх позицій інвентарю отриманих з API
  const [items, setItems] = useState([])
  // loading — true поки йде запит до сервера, false коли завершився
  const [loading, setLoading] = useState(false)
  // error — текст помилки якщо запит не вдався, або null якщо все ок
  const [error, setError] = useState(null)

  // useCallback — мемоізує функцію (не перестворює її при кожному рендері)
  // [] — порожній масив залежностей означає: створити функцію один раз і більше не чіпати
  // Це важливо бо fetchAll використовується як залежність в useEffect
  const fetchAll = useCallback(async () => {
    setLoading(true)   // починаємо завантаження — показуємо skeleton
    setError(null)     // скидаємо попередню помилку

    try {
      const data = await inventoryApi.getAll() // чекаємо відповідь від сервера
      setItems(data)                            // зберігаємо отримані дані
    } catch (err) {
      // Якщо сервер повернув помилку — беремо її текст
      // ?. (optional chaining) — не викине помилку якщо response або data undefined
      setError(err.response?.data?.message || 'Помилка завантаження даних')
    } finally {
      // finally виконується ЗАВЖДИ — і при успіху і при помилці
      setLoading(false) // завантаження завершено в будь-якому випадку
    }
  }, [])

  // deleteItem — видаляє позицію: спочатку запит до API, потім оновлює локальний стан
  const deleteItem = useCallback(async (id) => {
    await inventoryApi.delete(id) // чекаємо поки сервер видалить

    // filter — створює новий масив БЕЗ видаленого елемента
    // Це швидше ніж робити повторний GET запит за оновленим списком
    setItems(prev => prev.filter(item => item.id !== id))
  }, [])

  return (
    // InventoryContext.Provider — робить дані доступними для всіх дочірніх компонентів
    // value — об'єкт з усім що ми хочемо передати: стан + функції
    <InventoryContext.Provider value={{ items, loading, error, fetchAll, deleteItem }}>
      {children}
    </InventoryContext.Provider>
  )
}

// useInventory — кастомний хук для зручного доступу до контексту
// Замість useContext(InventoryContext) пишемо просто useInventory()
export function useInventory() {
  const ctx = useContext(InventoryContext)
  // Захист від помилки якщо хук використовується поза провайдером
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider')
  return ctx
}