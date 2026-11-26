import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { hideSplashWhenReady } from './splash'
import { PostsApi } from './lib/posts'
import './globals.css'

// Keep the loading screen up until the first posts are in (pages read this same cached request)
hideSplashWhenReady(PostsApi.getAllCached())

const elem = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (import.meta.hot) {
  // Keep the same root across hot reloads
  const root = (import.meta.hot.data.root ??= createRoot(elem))
  root.render(app)
} else {
  createRoot(elem).render(app)
}
