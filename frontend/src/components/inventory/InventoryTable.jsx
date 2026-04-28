import { useNavigate } from 'react-router-dom'
import { inventoryApi } from '../../services/inventoryApi.js'
import styles from './InventoryTable.module.css'

export default function InventoryTable({ items, onDeleteRequest }) {
  const navigate = useNavigate()

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>Фото</th>
            <th className={styles.th}>Назва</th>
            <th className={styles.th}>Опис</th>
            <th className={`${styles.th} ${styles.actions}`}>Дії</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={styles.row}>
              <td className={styles.td}>
                <div className={styles.photoWrap}>
                  <img
                    src={inventoryApi.getPhotoUrl(item.id)}
                    alt={item.inventory_name}
                    className={styles.photo}
                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                  />
                  <div className={styles.photoFallback} style={{ display: 'none' }}>?</div>
                </div>
              </td>
              <td className={styles.td}>
                <span className={styles.name}>{item.inventory_name}</span>
              </td>
              <td className={styles.td}>
                <span className={styles.desc}>
                  {item.description
                    ? item.description.length > 80
                      ? item.description.slice(0, 80) + '…'
                      : item.description
                    : <span className={styles.empty}>—</span>
                  }
                </span>
              </td>
              <td className={`${styles.td} ${styles.actionsTd}`}>
                <button
                  className={`${styles.btn} ${styles.btnView}`}
                  onClick={() => navigate(`/inventory/${item.id}`)}
                  title="Переглянути"
                >
                  ◉
                </button>
                <button
                  className={`${styles.btn} ${styles.btnEdit}`}
                  onClick={() => navigate(`/inventory/${item.id}/edit`)}
                  title="Редагувати"
                >
                  ✎
                </button>
                <button
                  className={`${styles.btn} ${styles.btnDelete}`}
                  onClick={() => onDeleteRequest(item)}
                  title="Видалити"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
