import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout.jsx'
import AdminInventory from './pages/AdminInventory.jsx'
import AdminInventoryCreate from './pages/AdminInventoryCreate.jsx'
import AdminInventoryEdit from './pages/AdminInventoryEdit.jsx'
import AdminInventoryDetails from './pages/AdminInventoryDetails.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="/inventory" replace />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="inventory/create" element={<AdminInventoryCreate />} />
        <Route path="inventory/:id/edit" element={<AdminInventoryEdit />} />
        <Route path="inventory/:id" element={<AdminInventoryDetails />} />
      </Route>
    </Routes>
  )
}
