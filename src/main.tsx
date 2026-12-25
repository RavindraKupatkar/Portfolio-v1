import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import { startCounting } from './count.ts'
import './styles/index.css'

// outside React, so StrictMode cannot run it twice
startCounting()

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
