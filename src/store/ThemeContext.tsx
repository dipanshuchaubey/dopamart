import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode
} from "react"

type Theme = "light" | "dark"

interface ThemeContextValue {
  theme: Theme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem("dopamart-theme")
      if (saved === "light" || saved === "dark") return saved
    } catch (e) {
      console.error("Failed to read theme", e)
    }

    return "dark"
  })

  useEffect(() => {
    try {
      localStorage.setItem("dopamart-theme", theme)
    } catch (e) {
      console.error("Failed to save theme", e)
    }

    const metaThemeColor = document.querySelector('meta[name="theme-color"]')

    if (theme === "light") {
      document.documentElement.classList.add("light-mode")
      if (metaThemeColor) {
        metaThemeColor.setAttribute("content", "#ffffff")
      }
    } else {
      document.documentElement.classList.remove("light-mode")
      if (metaThemeColor) {
        metaThemeColor.setAttribute("content", "#0a0a0f")
      }
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"))
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
