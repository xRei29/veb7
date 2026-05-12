import { useEffect, useState } from 'react'
import { inventoryApi } from '../../services/inventoryApi.js'
import styles from './InventoryQuickView.module.css'

// Quick View модал — відкривається при кліку на картку
// Показує детальну інформацію про товар
// Props:
//   item — базовий об'єкт товару (з галереї)
//   isFavorite — чи в улюблених
//   onToggleFavorite — додати/видалити з улюблених
//   onClose — закрити модал
export default function InventoryQuickView({ item, isFavorite, onToggleFavorite, onClose }) {
  // Детальні дані — завантажуємо окремим запитом GET /inventory/:id
  const [details, setDetails] = useState(null)
  const [loading, setLoading] = useState(true)

  // Блокуємо скролінг сторінки поки модал відкритий
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Завантажуємо деталі при відкритті модала
  useEffect(() => {
    inventoryApi.getById(item.id)
      .then(setDetails)
      .finally(() => setLoading(false))
  }, [item.id])

  // Закриваємо модал при натисканні Escape
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    // Оверлей — клік на фон закриває модал
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>

        {/* Кнопка закриття */}
        <button className={styles.closeBtn} onClick={onClose}>✕</button>

        {/* Ліва частина — фото */}
        <div className={styles.imageWrap}>
          <img
            src={inventoryApi.getPhotoUrl(item.id)}
            alt={item.inventory_name}
            className={styles.image}
            onError={(e) => { e.target.style.opacity = '0.2' }}
          />
        </div>

        {/* Права частина — інформація */}
        <div className={styles.info}>
          {loading ? (
            // Skeleton поки завантажуються деталі
            <div className={styles.skeleton}>
              <div className={styles.skeletonLine} style={{ width: '40%', height: '12px' }} />
              <div className={styles.skeletonLine} style={{ width: '80%', height: '24px' }} />
              <div className={styles.skeletonLine} style={{ width: '100%', height: '14px' }} />
              <div className={styles.skeletonLine} style={{ width: '90%', height: '14px' }} />
            </div>
          ) : (
            <>
              <span className={styles.idBadge}>ID: {details?.id}</span>
              <h2 className={styles.title}>{details?.inventory_name}</h2>
              <p className={styles.description}>
                {details?.description || 'Опис відсутній'}
              </p>
            </>
          )}

          {/* Кнопка улюблених */}
          <button
            className={`${styles.favBtn} ${isFavorite ? styles.favActive : ''}`}
            onClick={() => onToggleFavorite(item.id)}
          >
            {isFavorite ? '❤️ В улюблених' : '🤍 Додати в улюблені'}
          </button>
        </div>

      </div>
    </div>
  )
}
