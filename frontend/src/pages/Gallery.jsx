import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import { useFavorites } from '../hooks/useFavorites.js'
import InventoryGallery from '../components/gallery/InventoryGallery.jsx'
import InventoryQuickView from '../components/gallery/InventoryQuickView.jsx'
import styles from './Gallery.module.css'

// Головна сторінка галереї — показує всі товари у вигляді красивих карток
export default function Gallery() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // quickViewItem — товар для якого відкритий quick view модал (або null)
  const [quickViewItem, setQuickViewItem] = useState(null)

  // Підключаємо хук улюблених
  // useFavorites сам читає/пише в localStorage
  const { favorites, isFavorite, toggleFavorite } = useFavorites()

  // Завантажуємо всі товари при відкритті сторінки
  useEffect(() => {
    inventoryApi.getAll()
      .then(setItems)
      .catch(() => setError('Не вдалось завантажити галерею'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className={styles.page}>

      {/* Шапка сторінки */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Галерея</h1>
          {!loading && !error && (
            <p className={styles.subtitle}>{items.length} позицій на складі</p>
          )}
        </div>

        {/* Кнопка переходу на улюблені */}
        <button
          className={styles.favoritesBtn}
          onClick={() => navigate('/favorites')}
        >
          ❤️ Улюблені
          {/* Лічильник улюблених — показуємо тільки якщо є хоч один */}
          {favorites.length > 0 && (
            <span className={styles.badge}>{favorites.length}</span>
          )}
        </button>
      </div>

      {/* Skeleton loading — 8 заглушок поки завантажуються дані */}
      {loading && (
        <div className={styles.skeletonGrid}>
          {[...Array(8)].map((_, i) => (
            <div key={i} className={styles.skeletonCard}>
              <div className={styles.skeletonImg} />
              <div className={styles.skeletonBody}>
                <div className={styles.skeletonLine} style={{ width: '70%' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className={styles.errorBox}>
          <span>✕</span>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Спробувати знову</button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && items.length === 0 && (
        <div className={styles.emptyBox}>
          <span className={styles.emptyIcon}>📦</span>
          <p className={styles.emptyTitle}>Склад порожній</p>
          <p className={styles.emptyText}>Додайте товари через адмін-панель</p>
          <button
            className={styles.adminBtn}
            onClick={() => navigate('/inventory')}
          >
            Перейти до адмін-панелі
          </button>
        </div>
      )}

      {/* Галерея з картками */}
      {!loading && !error && items.length > 0 && (
        <InventoryGallery
          items={items}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onQuickView={setQuickViewItem} // передаємо функцію яка відкриє модал
        />
      )}

      {/* Quick View модал — рендериться тільки якщо обраний товар */}
      {quickViewItem && (
        <InventoryQuickView
          item={quickViewItem}
          isFavorite={isFavorite(quickViewItem.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setQuickViewItem(null)} // закриваємо — скидаємо в null
        />
      )}

    </div>
  )
}
