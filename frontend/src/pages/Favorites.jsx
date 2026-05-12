import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import { useFavorites } from '../hooks/useFavorites.js'
import InventoryGallery from '../components/gallery/InventoryGallery.jsx'
import InventoryQuickView from '../components/gallery/InventoryQuickView.jsx'
import styles from './Favorites.module.css'

// Сторінка улюблених товарів
// Показує тільки ті товари які користувач додав в улюблені
export default function Favorites() {
  const navigate = useNavigate()
  const [allItems, setAllItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [quickViewItem, setQuickViewItem] = useState(null)

  const { favorites, isFavorite, toggleFavorite } = useFavorites()

  // Завантажуємо всі товари і фільтруємо тільки улюблені
  useEffect(() => {
    inventoryApi.getAll()
      .then(setAllItems)
      .finally(() => setLoading(false))
  }, [])

  // Фільтруємо — залишаємо тільки ті що є в масиві favorites
  const favoriteItems = allItems.filter(item => favorites.includes(item.id))

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <button className={styles.backBtn} onClick={() => navigate('/gallery')}>
            ← Назад до галереї
          </button>
          <h1 className={styles.title}>❤️ Улюблені</h1>
          {!loading && (
            <p className={styles.subtitle}>{favoriteItems.length} позицій</p>
          )}
        </div>
      </div>

      {/* Завантаження */}
      {loading && (
        <div className={styles.loadingBox}>
          <div className={styles.spinner} />
        </div>
      )}

      {/* Порожній стан — немає жодного улюбленого */}
      {!loading && favoriteItems.length === 0 && (
        <div className={styles.emptyBox}>
          <span className={styles.emptyIcon}>🤍</span>
          <p className={styles.emptyTitle}>Список улюблених порожній</p>
          <p className={styles.emptyText}>
            Натисніть ❤️ на картці товару щоб додати його сюди
          </p>
          <button
            className={styles.galleryBtn}
            onClick={() => navigate('/gallery')}
          >
            Перейти до галереї
          </button>
        </div>
      )}

      {/* Галерея тільки з улюбленими */}
      {!loading && favoriteItems.length > 0 && (
        <InventoryGallery
          items={favoriteItems}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onQuickView={setQuickViewItem}
        />
      )}

      {/* Quick View модал */}
      {quickViewItem && (
        <InventoryQuickView
          item={quickViewItem}
          isFavorite={isFavorite(quickViewItem.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setQuickViewItem(null)}
        />
      )}
    </div>
  )
}
