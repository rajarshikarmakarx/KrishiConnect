import React from 'react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../ThemeContext'

export default function ThemeToggle({ dark = false, className = '' }) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      id="btn-theme-toggle"
      type="button"
      onClick={toggleTheme}
      className={`p-1.5 rounded transition-colors duration-150 cursor-pointer flex items-center justify-center shrink-0 ${
        dark
          ? 'text-emerald-100 hover:text-white hover:bg-white/10'
          : 'text-[#526058] dark:text-amber-300 hover:text-[#16211B] dark:hover:text-white hover:bg-[#EAECE6] dark:hover:bg-white/10'
      } ${className}`}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-300" />
      ) : (
        <Moon className="w-4 h-4" />
      )}
    </button>
  )
}
