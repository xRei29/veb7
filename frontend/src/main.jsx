import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { InventoryProvider } from './store/InventoryContext.jsx'

// main.jsx — точка входу застосунку, перший файл який виконується
// React вставляє весь застосунок в div з id="root" який є в index.html

ReactDOM.createRoot(
  document.getElementById('root') // знаходимо div#root в HTML
).render(
  // StrictMode — режим розробки, допомагає знаходити потенційні проблеми
  // В продакшені не впливає на поведінку
  <React.StrictMode>

    {/* BrowserRouter — дає доступ до маршрутизації всьому застосунку
        Завдяки йому працюють NavLink, useNavigate, useParams в будь-якому компоненті */}
    <BrowserRouter>

      {/* InventoryProvider — надає глобальний стан інвентарю всьому застосунку
          Будь-який компонент всередині може викликати useInventory()
          і отримати доступ до items, loading, error, fetchAll, deleteItem */}
      <InventoryProvider>
        <App />
      </InventoryProvider>

    </BrowserRouter>
  </React.StrictMode>,
)