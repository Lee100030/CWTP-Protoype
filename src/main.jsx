import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { MediaProvider } from './context/MediaContext.jsx'
import { SiteProvider } from './context/SiteContext.jsx'

document.documentElement.classList.add('js')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SiteProvider>
      <MediaProvider>
        <App />
      </MediaProvider>
    </SiteProvider>
  </StrictMode>,
)
