import React, { useState, useRef, useEffect } from 'react'
import { Bell, CheckCheck, Trash2, X, AlertTriangle, CheckCircle2, Clock, Sparkles, Activity } from 'lucide-react'
import { useNotifications } from '../NotificationContext'
import { useTranslation } from '../i18n'

export default function NotificationCenter({ className = '', dark = false, headerVariant = false, labelPrefix = 'Alerts' }) {
  const { t, formatNumber } = useTranslation()
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, clearAll } = useNotifications()
  const [isOpen, setIsOpen] = useState(false)
  const [filter, setFilter] = useState('all')
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const displayedNotifications = filter === 'unread'
    ? notifications.filter((n) => !n.read)
    : notifications

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return t('common.time_just_now')
    try {
      const diffMs = Date.now() - new Date(timestamp).getTime()
      const diffSec = Math.floor(diffMs / 1000)
      if (diffSec < 60) return t('common.time_just_now')
      const diffMin = Math.floor(diffSec / 60)
      if (diffMin < 60) return t('common.time_mins_ago', { min: diffMin })
      const diffHour = Math.floor(diffMin / 60)
      if (diffHour < 24) return t('common.time_hours_ago', { hour: diffHour })
      const diffDay = Math.floor(diffHour / 24)
      return t('common.time_days_ago', { day: diffDay })
    } catch {
      return t('common.time_just_now')
    }
  }

  const getIcon = (type) => {
    switch (type) {
      case 'queue':
        return <Clock className="w-3.5 h-3.5 text-[#13462E]" />
      case 'assay':
        return <Activity className="w-3.5 h-3.5 text-blue-700" />
      case 'payment':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[#13462E]" />
      case 'alert':
        return <AlertTriangle className="w-3.5 h-3.5 text-[#9A5B13]" />
      case 'success':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[#13462E]" />
      default:
        return <Sparkles className="w-3.5 h-3.5 text-[#13462E]" />
    }
  }

  const getIconBg = (type) => {
    switch (type) {
      case 'alert':
        return 'bg-[#F8F0DC] border-[#E6D5AD]'
      case 'assay':
        return 'bg-blue-50 border-blue-200'
      default:
        return 'bg-[#EAF0EA] border-[#D4DFD4]'
    }
  }

  const isDarkHeader = dark || headerVariant

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        id="btn-notification-bell"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        className={`relative px-2 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
          isDarkHeader
            ? 'text-emerald-100 hover:text-white hover:bg-white/10'
            : 'text-[#35413A] hover:text-[#16211B] hover:bg-[#F2F3EE] border border-[#DFE3DC] bg-white'
        }`}
      >
        <Bell className="w-3.5 h-3.5 sm:hidden" />
        <span className="hidden sm:inline">
          {labelPrefix} {unreadCount > 0 ? `(${formatNumber(unreadCount)})` : notifications.length > 0 ? `(${formatNumber(notifications.length)})` : ''}
        </span>
        {unreadCount > 0 && (
          <span className="sm:hidden inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#C4953F] text-[10px] font-bold text-white">
            {formatNumber(unreadCount)}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 rounded shadow-xl border border-[#DFE3DC] bg-white dark:bg-[#101B16] text-[#16211B] dark:text-white z-50 overflow-hidden animate-fade-in origin-top-right"
        >
          <div className="px-4 py-3 border-b border-[#E2E5DE] bg-[#FAF9F5] dark:bg-[#0D1712] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-[#16211B] dark:text-white">{t('notifications.center_title')}</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#EAF0EA] text-[#13462E] border border-[#D4DFD4]">
                  {t('notifications.new_count', { count: unreadCount })}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  title={t('notifications.mark_all_read')}
                  className="px-2 py-1 rounded text-xs font-medium text-[#13462E] dark:text-emerald-300 hover:bg-[#EAF0EA] dark:hover:bg-white/5 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('notifications.mark_all_read')}</span>
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  title={t('notifications.clear_all')}
                  className="p-1.5 rounded text-[#647169] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded text-[#647169] hover:text-[#16211B] hover:bg-[#EAECE6] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {notifications.length > 0 && (
            <div className="flex px-3 py-1.5 border-b border-[#E2E5DE] bg-[#FAF9F5]/60 text-xs font-medium text-[#526058] gap-1">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-white dark:bg-[#15241D] text-[#16211B] dark:text-white font-semibold border border-[#DFE3DC]'
                    : 'hover:text-[#16211B]'
                }`}
              >
                {t('notifications.tab_all', { count: notifications.length })}
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                  filter === 'unread'
                    ? 'bg-white dark:bg-[#15241D] text-[#16211B] dark:text-white font-semibold border border-[#DFE3DC]'
                    : 'hover:text-[#16211B]'
                }`}
              >
                {t('notifications.tab_unread', { count: unreadCount })}
              </button>
            </div>
          )}

          <div className="max-h-[340px] overflow-y-auto divide-y divide-[#EFEFEF] dark:divide-white/5">
            {displayedNotifications.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <div className="w-10 h-10 mx-auto mb-2.5 rounded flex items-center justify-center bg-[#FAF9F5] border border-[#DFE3DC] text-[#647169]">
                  <Bell className="w-4 h-4 opacity-50" />
                </div>
                <p className="text-sm font-semibold text-[#16211B] dark:text-slate-200">
                  {filter === 'unread' ? t('notifications.empty_unread_title') : t('notifications.empty_all_title')}
                </p>
                <p className="text-xs text-[#647169] mt-1 max-w-[240px] mx-auto leading-relaxed">
                  {filter === 'unread'
                    ? t('notifications.empty_unread_desc')
                    : t('notifications.empty_all_desc')}
                </p>
              </div>
            ) : (
              displayedNotifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.read && markAsRead(n.id)}
                  className={`px-3.5 py-3 text-left transition-colors cursor-pointer group flex items-start gap-3 ${
                    n.read
                      ? 'bg-white dark:bg-[#101B16] hover:bg-[#FAF9F5] text-[#526058]'
                      : 'bg-[#F2F5F0] dark:bg-[#15241D] hover:bg-[#EAF0EA] text-[#16211B]'
                  }`}
                >
                  <div className={`w-7 h-7 rounded border flex items-center justify-center shrink-0 mt-0.5 ${getIconBg(n.type)}`}>
                    {getIcon(n.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-xs truncate ${n.read ? 'font-medium' : 'font-semibold text-[#16211B] dark:text-white'}`}>
                        {n.title}
                      </p>
                      <span className="text-[10px] text-[#647169] shrink-0">
                        {formatTimeAgo(n.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-[#526058] dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                      {n.message}
                    </p>
                  </div>

                  <div className="shrink-0 flex items-center gap-1 self-center">
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-[#13462E] shrink-0" title={t('notifications.unread_dot')} />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeNotification(n.id)
                      }}
                      title={t('notifications.remove_notification')}
                      className="opacity-0 group-hover:opacity-100 p-1 text-[#647169] hover:text-red-600 transition-opacity cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-4 py-2 border-t border-[#E2E5DE] bg-[#FAF9F5] dark:bg-[#0D1712] text-[11px] flex items-center justify-between font-mono text-[#647169]">
            <span>{t('notifications.ingest_active')}</span>
            <span className="flex items-center gap-1.5 text-[#13462E] dark:text-emerald-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#237A50]" />
              {t('notifications.connected')}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
