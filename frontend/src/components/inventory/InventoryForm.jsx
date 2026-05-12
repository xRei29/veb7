import { useState } from 'react'
import styles from './InventoryForm.module.css'

// Реюзабельна форма — використовується на сторінці створення
// Реюзабельна = можна використати в різних місцях з різними налаштуваннями
//
// Props (параметри які передаються в компонент):
//   initialValues — початкові значення полів (порожні при створенні)
//   onSubmit — функція яка викликається з даними після валідації
//   loading — якщо true, блокує форму поки йде запит
//   submitLabel — текст кнопки відправки
//   showPhotoField — показувати поле фото чи ні
export default function InventoryForm({
  initialValues = {},
  onSubmit,
  loading = false,
  submitLabel = 'Зберегти',
  showPhotoField = true,
}) {

  // Controlled component (контрольований компонент) — патерн React
  // React повністю контролює значення полів через state
  // При кожному натисканні клавіші → onChange → setValues → React перемальовує поле
  const [values, setValues] = useState({
    inventory_name: initialValues.inventory_name || '',
    description: initialValues.description || '',
  })

  // photo — зберігає об'єкт File (сам файл зображення)
  const [photo, setPhoto] = useState(null)

  // errors — об'єкт з повідомленнями про помилки для кожного поля
  // Наприклад: { inventory_name: "Назва обов'язкова" }
  const [errors, setErrors] = useState({})

  // preview — base64 рядок для відображення прев'ю фото
  // base64 = спосіб закодувати бінарний файл як текстовий рядок
  const [preview, setPreview] = useState(null)

  // Функція валідації — перевіряє поля і повертає об'єкт з помилками
  // Якщо об'єкт порожній {} — помилок немає, форму можна відправити
  const validate = () => {
    const e = {}
    if (!values.inventory_name.trim()) e.inventory_name = "Назва обов'язкова"
    // Фото обов'язкове тільки при СТВОРЕННІ (initialValues.id відсутній)
    // При редагуванні фото вже є на сервері
    if (showPhotoField && !initialValues.id && !photo) e.photo = "Фото обов'язкове при створенні"
    return e
  }

  // Обробник змін текстових полів
  // name — назва поля (inventory_name або description)
  // value — нове значення яке ввів користувач
  const handleChange = (e) => {
    const { name, value } = e.target
    // Spread оператор ...prev — копіюємо всі поля і міняємо тільки одне
    setValues(prev => ({ ...prev, [name]: value }))
    // Якщо поле мало помилку — прибираємо її при введенні (покращує UX)
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  // Обробник вибору файлу зображення
  const handlePhoto = (e) => {
    const file = e.target.files[0] // files[0] — перший вибраний файл
    if (!file) return

    setPhoto(file)
    setErrors(prev => ({ ...prev, photo: '' }))

    // FileReader — вбудований браузерний API для читання файлів
    // Конвертує файл у base64 рядок для відображення прев'ю
    // Це відбувається на стороні браузера — без запиту до сервера
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result) // onload = коли файл прочитано
    reader.readAsDataURL(file) // запускаємо читання
  }

  // Обробник відправки форми
  const handleSubmit = (e) => {
    e.preventDefault() // скасовуємо стандартну поведінку браузера (перезавантаження)

    const e2 = validate()
    // Object.keys — повертає масив ключів об'єкта
    // Якщо є хоч одна помилка — показуємо і НЕ відправляємо
    if (Object.keys(e2).length > 0) {
      setErrors(e2)
      return // виходимо з функції
    }

    // Передаємо дані батьківському компоненту (AdminInventoryCreate)
    // Він вже відповідає за формування FormData і відправку на сервер
    onSubmit({ values, photo })
  }

  return (
    // noValidate — вимикаємо стандартну браузерну валідацію
    // Використовуємо власну валідацію яка є гнучкішою
    <form className={styles.form} onSubmit={handleSubmit} noValidate>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="inventory_name">
          Назва інвентарю <span className={styles.required}>*</span>
        </label>
        {/* Динамічно додаємо клас помилки якщо є помилка для цього поля */}
        <input
          id="inventory_name"
          name="inventory_name"
          type="text"
          className={`${styles.input} ${errors.inventory_name ? styles.inputError : ''}`}
          value={values.inventory_name}  // controlled: значення з state
          onChange={handleChange}         // при зміні — оновлюємо state
          placeholder="Введіть назву..."
          disabled={loading}              // блокуємо поки йде запит
        />
        {/* Показуємо помилку тільки якщо вона є (умовний рендеринг) */}
        {errors.inventory_name && <span className={styles.error}>{errors.inventory_name}</span>}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="description">Опис</label>
        <textarea
          id="description"
          name="description"
          className={styles.textarea}
          value={values.description}
          onChange={handleChange}
          placeholder="Введіть опис..."
          rows={4}
          disabled={loading}
        />
      </div>

      {/* Поле фото — показується тільки якщо showPhotoField === true */}
      {showPhotoField && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="photo">
            Фото {!initialValues.id && <span className={styles.required}>*</span>}
          </label>

          {/* Кастомний файловий інпут:
              Стандартний <input type="file"> виглядає погано і не стилізується
              Тому ховаємо його і робимо красивий <label> який його відкриває
              htmlFor="photo" пов'язує label з input — клік на label = клік на input */}
          <label
            className={`${styles.fileLabel} ${errors.photo ? styles.fileLabelError : ''}`}
            htmlFor="photo"
          >
            {preview ? (
              // Якщо фото вибрано — показуємо прев'ю
              <img src={preview} alt="preview" className={styles.preview} />
            ) : (
              // Якщо фото не вибрано — показуємо підказку
              <span className={styles.filePlaceholder}>
                <span className={styles.fileIcon}>⊕</span>
                <span>Виберіть файл зображення</span>
              </span>
            )}
          </label>

          {/* Прихований реальний input — спрацьовує коли клікають на label вище */}
          <input
            id="photo"
            type="file"
            accept="image/*"        // дозволяємо тільки зображення
            className={styles.fileInput} // display: none в CSS
            onChange={handlePhoto}
            disabled={loading}
          />
          {errors.photo && <span className={styles.error}>{errors.photo}</span>}
        </div>
      )}
/*  Це не фіксований текст, а пропс який передається ззовні
Коли AdminInventoryCreate використовує форму — він передає з InventoryForm кнопку створити
Тому кнопка є, просто її текст задається батьківським компонентом. */
      <div className={styles.actions}>
        <button type="submit" className={styles.btnSubmit} disabled={loading}>
          {/* Під час завантаження показуємо анімований spinner замість тексту */}
          {loading ? <span className={styles.spinner} /> : submitLabel}
        </button>
      </div>
    </form>
  )
}