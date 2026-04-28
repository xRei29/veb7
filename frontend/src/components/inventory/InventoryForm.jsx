import { useState } from 'react'
import styles from './InventoryForm.module.css'

export default function InventoryForm({
  initialValues = {},
  onSubmit,
  loading = false,
  submitLabel = 'Зберегти',
  showPhotoField = true,
}) {
  const [values, setValues] = useState({
    inventory_name: initialValues.inventory_name || '',
    description: initialValues.description || '',
  })
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})
  const [preview, setPreview] = useState(null)

  const validate = () => {
    const e = {}
    if (!values.inventory_name.trim()) e.inventory_name = "Назва обов'язкова"
    if (showPhotoField && !initialValues.id && !photo) e.photo = "Фото обов'язкове при створенні"
    return e
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPhoto(file)
    setErrors(prev => ({ ...prev, photo: '' }))
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length > 0) { setErrors(e2); return }
    onSubmit({ values, photo })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="inventory_name">
          Назва інвентарю <span className={styles.required}>*</span>
        </label>
        <input
          id="inventory_name"
          name="inventory_name"
          type="text"
          className={`${styles.input} ${errors.inventory_name ? styles.inputError : ''}`}
          value={values.inventory_name}
          onChange={handleChange}
          placeholder="Введіть назву..."
          disabled={loading}
        />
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

      {showPhotoField && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="photo">
            Фото {!initialValues.id && <span className={styles.required}>*</span>}
          </label>
          <label
            className={`${styles.fileLabel} ${errors.photo ? styles.fileLabelError : ''}`}
            htmlFor="photo"
          >
            {preview ? (
              <img src={preview} alt="preview" className={styles.preview} />
            ) : (
              <span className={styles.filePlaceholder}>
                <span className={styles.fileIcon}>⊕</span>
                <span>Виберіть файл зображення</span>
              </span>
            )}
          </label>
          <input
            id="photo"
            type="file"
            accept="image/*"
            className={styles.fileInput}
            onChange={handlePhoto}
            disabled={loading}
          />
          {errors.photo && <span className={styles.error}>{errors.photo}</span>}
        </div>
      )}

      <div className={styles.actions}>
        <button type="submit" className={styles.btnSubmit} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : submitLabel}
        </button>
      </div>
    </form>
  )
}
