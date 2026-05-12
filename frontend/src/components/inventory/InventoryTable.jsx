import { useNavigate } from 'react-router-dom'
import { inventoryApi } from '../../services/inventoryApi.js'
import styles from './InventoryTable.module.css'

// Компонент таблиці інвентарю
// Props:
//   items — масив позицій для відображення (отримує від AdminInventory)
//   onDeleteRequest — функція яка викликається коли натискають "Видалити"
//                     передає об'єкт позиції → батьківський компонент відкриває модал
export default function InventoryTable({ items, onDeleteRequest }) {
  // useNavigate — хук для переходу між сторінками без перезавантаження
  const navigate = useNavigate()

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Фото</th>
            <th className={styles.th}>Назва</th>
            <th className={styles.th}>Опис</th>
            <th className={`${styles.th} ${styles.actions}`}>Дії</th>
          </tr>
        </thead>
        <tbody>
          {/* Перебираємо масив items і для кожного рендеримо рядок таблиці
              key={item.id} — обов'язковий атрибут при рендері списків в React
              React використовує key щоб ефективно оновлювати тільки змінені рядки */}
          {items.map((item) => (
            <tr key={item.id} className={styles.row}>

              {/* Фото — маленьке прев'ю */}
              <td className={styles.td}>
                <div className={styles.photoWrap}>
                  <img
                    src={inventoryApi.getPhotoUrl(item.id)}
                    alt={item.inventory_name}
                    className={styles.photo}
                    // Якщо фото не завантажилось — ховаємо img і показуємо заглушку "?"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'flex'
                    }}
                  />
                  <div className={styles.photoFallback} style={{ display: 'none' }}>?</div>
                </div>
              </td>

              {/* Назва позиції */}
              <td className={styles.td}>
                <span className={styles.name}>{item.inventory_name}</span>
              </td>

              {/* Опис — обрізаємо якщо довший за 80 символів щоб не розтягувати таблицю */}
              <td className={styles.td}>
                <span className={styles.desc}>
                  {item.description
                    ? item.description.length > 80
                      ? item.description.slice(0, 80) + '…' // slice обрізає рядок
                      : item.description
                    : <span className={styles.empty}>—</span> // якщо опису немає
                  }
                </span>
              </td>

              {/* Кнопки дій для кожного рядка */}
              <td className={`${styles.td} ${styles.actionsTd}`}>

                {/* Переглянути — переходить на сторінку деталей */}
                <button
                  className={`${styles.btn} ${styles.btnView}`}
                  onClick={() => navigate(`/inventory/${item.id}`)}
                  title="Переглянути"
                >
                  ◉
                </button>

                {/* Редагувати — переходить на сторінку редагування */}
                <button
                  className={`${styles.btn} ${styles.btnEdit}`}
                  onClick={() => navigate(`/inventory/${item.id}/edit`)}
                  title="Редагувати"
                >
                  ✎
                </button>

                {/* Видалити — НЕ видаляє одразу, а передає об'єкт вгору
                    Батьківський компонент (AdminInventory) відкриє модал підтвердження */}
                <button
                  className={`${styles.btn} ${styles.btnDelete}`}
                  onClick={() => onDeleteRequest(item)}
                  title="Видалити"
                >
                  ✕
                </button>

              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}