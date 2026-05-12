import InventoryCard from './InventoryCard.jsx'
import styles from './InventoryGallery.module.css'

// Компонент галереї — відображає адаптивний grid з картками
// Props:
//   items — масив всіх позицій
//   favorites — масив id улюблених
//   onToggleFavorite — функція додавання/видалення з улюблених
//   onQuickView — функція відкриття quick view
export default function InventoryGallery({ items, favorites, onToggleFavorite, onQuickView }) {
  return (
    // Адаптивний grid:
    // Desktop: 4 колонки
    // Tablet: 3 колонки
    // Mobile: 2 колонки
    // Все задається в CSS через grid-template-columns + media queries
    <div className={styles.grid}>
      {items.map(item => (
        <InventoryCard
          key={item.id}
          item={item}
          isFavorite={favorites.includes(item.id)}
          onToggleFavorite={onToggleFavorite}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  )
}
