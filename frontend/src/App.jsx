import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout.jsx'
import AdminInventory from './pages/AdminInventory.jsx'
import AdminInventoryCreate from './pages/AdminInventoryCreate.jsx'
import AdminInventoryEdit from './pages/AdminInventoryEdit.jsx'
import AdminInventoryDetails from './pages/AdminInventoryDetails.jsx'
import Gallery from './pages/Gallery.jsx'
import Favorites from './pages/Favorites.jsx'

// App — кореневий компонент застосунку
// Тут описана вся клієнтська маршрутизація (навігація між сторінками)
// Клієнтська маршрутизація = сторінка не перезавантажується,
// React сам підміняє компоненти залежно від URL
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="/inventory" replace />} />

        {/* Лаб. 7 — адмін панель */}
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="inventory/create" element={<AdminInventoryCreate />} />
        <Route path="inventory/:id/edit" element={<AdminInventoryEdit />} />
        <Route path="inventory/:id" element={<AdminInventoryDetails />} />

        {/* Лаб. 8 — галерея і улюблені */}
        <Route path="gallery" element={<Gallery />} />
        <Route path="favorites" element={<Favorites />} />
      </Route>
    </Routes>
  )
}