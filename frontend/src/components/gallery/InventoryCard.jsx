import { inventoryApi } from '../../services/inventoryApi.js'
import styles from './InventoryCard.module.css'

// Картка одного товару в галереї
// Props:
//   item — об'єкт позиції інвентарю
//   isFavorite — чи є в улюблених
//   onToggleFavorite — функція додавання/видалення з улюблених
//   onQuickView — функція відкриття quick view модала
export default function InventoryCard({ item, isFavorite, onToggleFavorite, onQuickView }) {
  return (
    <div className={styles.card} onClick={() => onQuickView(item)}>

      {/* Зображення товару */}
      <div className={styles.imageWrap}>
        <img
          src={inventoryApi.getPhotoUrl(item.id)}
          alt={item.inventory_name}
          className={styles.image}
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.nextSibling.style.display = 'flex'
          }}
        />
        {/* Заглушка якщо фото не завантажилось */}
        <div className={styles.imageFallback} style={{ display: 'none' }}>
          <span>📦</span>
        </div>

        {/* Overlay з текстом "Переглянути" — з'являється при hover */}
        <div className={styles.overlay}>
          <span className={styles.overlayText}>Переглянути</span>
        </div>
      </div>

      {/* Нижня частина картки */}
      <div className={styles.body}>
        <h3 className={styles.name}>{item.inventory_name}</h3>

        {/* Кнопка улюблених — зупиняємо спливання кліку щоб не відкрився модал */}
        <button
          className={`${styles.favBtn} ${isFavorite ? styles.favActive : ''}`}
          onClick={(e) => {
            e.stopPropagation() // зупиняємо клік щоб не спрацював onQuickView
            onToggleFavorite(item.id)
          }}
          title={isFavorite ? 'Видалити з улюблених' : 'Додати в улюблені'}
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>
      </div>
    </div>
  )
}
