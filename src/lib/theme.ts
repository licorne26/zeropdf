export type Theme = "dark" | "light" | "system"

export const DEFAULT_THEME: Theme = "system"
export const THEME_STORAGE_KEY = "zeropdf-theme"
export const FALLBACK_THEME_STORAGE_KEY = "vite-ui-theme"

/**
 * Retrieves the stored theme from localStorage, falling back to defaultTheme.
 */
export function getStoredTheme(
  storageKey: string = THEME_STORAGE_KEY,
  defaultTheme: Theme = DEFAULT_THEME
): Theme {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return defaultTheme
  }
  try {
    const item =
      (localStorage.getItem(storageKey) as Theme) ||
      (localStorage.getItem(FALLBACK_THEME_STORAGE_KEY) as Theme)
    if (item === "dark" || item === "light" || item === "system") {
      return item
    }
    return defaultTheme
  } catch {
    return defaultTheme
  }
}

/**
 * Persists the selected theme into localStorage.
 */
export function saveStoredTheme(
  theme: Theme,
  storageKey: string = THEME_STORAGE_KEY
): void {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return
  }
  try {
    localStorage.setItem(storageKey, theme)
  } catch {
    // Ignore storage quota or access errors
  }
}

/**
 * Resolves a given Theme ("dark", "light", or "system") into an actual mode ("dark" | "light").
 */
export function resolveTheme(
  theme: Theme,
  systemPrefersDark: boolean
): "dark" | "light" {
  if (theme === "system") {
    return systemPrefersDark ? "dark" : "light"
  }
  return theme
}

/**
 * Applies the resolved theme to a DOM root element and updates color-scheme and meta theme-color.
 */
export function applyThemeToElement(
  resolvedTheme: "dark" | "light",
  element?: HTMLElement | null
): void {
  const root =
    element ??
    (typeof document !== "undefined" ? document.documentElement : null)
  if (!root) return

  root.classList.remove("light", "dark")
  root.classList.add(resolvedTheme)
  root.style.colorScheme = resolvedTheme

  if (typeof document !== "undefined") {
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        "content",
        resolvedTheme === "dark" ? "#171717" : "#ffffff"
      )
    }
  }
}
