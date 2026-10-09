'use client'

import { createContext, useContext, useSyncExternalStore } from 'react'

type Theme = 'dark' | 'light'
const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({ theme: 'dark', setTheme: () => {} })
export function useTheme() { return useContext(ThemeContext) }

function subscribe(onChange: () => void) {
  function sync() {
    const theme = getSnapshot()
    document.documentElement.classList.remove('dark', 'light')
    document.documentElement.classList.add(theme)
    onChange()
  }
  function onStorage(event: StorageEvent) {
    if (event.key !== 'theme' && event.key !== null) return
    document.documentElement.classList.remove('dark', 'light')
    document.documentElement.classList.add(event.newValue === 'light' ? 'light' : 'dark')
    onChange()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener('theme-change', sync)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('theme-change', sync)
  }
}
function getSnapshot(): Theme {
  return document.documentElement.classList.contains('light') ? 'light' : 'dark'
}
function serverSnapshot(): Theme { return 'dark' }
function setTheme(theme: Theme) {
  try { localStorage.setItem('theme', theme) } catch { /* Storage may be disabled. */ }
  document.documentElement.classList.remove('dark', 'light')
  document.documentElement.classList.add(theme)
  window.dispatchEvent(new Event('theme-change'))
}
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, serverSnapshot)
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}
