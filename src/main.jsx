import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { initApi } from './services'
import { AuthProvider } from './context/Auth'
import { ToastProvider } from './components/ui'
import './styles/base.css'
import './styles/components.css'
import './styles/pages.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

initApi()
  .then(() => root.render(
    <React.StrictMode>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </React.StrictMode>,
  ))
  .catch((error) => {
    console.error(error)
    root.render(
      <main className="crash">
        <h1>Le site ne peut pas démarrer</h1>
        <p>{error.code === 'app/config'
          ? 'Les clés Firebase manquent. Copie .env.example en .env.local et remplis-le, ou lance « npm run demo ».'
          : 'Recharge la page dans un instant.'}</p>
      </main>,
    )
  })
