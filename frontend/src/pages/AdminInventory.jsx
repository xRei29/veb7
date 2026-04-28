import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInventory } from '../store/InventoryContext.jsx'
import InventoryTable from '../components/inventory/InventoryTable.jsx'
import ConfirmModal from '../components/inventory/ConfirmModal.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventory.module.css'

export default function AdminInventory() {
  const navigate = useNavigate()
  const { items, loading, error, fetchAll, deleteItem } = useInventory()
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => { fetchAll() }, [fetchAll])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true)
    try {
      await deleteItem(deleteTarget.id)
      showToast(`"${deleteTarget.inventory_name}" видалено`)
      setDeleteTarget(null)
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

      {loading && (
        <div className={styles.stateBox}>
          <div className={styles.skeletonWrap}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className={styles.skeletonRow} />
            ))}
          </div>
        </div>
      )}

      {!loading && error && (
        <div className={styles.errorBox}>
          <span className={styles.errorIcon}>✕</span>
          <p>{error}</p>
          <button className={styles.retryBtn} onClick={fetchAll}>Спробувати знову</button>
        </div>
      )}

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

      {!loading && !error && items.length > 0 && (
        <InventoryTable items={items} onDeleteRequest={setDeleteTarget} />
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Видалити позицію?"
        message={`"${deleteTarget?.inventory_name}" буде видалено назавжди. Цю дію не можна скасувати.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />

      {toast && (
        <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}
