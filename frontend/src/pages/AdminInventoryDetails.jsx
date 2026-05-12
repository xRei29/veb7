import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import InventoryDetails from '../components/inventory/InventoryDetails.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventoryDetails.module.css'

// Сторінка деталей однієї позиції інвентарю
// Відповідальність: завантажити дані за id з URL і передати в InventoryDetails
// Сам відображення даних — це вже робота компонента InventoryDetails
export default function AdminInventoryDetails() {
  // useParams — дістає динамічні параметри з URL
  // Якщо URL = /inventory/abc-123, то id = "abc-123"
  const { id } = useParams()
  const navigate = useNavigate()

  const [item, setItem] = useState(null)       // дані позиції
  const [loading, setLoading] = useState(true) // завантаження
  const [error, setError] = useState(null)     // помилка

  // При завантаженні сторінки — робимо GET /inventory/:id
  useEffect(() => {
    inventoryApi.getById(id)
      .then(setItem)                            // зберігаємо отримані дані
      .catch(() => setError('Позицію не знайдено'))
      .finally(() => setLoading(false))
  }, [id]) // [id] — якщо змінився id в URL — перезавантажуємо дані

  return (
    <div className={styles.page}>
      <PageHeader
        title={item?.inventory_name || 'Деталі'} // ?. — якщо item null, не буде помилки
        backTo="/inventory"
        actions={
          // Кнопку "Редагувати" показуємо тільки якщо дані завантажились
          item && (
            <button
              className={styles.btnEdit}
              onClick={() => navigate(`/inventory/${id}/edit`)}
            >
              ✎ Редагувати
            </button>
          )
        }
      />

      {/* Skeleton завантаження — показуємо поки дані не прийшли з сервера
          Skeleton імітує структуру майбутнього контенту щоб не було "стрибка" інтерфейсу */}
      {loading && (
        <div className={styles.skeletonCard}>
          <div className={styles.skeletonImg} />  {/* заглушка для фото */}
          <div className={styles.skeletonInfo}>
            {/* Рядки різної ширини імітують id, назву і опис */}
            <div className={styles.skeletonLine} style={{ width: '60%', height: '12px' }} />
            <div className={styles.skeletonLine} style={{ width: '80%', height: '28px' }} />
            <div className={styles.skeletonLine} style={{ width: '100%', height: '14px' }} />
            <div className={styles.skeletonLine} style={{ width: '90%', height: '14px' }} />
          </div>
        </div>
      )}

      {/* Помилка — якщо позиція не знайдена або сервер недоступний */}
      {!loading && error && (
        <div className={styles.errorBox}>
          <p>{error}</p>
          <button className={styles.backBtn} onClick={() => navigate('/inventory')}>
            ← Повернутись до списку
          </button>
        </div>
      )}

      {/* Дані завантажились — передаємо об'єкт в компонент InventoryDetails
          InventoryDetails відповідає тільки за відображення, не за завантаження */}
      {!loading && item && <InventoryDetails item={item} />}
    </div>
  )
}