import { useEffect } from 'react'
import styles from './ConfirmModal.module.css'

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, loading }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.icon}>⚠</div>
        <h2 className={styles.title}>{title || 'Підтвердження'}</h2>
        <p className={styles.message}>{message || 'Ви впевнені?'}</p>
        <div className={styles.actions}>
          <button className={styles.btnCancel} onClick={onCancel} disabled={loading}>
            Скасувати
          </button>
          <button className={styles.btnConfirm} onClick={onConfirm} disabled={loading}>
            {loading ? <span className={styles.spinner} /> : 'Видалити'}
          </button>
        </div>
      </div>
    </div>
  )
}
