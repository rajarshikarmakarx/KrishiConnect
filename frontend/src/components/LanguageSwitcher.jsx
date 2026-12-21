import React, { useState, useRef, useEffect } from 'react'
import { Globe, Check, ChevronDown } from 'lucide-react'
import { useTranslation, LANGUAGES } from '../i18n'

const SHORT_CODES = {
  en: 'EN',
  bn: 'বাং',
  hi: 'हिं',
  mr: 'मरा',
  te: 'తె',
  ta: 'த',
  gu: 'ગુ',
  kn: 'ಕ',
  ml: 'മ',
  pa: 'ਪੰ',
  or: 'ଓ',
  as: 'অ'
}

export default function LanguageSwitcher({
  variant = 'dropdown', // 'dropdown' | 'pills' | 'header' | 'minimal'
  className = '',
  dark = false
}) {
  const { language, setLanguage } = useTranslation()
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const currentLangObj = LANGUAGES.find(l => l.code === language) || LANGUAGES[0]

  if (variant === 'pills') {
    return (
      <div className={`inline-flex items-center p-0.5 rounded bg-[#F2F3EE] dark:bg-white/5 border border-[#DFE3DC] ${className}`}>
        {LANGUAGES.map((lang) => {
          const isActive = language === lang.code
          return (
            <button
              key={lang.code}
              id={`lang-btn-${lang.code}`}
              type="button"
              onClick={() => setLanguage(lang.code)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-[#15241D] text-[#13462E] dark:text-white border border-[#DFE3DC]'
                  : 'text-[#526058] hover:text-[#16211B]'
              }`}
            >
              <span>{lang.native}</span>
            </button>
          )
        })}
      </div>
    )
  }

  const isHeader = variant === 'header' || dark
  const isMinimal = variant === 'minimal'

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <button
        id="btn-language-switcher"
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Change Language"
        className={`flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer shrink-0 ${
          isHeader
            ? 'px-2 py-1.5 rounded text-emerald-100 hover:text-white hover:bg-white/10'
            : isMinimal
            ? 'px-2 py-1.5 rounded text-[#35413A] dark:text-[#C5D2C9] hover:text-[#13462E]'
            : 'px-2.5 py-1.5 rounded bg-white dark:bg-[#101B16] hover:bg-[#F2F3EE] text-[#16211B] dark:text-white border border-[#DFE3DC]'
        }`}
      >
        {isMinimal && <Globe className="w-3.5 h-3.5 text-[#526058] dark:text-[#9EB0A4] shrink-0" />}
        <span className="sm:hidden font-semibold">{SHORT_CODES[language] || currentLangObj.code.toUpperCase()}</span>
        <span className="hidden sm:inline">{currentLangObj.native}</span>
        <ChevronDown className={`w-3 h-3 opacity-70 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-1.5 w-56 max-w-[calc(100vw-1.5rem)] max-h-[70vh] overflow-y-auto rounded bg-white dark:bg-[#101B16] text-[#16211B] dark:text-white shadow-lg border border-[#DFE3DC] z-50 py-1 animate-fade-in origin-top-right divide-y divide-[#EFEFEF] dark:divide-white/5"
        >
          <div className="sticky top-0 z-10 bg-[#FAF9F5] dark:bg-[#0D1712] px-3.5 py-2 border-b border-[#E2E5DE] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#647169]">
            Select Language / भाषा / ভাষা
          </div>
          {LANGUAGES.map((lang) => {
            const isActive = language === lang.code
            return (
              <button
                key={lang.code}
                id={`lang-select-${lang.code}`}
                type="button"
                onClick={() => {
                  setLanguage(lang.code)
                  setOpen(false)
                }}
                className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EAF0EA] dark:bg-[#13462E]/40 text-[#13462E] dark:text-emerald-300 font-semibold'
                    : 'text-[#35413A] dark:text-slate-300 hover:bg-[#FAF9F5] dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm">{lang.flag}</span>
                  <div>
                    <p className="leading-tight font-medium text-[#16211B] dark:text-slate-200">{lang.native}</p>
                    <p className="text-[10px] text-[#647169] font-normal">{lang.label}</p>
                  </div>
                </div>
                {isActive && <Check className="w-3.5 h-3.5 text-[#13462E] dark:text-emerald-400 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
