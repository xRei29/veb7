import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import InventoryForm from '../components/inventory/InventoryForm.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventoryCreate.module.css'

export default function AdminInventoryCreate() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState(null)

  const handleSubmit = async ({ values, photo }) => {
    setLoading(true)
    setServerError(null)
    try {
      const formData = new FormData()
      formData.append('inventory_name', values.inventory_name)
      formData.append('description', values.description)
      if (photo) formData.append('photo', photo)

      await inventoryApi.create(formData)
      navigate('/inventory')
    } catch (err) {
      setServerError(err.response?.data?.message || 'Помилка при створенні. Спробуйте ще раз.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="Нова позиція"
        subtitle="Заповніть дані нового інвентарю"
        backTo="/inventory"
      />

      {serverError && (
        <div className={styles.serverError}>{serverError}</div>
      )}

      <div className={styles.formWrap}>
        <InventoryForm
          onSubmit={handleSubmit}
          loading={loading}
          submitLabel="Створити"
          showPhotoField={true}
        />
      </div>
    </div>
  )
}
