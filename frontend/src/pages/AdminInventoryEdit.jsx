import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { inventoryApi } from '../services/inventoryApi.js'
import PageHeader from '../components/layout/PageHeader.jsx'
import styles from './AdminInventoryEdit.module.css'

export default function AdminInventoryEdit() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [item, setItem] = useState(null)
  const [fetching, setFetching] = useState(true)
  const [fetchError, setFetchError] = useState(null)

  // Section 1 – text info
  const [infoValues, setInfoValues] = useState({ inventory_name: '', description: '' })
  const [infoLoading, setInfoLoading] = useState(false)
  const [infoError, setInfoError] = useState(null)
  const [infoSuccess, setInfoSuccess] = useState(false)

  // Section 2 – photo
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [photoLoading, setPhotoLoading] = useState(false)
  const [photoError, setPhotoError] = useState(null)
  const [photoSuccess, setPhotoSuccess] = useState(false)

  useEffect(() => {
    inventoryApi.getById(id)
      .then(data => {
        setItem(data)
        setInfoValues({ inventory_name: data.inventory_name, description: data.description || '' })
      })
      .catch(() => setFetchError('Не вдалося завантажити дані'))
      .finally(() => setFetching(false))
  }, [id])

  const handleInfoChange = e => {
    const { name, value } = e.target
    setInfoValues(prev => ({ ...prev, [name]: value }))
  }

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
      await inventoryApi.updateInfo(id, {
        inventory_name: infoValues.inventory_name,
        description: infoValues.description,
      })
      setInfoSuccess(true)
      setTimeout(() => setInfoSuccess(false), 3000)
    } catch (err) {
      setInfoError(err.response?.data?.message || 'Помилка оновлення')
    } finally {
      setInfoLoading(false)
    }
  }

  const handlePhotoChange = e => {
    const file = e.target.files[0]
    if (!file) return
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = ev => setPhotoPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handlePhotoSubmit = async e => {
    e.preventDefault()
    if (!photoFile) { setPhotoError('Оберіть нове фото'); return }
    setPhotoLoading(true)
    setPhotoError(null)
    setPhotoSuccess(false)
    try {
      const fd = new FormData()
      fd.append('photo', photoFile)
      await inventoryApi.updatePhoto(id, fd)
      setPhotoSuccess(true)
      setTimeout(() => setPhotoSuccess(false), 3000)
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Помилка завантаження фото')
    } finally {
      setPhotoLoading(false)
    }
  }

  if (fetching) return <div className={styles.page}><div className={styles.loading}>Завантаження...</div></div>
  if (fetchError) return <div className={styles.page}><div className={styles.errorBox}>{fetchError}</div></div>

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Редагування: ${item.inventory_name}`}
        backTo={`/inventory/${id}`}
      />

      <div className={styles.sections}>
        {/* ── Section 1: Text info ── */}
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
                className={`${styles.input} ${infoError && !infoValues.inventory_name.trim() ? styles.inputError : ''}`}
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
            {infoError && <p className={styles.errorMsg}>{infoError}</p>}
            {infoSuccess && <p className={styles.successMsg}>✓ Дані оновлено</p>}
            <button type="submit" className={styles.btnSave} disabled={infoLoading}>
              {infoLoading ? <span className={styles.spinner} /> : 'Зберегти зміни'}
            </button>
          </form>
        </section>

        {/* ── Section 2: Photo ── */}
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
              <div className={styles.currentPhoto}>
                <span className={styles.photoLabel}>Поточне фото</span>
                <img
                  src={inventoryApi.getPhotoUrl(id)}
                  alt="current"
                  className={styles.photoImg}
                  onError={e => { e.target.style.opacity = '0.2' }}
                />
              </div>
              <div className={styles.newPhoto}>
                <span className={styles.photoLabel}>Нове фото</span>
                <label
                  className={`${styles.fileLabel} ${photoError ? styles.fileLabelError : ''}`}
                  htmlFor="photo"
                >
                  {photoPreview
                    ? <img src={photoPreview} alt="new" className={styles.photoImg} />
                    : <span className={styles.filePlaceholder}>⊕ Вибрати</span>
                  }
                </label>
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
            <button type="submit" className={styles.btnSave} disabled={photoLoading || !photoFile}>
              {photoLoading ? <span className={styles.spinner} /> : 'Завантажити фото'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
