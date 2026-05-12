import { Outlet, NavLink } from 'react-router-dom'
import styles from './AdminLayout.module.css'

// AdminLayout — каркас всього адмін-розділу
// Рендерить бокову панель яка ЗАВЖДИ видна при переході між сторінками
// Завдяки вкладеним маршрутам в App.jsx — всі сторінки відображаються всередині цього layout
export default function AdminLayout() {
  return (
    // Головна обгортка: flex контейнер — бокова панель | основний контент
    <div className={styles.shell}>

      {/* Бокова панель з навігацією */}
      <aside className={styles.sidebar}>

        {/* Логотип / назва застосунку */}
        <div className={styles.logo}>
          <span className={styles.logoIcon}>▣</span>
          <span className={styles.logoText}>WAREHOUSE</span>
        </div>

        {/* Навігаційне меню */}
        <nav className={styles.nav}>
          {/* Лаб. 7 — адмін панель */}
          <NavLink
            to="/inventory"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>≡</span>
            Інвентар
          </NavLink>

          {/* Лаб. 8 — галерея */}
          <NavLink
            to="/gallery"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>⊞</span>
            Галерея
          </NavLink>

          {/* Лаб. 8 — улюблені */}
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>♥</span>
            Улюблені
          </NavLink>
        </nav>

        <div className={styles.sidebarFooter}>
          <span className={styles.version}>v2.0.0</span>
        </div>
      </aside>

      {/* Основний контент — тут відображаються всі дочірні сторінки
          Outlet — це "дірка" в яку React Router підставляє поточну сторінку
          При переході на /inventory — тут з'явиться AdminInventory
          При переході на /inventory/create — AdminInventoryCreate і т.д. */}
      <main className={styles.main}>
        <Outlet />
      </main>

    </div>
  )
}