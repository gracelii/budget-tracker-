'use client'

import { createContext, useContext, useEffect, useState } from 'react'

export type ColorScheme = 'default' | 'pink' | 'midnight' | 'ocean' | 'forest'

interface ThemeContextType {
  colorScheme: ColorScheme
  setColorScheme: (scheme: ColorScheme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [colorScheme, setColorScheme] = useState<ColorScheme>('default')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('budget-color-scheme') as ColorScheme
    if (stored && ['default', 'pink', 'midnight', 'ocean', 'forest'].includes(stored)) {
      setColorScheme(stored)
    }
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('budget-color-scheme', colorScheme)
      document.documentElement.setAttribute('data-theme', colorScheme)
    }
  }, [colorScheme, mounted])

  if (!mounted) {
    return <>{children}</>
  }

  return (
    <ThemeContext.Provider value={{ colorScheme, setColorScheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
