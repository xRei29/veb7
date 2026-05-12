import { inventoryApi } from '../../services/inventoryApi.js'
import styles from './InventoryDetails.module.css'

// Компонент для відображення повної інформації про одну позицію
// Отримує готовий об'єкт item через пропси — сам запитів не робить
// Запит робить батьківська сторінка AdminInventoryDetails
export default function InventoryDetails({ item }) {
  return (
    <div className={styles.card}>

      {/* Ліва частина — велике фото позиції */}
      <div className={styles.imageWrap}>
        <img
          src={inventoryApi.getPhotoUrl(item.id)} // URL: http://localhost:3001/inventory/:id/photo
          alt={item.inventory_name}
          className={styles.image}
          // onError — спрацьовує якщо зображення не завантажилось
          // Ховаємо зламане фото і показуємо заглушку
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.nextSibling.style.display = 'flex'
          }}
        />
        {/* Заглушка — прихована за замовчуванням, з'являється при помилці фото */}
        <div className={styles.imageFallback} style={{ display: 'none' }}>
          <span>Немає зображення</span>
        </div>
      </div>

      {/* Права частина — текстова інформація */}
      <div className={styles.info}>
        {/* Бейдж з id позиції — корисно для розробника */}
        <span className={styles.idBadge}>ID: {item.id}</span>

        {/* Назва позиції */}
        <h1 className={styles.title}>{item.inventory_name}</h1>

        {/* Опис — якщо є показуємо текст, якщо немає — повідомлення */}
        {item.description ? (
          <p className={styles.description}>{item.description}</p>
        ) : (
          <p className={styles.noDesc}>Опис відсутній</p>
        )}
      </div>
    </div>
  )
}