import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import InventoryDetails from '../components/inventory/InventoryDetails.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventoryDetails.module.css'

export default function AdminInventoryDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    inventoryApi.getById(id)
      .then(setItem)
      .catch(() => setError('Позицію не знайдено'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className={styles.page}>
      <PageHeader
        title={item?.inventory_name || 'Деталі'}
        backTo="/inventory"
        actions={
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

      {loading && (
        <div className={styles.skeletonCard}>
          <div className={styles.skeletonImg} />
          <div className={styles.skeletonInfo}>
            <div className={styles.skeletonLine} style={{ width: '60%', height: '12px' }} />
            <div className={styles.skeletonLine} style={{ width: '80%', height: '28px' }} />
            <div className={styles.skeletonLine} style={{ width: '100%', height: '14px' }} />
            <div className={styles.skeletonLine} style={{ width: '90%', height: '14px' }} />
          </div>
        </div>
      )}

      {!loading && error && (
        <div className={styles.errorBox}>
          <p>{error}</p>
          <button className={styles.backBtn} onClick={() => navigate('/inventory')}>
            ← Повернутись до списку
          </button>
        </div>
      )}

      {!loading && item && <InventoryDetails item={item} />}
    </div>
  )
}
