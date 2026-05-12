import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import InventoryForm from '../components/inventory/InventoryForm.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventoryCreate.module.css'

// Сторінка створення нової позиції інвентарю
// Використовує компонент InventoryForm — сама форма тут не описується
// Ця сторінка тільки обробляє відправку даних на сервер
export default function AdminInventoryCreate() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)     // йде запит до сервера
  const [serverError, setServerError] = useState(null) // помилка від сервера

  // Викликається коли InventoryForm пройшла валідацію і користувач натиснув "Створити"
  // Отримує { values: { inventory_name, description }, photo: File }
  const handleSubmit = async ({ values, photo }) => {
    setLoading(true)
    setServerError(null)
    try {
      // FormData — спеціальний об'єкт браузера для передачі файлів через HTTP
      // Звичайний JSON не може містити бінарні файли (фото)
      const formData = new FormData()
      formData.append('inventory_name', values.inventory_name) // додаємо текстове поле
      formData.append('description', values.description)
      if (photo) formData.append('photo', photo)               // додаємо файл

      // POST /register — створюємо нову позицію на сервері
      await inventoryApi.create(formData) // відправляємо на сервер

      // Після успішного створення — переходимо на список інвентарю
      navigate('/inventory')
    } catch (err) {
      // Показуємо помилку від сервера або загальне повідомлення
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
        backTo="/inventory" // кнопка "← Назад" веде на список
      />

      {/* Помилка від сервера — показуємо над формою */}
      {serverError && (
        <div className={styles.serverError}>{serverError}</div>
      )}

      <div className={styles.formWrap}>
        {/* InventoryForm — реюзабельний компонент форми
            onSubmit — передаємо нашу функцію handleSubmit
            loading — блокує форму поки йде запит
            showPhotoField — показуємо поле фото (true за замовчуванням) */}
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