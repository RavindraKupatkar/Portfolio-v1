import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles/index.css'

const container = document.getElementById('root')!

const tree = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

/**
 * The build prerenders real HTML into #root, so in production we hydrate it
 * rather than throwing it away and re-rendering. Falls back to createRoot when
 * the container is empty (e.g. `vite dev`).
 */
if (container.hasChildNodes()) {
  hydrateRoot(container, tree)
} else {
  createRoot(container).render(tree)
}
