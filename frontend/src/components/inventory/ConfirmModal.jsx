import { useEffect } from 'react'
import styles from './ConfirmModal.module.css'

// Модальне вікно підтвердження — з'являється перед небезпечними діями (видалення)
// Патерн: спочатку запитати користувача, потім виконати дію
// Props:
//   isOpen — чи показувати модал
//   title — заголовок (наприклад "Видалити позицію?")
//   message — детальний текст повідомлення
//   onConfirm — функція яка викликається при натисканні "Видалити"
//   onCancel — функція яка закриває модал
//   loading — true поки виконується запит видалення
export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, loading }) {

  // Блокуємо прокрутку сторінки поки модал відкритий
  // Це стандартна UX практика — фокус має бути на модалі
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden' // забороняємо скролінг
    } else {
      document.body.style.overflow = ''        // відновлюємо скролінг
    }
    // Функція очищення — виконується при розмонтуванні компонента
    // Важливо відновити скролінг якщо компонент зникне поки модал відкритий
    return () => { document.body.style.overflow = '' }
  }, [isOpen]) // [isOpen] — перезапустити ефект коли змінюється isOpen

  // Якщо модал закритий — нічого не рендеримо (null = порожньо)
  // Це ефективніше ніж приховувати через CSS бо компонент не існує в DOM
  if (!isOpen) return null

  return (
    // Оверлей — затемнений фон за модалом
    // onClick на оверлеї закриває модал (клік поза модалом = скасування)
    <div className={styles.overlay} onClick={onCancel}>

      {/* e.stopPropagation() — зупиняємо "спливання" кліку
          Без цього клік всередині модала закривав би його через оверлей */}
      <div className={styles.modal} onClick={e => e.stopPropagation()}>

        <div className={styles.icon}>⚠</div>
        <h2 className={styles.title}>{title || 'Підтвердження'}</h2>
        <p className={styles.message}>{message || 'Ви впевнені?'}</p>

        <div className={styles.actions}>
          {/* Скасувати — закриває модал без виконання дії */}
          <button className={styles.btnCancel} onClick={onCancel} disabled={loading}>
            Скасувати
          </button>

          {/* Видалити — виконує дію
              Поки йде запит показуємо spinner і блокуємо обидві кнопки */}
          <button className={styles.btnConfirm} onClick={onConfirm} disabled={loading}>
            {loading ? <span className={styles.spinner} /> : 'Видалити'}
          </button>
        </div>

      </div>
    </div>
  )
}