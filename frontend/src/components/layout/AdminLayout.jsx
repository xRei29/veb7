import { Outlet, NavLink } from 'react-router-dom'
import styles from './AdminLayout.module.css'

export default function AdminLayout() {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>▣</span>
          <span className={styles.logoText}>WAREHOUSE</span>
        </div>
        <nav className={styles.nav}>
          <NavLink
            to="/inventory"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>≡</span>
            Інвентар
          </NavLink>
        </nav>
        <div className={styles.sidebarFooter}>
          <span className={styles.version}>v1.0.0</span>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
