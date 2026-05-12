import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInventory } from '../store/InventoryContext.jsx'
import InventoryTable from '../components/inventory/InventoryTable.jsx'
import ConfirmModal from '../components/inventory/ConfirmModal.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventory.module.css'

// Головна сторінка адмін-панелі
// Відображає список всього інвентарю і керує видаленням
export default function AdminInventory() {

  // useNavigate — хук для програмного переходу між сторінками
  // navigate('/inventory/create') — переходить на сторінку створення
  const navigate = useNavigate()

  // Отримуємо дані і функції з глобального контексту
  // Деструктуризація: витягуємо тільки те що потрібно на цій сторінці
  const { items, loading, error, fetchAll, deleteItem } = useInventory()

  // deleteTarget — позиція яку хочемо видалити
  // null = модал закритий, об'єкт = модал відкритий з даними цієї позиції
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Окремий стан завантаження для операції видалення
  // Щоб заблокувати кнопки в модалі поки йде запит
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Toast — маленьке повідомлення знизу екрана
  // { msg: 'текст', type: 'success' } або null якщо не показувати
  const [toast, setToast] = useState(null)

  // useEffect — виконується після того як компонент з'явився на екрані
  // Завантажуємо список інвентарю при першому відкритті сторінки
  // [fetchAll] — масив залежностей: якщо fetchAll зміниться — ефект запуститься знову
  useEffect(() => { fetchAll() }, [fetchAll])

  // Показує тимчасове повідомлення яке зникає через 3 секунди
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000) // setTimeout — виконати функцію через 3000мс
  }

  // Викликається коли користувач натиснув "Видалити" в модальному вікні
  const handleDeleteConfirm = async () => {
    setDeleteLoading(true)
    try {
      await deleteItem(deleteTarget.id) // чекаємо DELETE запит
      showToast(`"${deleteTarget.inventory_name}" видалено`)
      setDeleteTarget(null) // закриваємо модал
    } catch {
      showToast('Помилка видалення', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="Інвентар"
        subtitle={!loading && `${items.length} позицій`}
        actions={
          <button className={styles.btnAdd} onClick={() => navigate('/inventory/create')}>
            + Додати
          </button>
        }
      />

      {/* СТАН 1: Завантаження — показуємо skeleton замість таблиці
          Skeleton = анімовані сірі блоки які імітують майбутній контент
          Це краще ніж просто "Завантаження..." бо не стрибає інтерфейс */}
      {loading && (
        <div className={styles.stateBox}>
          <div className={styles.skeletonWrap}>
            {/* Array(5) — створює масив з 5 елементів для 5 рядків skeleton */}
            {[...Array(5)].map((_, i) => (
              <div key={i} className={styles.skeletonRow} />
            ))}
          </div>
        </div>
      )}

      {/* СТАН 2: Помилка — показуємо якщо сервер недоступний або повернув помилку */}
      {!loading && error && (
        <div className={styles.errorBox}>
          <span className={styles.errorIcon}>✕</span>
          <p>{error}</p>
          {/* Кнопка дозволяє спробувати завантажити знову без перезавантаження сторінки */}
          <button className={styles.retryBtn} onClick={fetchAll}>Спробувати знову</button>
        </div>
      )}

      {/* СТАН 3: Порожній список — показуємо якщо інвентар пустий */}
      {!loading && !error && items.length === 0 && (
        <div className={styles.emptyBox}>
          <span className={styles.emptyIcon}>▣</span>
          <p className={styles.emptyTitle}>Інвентар порожній</p>
          <p className={styles.emptyText}>Додайте першу позицію, щоб розпочати роботу</p>
          <button className={styles.btnAdd} onClick={() => navigate('/inventory/create')}>
            + Додати позицію
          </button>
        </div>
      )}

      {/* СТАН 4: Є дані — показуємо таблицю
          onDeleteRequest — передаємо функцію яка відкриє модал підтвердження
          setDeleteTarget зберігає обрану позицію і відкриває модал */}
      {!loading && !error && items.length > 0 && (
        <InventoryTable items={items} onDeleteRequest={setDeleteTarget} />
      )}

      {/* Модал підтвердження видалення
          !! — подвійне заперечення перетворює об'єкт/null в true/false
          deleteTarget?.inventory_name — ?. захищає від помилки коли deleteTarget null */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Видалити позицію?"
        message={`"${deleteTarget?.inventory_name}" буде видалено назавжди. Цю дію не можна скасувати.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />

      {/* Toast повідомлення — рендериться тільки коли є активне повідомлення
          styles[`toast_${toast.type}`] — динамічно додає клас toast_success або toast_error */}
      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}