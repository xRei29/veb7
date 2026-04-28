import { createContext, useContext, useState, useCallback } from 'react'
import { inventoryApi } from '../services/inventoryApi.js'

const InventoryContext = createContext(null)

export function InventoryProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await inventoryApi.getAll()
      setItems(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Помилка завантаження даних')
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteItem = useCallback(async (id) => {
    await inventoryApi.delete(id)
    setItems(prev => prev.filter(item => item.id !== id))
  }, [])

  return (
    <InventoryContext.Provider value={{ items, loading, error, fetchAll, deleteItem }}>
      {children}
    </InventoryContext.Provider>
  )
}

export function useInventory() {
  const ctx = useContext(InventoryContext)
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider')
  return ctx
}
