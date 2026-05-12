import { useNavigate } from 'react-router-dom'
import styles from './PageHeader.module.css'

// Реюзабельний заголовок сторінки
// Використовується на всіх 4 сторінках — щоб не дублювати однаковий код
// Props:
//   title — головний заголовок сторінки
//   subtitle — підзаголовок (наприклад кількість позицій)
//   backTo — шлях для кнопки "← Назад" (якщо не передано — кнопки не буде)
//   actions — кнопки праворуч (наприклад "+ Додати")
export default function PageHeader({ title, subtitle, backTo, actions }) {
  const navigate = useNavigate()

  return (
    <div className={styles.header}>
      <div className={styles.left}>

        {/* Кнопка "← Назад" — показується тільки якщо передано backTo
            Умовний рендеринг: {backTo && <button>} = якщо backTo є — рендеримо кнопку */}
        {backTo && (
          <button className={styles.back} onClick={() => navigate(backTo)}>
            ← Назад
          </button>
        )}

        <div>
          <h1 className={styles.title}>{title}</h1>
          {/* Підзаголовок — теж умовний рендеринг */}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>

      {/* Слот для кнопок дій праворуч — батьківський компонент передає що хоче
          Наприклад AdminInventory передає кнопку "+ Додати" */}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  )
}