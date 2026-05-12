import { useState, useEffect } from 'react'

// Кастомний хук для управління улюбленими
// Зберігає id улюблених позицій в localStorage
// localStorage — це сховище браузера яке не очищається при перезавантаженні
export function useFavorites() {
  // Початковий стан — читаємо з localStorage
  // Якщо там нічого немає — починаємо з порожнього масиву
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem('warehouse_favorites')
      // JSON.parse перетворює рядок назад в масив
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  // Кожного разу коли favorites змінюється — зберігаємо в localStorage
  useEffect(() => {
    localStorage.setItem('warehouse_favorites', JSON.stringify(favorites))
  }, [favorites])

  // Перевіряє чи є позиція в улюблених
  const isFavorite = (id) => favorites.includes(id)

  // Додає або видаляє з улюблених (toggle)
  const toggleFavorite = (id) => {
    setFavorites(prev =>
      prev.includes(id)
        ? prev.filter(fid => fid !== id) // видаляємо якщо вже є
        : [...prev, id]                   // додаємо якщо немає
    )
  }

  // Видаляє з улюблених
  const removeFavorite = (id) => {
    setFavorites(prev => prev.filter(fid => fid !== id))
  }

  return { favorites, isFavorite, toggleFavorite, removeFavorite }
}
