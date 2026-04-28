import { inventoryApi } from '../../services/inventoryApi.js'
import styles from './InventoryDetails.module.css'

export default function InventoryDetails({ item }) {
  return (
    <div className={styles.card}>
      <div className={styles.imageWrap}>
        <img
          src={inventoryApi.getPhotoUrl(item.id)}
          alt={item.inventory_name}
          className={styles.image}
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.nextSibling.style.display = 'flex'
          }}
        />
        <div className={styles.imageFallback} style={{ display: 'none' }}>
          <span>Немає зображення</span>
        </div>
      </div>

      <div className={styles.info}>
        <span className={styles.idBadge}>ID: {item.id}</span>
        <h1 className={styles.title}>{item.inventory_name}</h1>
        {item.description ? (
          <p className={styles.description}>{item.description}</p>
        ) : (
          <p className={styles.noDesc}>Опис відсутній</p>
        )}
      </div>
    </div>
  )
}
