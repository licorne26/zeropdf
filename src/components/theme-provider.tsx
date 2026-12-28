import { createContext, useContext, useEffect, useState } from "react"
import {
  type Theme,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  getStoredTheme,
  saveStoredTheme,
  resolveTheme,
  applyThemeToElement,
} from "@/lib/theme"

export type { Theme }

export type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

export type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined)

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
  storageKey = THEME_STORAGE_KEY,
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() =>
    getStoredTheme(storageKey, defaultTheme)
  )

  useEffect(() => {
    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
      applyThemeToElement(resolveTheme("system", mediaQuery.matches))

      const handleChange = (e: MediaQueryListEvent) => {
        applyThemeToElement(resolveTheme("system", e.matches))
      }

      mediaQuery.addEventListener("change", handleChange)
      return () => mediaQuery.removeEventListener("change", handleChange)
    }

    applyThemeToElement(resolveTheme(theme, false))
  }, [theme])

  const toggleTheme = () => {
    const isDark =
      theme === "dark" ||
      (theme === "system" &&
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)

    const next = isDark ? "light" : "dark"
    saveStoredTheme(next, storageKey)
    setTheme(next)
  }

  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      saveStoredTheme(newTheme, storageKey)
      setTheme(newTheme)
    },
    toggleTheme,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = (): ThemeProviderState => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
