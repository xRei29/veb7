import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventoryEdit.module.css'

// Сторінка редагування позиції інвентарю
// Ключова особливість: два НЕЗАЛЕЖНИХ блоки оновлення
// Чому два? Бо текст і фото — різні формати даних і різні ендпоінти на сервері
export default function AdminInventoryEdit() {

  // useParams — хук для отримання динамічних параметрів з URL
  // Якщо URL = /inventory/abc-123/edit, то id = "abc-123"
  const { id } = useParams()
  const navigate = useNavigate()

  // Стан для завантажених даних позиції
  const [item, setItem] = useState(null)
  const [fetching, setFetching] = useState(true)   // завантаження даних сторінки
  const [fetchError, setFetchError] = useState(null)

  // ── Стан для секції 1: текстові дані ──────────────────────────────────────
  const [infoValues, setInfoValues] = useState({ inventory_name: '', description: '' })
  const [infoLoading, setInfoLoading] = useState(false)  // йде PUT запит
  const [infoError, setInfoError] = useState(null)        // помилка запиту
  const [infoSuccess, setInfoSuccess] = useState(false)   // запит успішний

  // ── Стан для секції 2: фото ────────────────────────────────────────────────
  const [photoFile, setPhotoFile] = useState(null)        // новий файл фото
  const [photoPreview, setPhotoPreview] = useState(null)  // прев'ю нового фото
  const [photoLoading, setPhotoLoading] = useState(false)
  const [photoError, setPhotoError] = useState(null)
  const [photoSuccess, setPhotoSuccess] = useState(false)

  // При завантаженні сторінки — отримуємо дані позиції за id
  // Заповнюємо форму існуючими значеннями
  useEffect(() => {
    inventoryApi.getById(id)
      .then(data => {
        setItem(data)
        // Заповнюємо поля форми поточними значеннями
        setInfoValues({ inventory_name: data.inventory_name, description: data.description || '' })
      })
      .catch(() => setFetchError('Не вдалося завантажити дані'))
      .finally(() => setFetching(false))
  }, [id]) // [id] — перезапустити якщо id в URL зміниться

  // Обробник змін в полях секції 1
  const handleInfoChange = e => {
    const { name, value } = e.target
    setInfoValues(prev => ({ ...prev, [name]: value }))
  }

  // Відправка текстових даних — PUT /inventory/:id з JSON
  const handleInfoSubmit = async e => {
    e.preventDefault()
    if (!infoValues.inventory_name.trim()) {
      setInfoError("Назва обов'язкова")
      return
    }
    setInfoLoading(true)
    setInfoError(null)
    setInfoSuccess(false)
    try {
      // Відправляємо тільки текст — без фото
      // Content-Type буде application/json (встановлюється в inventoryApi)
      await inventoryApi.updateInfo(id, {
        inventory_name: infoValues.inventory_name,
        description: infoValues.description,
      })
      setInfoSuccess(true)
      // Ховаємо повідомлення про успіх через 3 секунди
      setTimeout(() => setInfoSuccess(false), 3000)
    } catch (err) {
      setInfoError(err.response?.data?.message || 'Помилка оновлення')
    } finally {
      setInfoLoading(false)
    }
  }

  // Обробник вибору нового файлу фото
  const handlePhotoChange = e => {
    const file = e.target.files[0]
    if (!file) return
    setPhotoFile(file)
    // FileReader конвертує файл у base64 для прев'ю — без запиту до сервера
    const reader = new FileReader()
    reader.onload = ev => setPhotoPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  // Відправка нового фото — PUT /inventory/:id/photo з multipart/form-data
  const handlePhotoSubmit = async e => {
    e.preventDefault()
    if (!photoFile) { setPhotoError('Оберіть нове фото'); return }
    setPhotoLoading(true)
    setPhotoError(null)
    setPhotoSuccess(false)
    try {
      // FormData — спеціальний об'єкт для передачі файлів через HTTP
      const fd = new FormData()
      fd.append('photo', photoFile) // додаємо файл з ключем 'photo'
      await inventoryApi.updatePhoto(id, fd)
      setPhotoSuccess(true)
      setTimeout(() => setPhotoSuccess(false), 3000)
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Помилка завантаження фото')
    } finally {
      setPhotoLoading(false)
    }
  }

  // Показуємо різні стани завантаження сторінки
  if (fetching) return <div className={styles.page}><div className={styles.loading}>Завантаження...</div></div>
  if (fetchError) return <div className={styles.page}><div className={styles.errorBox}>{fetchError}</div></div>

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Редагування: ${item.inventory_name}`}
        backTo={`/inventory/${id}`}
      />

      <div className={styles.sections}>

        {/* ── СЕКЦІЯ 01: Текстові дані ── */}
        {/* Відправляє PUT /inventory/:id з Content-Type: application/json */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionNum}>01</span>
            <div>
              <h2 className={styles.sectionTitle}>Основна інформація</h2>
              <p className={styles.sectionSub}>Назва та опис інвентарю (PUT /inventory/:id)</p>
            </div>
          </div>

          <form onSubmit={handleInfoSubmit} className={styles.form} noValidate>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="inventory_name">
                Назва <span className={styles.req}>*</span>
              </label>
              <input
                id="inventory_name"
                name="inventory_name"
                className={styles.input}
                value={infoValues.inventory_name}
                onChange={handleInfoChange}
                disabled={infoLoading}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="description">Опис</label>
              <textarea
                id="description"
                name="description"
                className={styles.textarea}
                value={infoValues.description}
                onChange={handleInfoChange}
                rows={4}
                disabled={infoLoading}
              />
            </div>
            {/* Показуємо або помилку або успіх — не обидва одночасно */}
            {infoError && <p className={styles.errorMsg}>{infoError}</p>}
            {infoSuccess && <p className={styles.successMsg}>✓ Дані оновлено</p>}
            <button type="submit" className={styles.btnSave} disabled={infoLoading}>
              {infoLoading ? <span className={styles.spinner} /> : 'Зберегти зміни'}
            </button>
          </form>
        </section>

        {/* ── СЕКЦІЯ 02: Фото ── */}
        {/* Відправляє PUT /inventory/:id/photo з Content-Type: multipart/form-data */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionNum}>02</span>
            <div>
              <h2 className={styles.sectionTitle}>Фотографія</h2>
              <p className={styles.sectionSub}>Оновлення зображення (PUT /inventory/:id/photo)</p>
            </div>
          </div>

          <form onSubmit={handlePhotoSubmit} className={styles.form} noValidate>
            <div className={styles.photoGrid}>
              {/* Поточне фото — завантажується напряму з сервера */}
              <div className={styles.currentPhoto}>
                <span className={styles.photoLabel}>Поточне фото</span>
                <img
                  src={inventoryApi.getPhotoUrl(id)} // URL вигляду: http://localhost:3001/inventory/:id/photo
                  alt="current"
                  className={styles.photoImg}
                  onError={e => { e.target.style.opacity = '0.2' }} // якщо фото не завантажилось
                />
              </div>
              {/* Нове фото — показуємо прев'ю після вибору файлу */}
              <div className={styles.newPhoto}>
                <span className={styles.photoLabel}>Нове фото</span>
                <label className={styles.fileLabel} htmlFor="photo">
                  {photoPreview
                    ? <img src={photoPreview} alt="new" className={styles.photoImg} />
                    : <span className={styles.filePlaceholder}>⊕ Вибрати</span>
                  }
                </label>
                {/* Прихований input — відкривається кліком на label */}
                <input
                  id="photo"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handlePhotoChange}
                  disabled={photoLoading}
                />
              </div>
            </div>
            {photoError && <p className={styles.errorMsg}>{photoError}</p>}
            {photoSuccess && <p className={styles.successMsg}>✓ Фото оновлено</p>}
            {/* Кнопка заблокована якщо файл ще не вибрано */}
            <button type="submit" className={styles.btnSave} disabled={photoLoading || !photoFile}>
              {photoLoading ? <span className={styles.spinner} /> : 'Завантажити фото'}
            </button>
          </form>
        </section>

      </div>
    </div>
  )
}