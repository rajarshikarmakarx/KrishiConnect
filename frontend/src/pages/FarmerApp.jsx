import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../AuthContext'
import { useNotifications } from '../NotificationContext'
import { useTranslation } from '../i18n'
import {
  MapPin,
  ChevronRight,
  History,
  LogOut,
  Ticket,
  User,
  ChevronDown,
  Settings,
  Scale,
  Award,
  Sparkles
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api'
import NotificationCenter from '../components/NotificationCenter'
import LanguageSwitcher from '../components/LanguageSwitcher'
import ThemeToggle from '../components/ThemeToggle'
import LiveQueueScreen from '../components/farmer/LiveQueueScreen'
import CentreList from '../components/farmer/CentreList'
import SlotBookingModal from '../components/farmer/SlotBookingModal'
import BookingToken from '../components/farmer/BookingToken'
import ProcurementStatus from '../components/farmer/ProcurementStatus'
import CompletionConfirmation from '../components/farmer/CompletionConfirmation'
import ProfileEdit from '../components/farmer/ProfileEdit'
import FarmerHistory from '../components/farmer/FarmerHistory'
import MspRatesModal from '../components/farmer/MspRatesModal'
import QualityStandardsModal from '../components/farmer/QualityStandardsModal'
import KrishiChatbotModal from '../components/farmer/KrishiChatbotModal'
import { useFarmerNotifications, useCentreQueue, useAdminQueue } from '../hooks/useRealtimeQueue'

function ProfileMenu({ user, logout, onEditProfile, onOpenMsp, onOpenStandards }) {
  const { t, translateLocation } = useTranslation()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        id="btn-profile-menu"
        onClick={() => setOpen(o => !o)}
        aria-label="User Profile"
        className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-white transition-colors cursor-pointer shrink-0 text-left"
      >
        <div className="w-7 h-7 sm:hidden bg-white/15 rounded flex items-center justify-center shrink-0">
          <User className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="hidden sm:flex flex-col text-right min-w-0">
          <span className="text-xs font-semibold text-white leading-tight truncate max-w-[140px] md:max-w-[180px] flex items-center gap-1">
            <span>{user.full_name}</span>
            <ChevronDown className={`w-3 h-3 text-emerald-200/80 transition-transform duration-150 shrink-0 ${open ? 'rotate-180' : ''}`} />
          </span>
          <span className="text-[10px] text-emerald-200/75 font-normal leading-tight truncate">
            {user.village ? translateLocation(`${user.village}, ${user.district}`) : t('nav.farmer_role')}
          </span>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#101B16] rounded shadow-xl border border-[#DFE3DC] z-50 overflow-hidden animate-fade-in origin-top-right">
          <div className="bg-[#FAF9F5] dark:bg-[#0D1712] p-4 border-b border-[#E2E5DE]">
            <p className="font-semibold text-[#16211B] dark:text-white text-sm">{user.full_name}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[#EAF0EA] text-[#13462E] border border-[#D4DFD4]">
                {t('nav.farmer_role')}
              </span>
              <span className="text-[#647169] text-xs font-mono">{user.mobile}</span>
            </div>
          </div>
          <div className="p-3 space-y-1 border-b border-[#E2E5DE]">
            {user.village && (
              <div className="flex items-center gap-2 px-1.5 py-1 text-xs text-[#526058]">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#13462E]" />
                <span className="truncate">{translateLocation(`${user.village}, ${user.district}`)}</span>
              </div>
            )}
            {user.farmer_id && (
              <div className="px-1.5 py-0.5 text-xs text-[#647169] font-mono truncate">{t('nav.id_prefix')} {user.farmer_id}</div>
            )}
          </div>
          <div className="p-1.5 space-y-0.5">
            <button
              id="btn-quality-standards-menu"
              onClick={() => { onOpenStandards(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#16211B] dark:text-slate-200 hover:bg-[#EAF0EA] dark:hover:bg-white/5 rounded transition-colors font-medium cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-[#13462E] shrink-0" />
              {t('nav.govt_quality_standards')}
            </button>
            <button
              id="btn-msp-rates-menu"
              onClick={() => { onOpenMsp(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#16211B] dark:text-slate-200 hover:bg-[#EAF0EA] dark:hover:bg-white/5 rounded transition-colors font-medium cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-[#9A5B13] shrink-0" />
              {t('nav.govt_msp_rates')}
            </button>
            <button
              onClick={() => { onEditProfile(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#16211B] dark:text-slate-200 hover:bg-[#F2F3EE] dark:hover:bg-white/5 rounded transition-colors font-medium cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[#647169] shrink-0" />
              {t('nav.edit_profile')}
            </button>
            <button
              id="btn-logout"
              onClick={() => { logout(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded transition-colors font-medium cursor-pointer border-t border-[#E2E5DE] mt-1 pt-2"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {t('nav.sign_out')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function FarmerApp() {
  const { user, token, logout } = useAuth()
  const { addNotification } = useNotifications()
  const { t, language, translateCrop, translateCentreName, formatNumber } = useTranslation()
  const [tab, setTab] = useState('centres')
  const [centres, setCentres] = useState([])
  const [loadingCentres, setLoadingCentres] = useState(true)
  const [activeQueue, setActiveQueue] = useState(null)
  const [loadingQueue, setLoadingQueue] = useState(true)
  const [selectedCentre, setSelectedCentre] = useState(null)
  const [showBooking, setShowBooking] = useState(false)
  const [prefilledBooking, setPrefilledBooking] = useState({ crop: 'Paddy', qty: '' })
  const [newToken, setNewToken] = useState(null)
  const [showProfileEdit, setShowProfileEdit] = useState(false)
  const [showMspModal, setShowMspModal] = useState(false)
  const [showQualityStandardsModal, setShowQualityStandardsModal] = useState(false)
  const [showChatbot, setShowChatbot] = useState(false)

  const [sessionCompletedEntryId, setSessionCompletedEntryId] = useState(null)
  const activeEntryIdRef = useRef(null)

  const TABS = [
    { id: 'centres', label: t('nav.centres'), icon: MapPin },
    { id: 'queue', label: t('nav.my_queue'), icon: Ticket },
    { id: 'history', label: t('nav.history'), icon: History },
  ]

  const loadCentres = useCallback(async (overrideUser) => {
    const activeUser = overrideUser || user
    try {
      const data = await api.getCentres(activeUser?.village, activeUser?.district)
      setCentres(data)
    } catch {
      toast.error(t('toasts.could_not_load_centres'))
    } finally {
      setLoadingCentres(false)
    }
  }, [user, t])

  const initialQueueLoadDone = useRef(false)

  const loadActiveQueue = useCallback(async () => {
    const isInitialLoad = !initialQueueLoadDone.current
    try {
      const data = await api.getMyActiveQueue()
      setActiveQueue(data)

      const entryId = data?.queue_entry?.id
      const status = data?.queue_entry?.status

      if (!data || status === 'CANCELLED') {
        if (newToken) setNewToken(null)
      }

      if (isInitialLoad) {
        if (data && status !== 'COMPLETED' && status !== 'CANCELLED') {
          activeEntryIdRef.current = entryId
          setTab('queue')
        }
      } else {
        if (status === 'COMPLETED' && (activeEntryIdRef.current === entryId || entryId === sessionCompletedEntryId)) {
          setSessionCompletedEntryId(entryId)
        } else if (status && status !== 'COMPLETED' && status !== 'CANCELLED') {
          activeEntryIdRef.current = entryId
        }
      }
    } catch {} finally {
      if (isInitialLoad) initialQueueLoadDone.current = true
      setLoadingQueue(false)
    }
  }, [sessionCompletedEntryId, newToken])

  const debounceTimerRef = useRef(null)
  const debouncedRefresh = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      loadActiveQueue()
      loadCentres()
    }, 250)
  }, [loadActiveQueue, loadCentres])

  useEffect(() => { loadCentres(); loadActiveQueue() }, [])

  useFarmerNotifications(
    user?.id,
    token,
    useCallback((data) => {
      if (data.type === 'PAYMENT_PAID') {
        setNewToken(null)
        if (data.queue_id || activeEntryIdRef.current) {
          setSessionCompletedEntryId(data.queue_id || activeEntryIdRef.current)
        }
        toast.success(t('toasts.dbt_paid_toast'), { id: 'farmer-payment-paid', duration: 4000 })
        addNotification({
          title: t('notifications.dbt_paid_title'),
          message: t('notifications.dbt_paid_msg'),
          type: 'payment',
          eventKey: `payment-${data.payment_id || data.token || Date.now()}`
        })
        debouncedRefresh()
      } else if (data.type === 'COMPLETED') {
        setNewToken(null)
        if (data.queue_id || activeEntryIdRef.current) {
          setSessionCompletedEntryId(data.queue_id || activeEntryIdRef.current)
        }
        toast.success(t('toasts.proc_completed_toast'), { id: 'farmer-proc-completed', duration: 3500 })
        addNotification({
          title: t('notifications.proc_completed_title'),
          message: t('notifications.proc_completed_msg'),
          type: 'success',
          eventKey: `completed-${data.queue_id || data.token || Date.now()}`
        })
        debouncedRefresh()
      } else if (data.type === 'CALLED') {
        const counterLabel = data.counter || t('queue.default_counter')
        toast(t('toasts.turn_called_toast', { counter: counterLabel }), { id: 'farmer-turn-called', duration: 4500, icon: '🔔' })
        addNotification({
          title: t('notifications.turn_called_title'),
          message: t('notifications.turn_called_msg', { counter: counterLabel }),
          type: 'queue',
          eventKey: `called-${data.queue_id || data.token || Date.now()}`
        })
        debouncedRefresh()
      } else if (data.type === 'PROCESSING') {
        toast(t('toasts.processing_toast'), { id: 'farmer-processing', duration: 3500, icon: '⚙️' })
        addNotification({
          title: t('notifications.processing_title'),
          message: t('notifications.processing_msg'),
          type: 'info',
          eventKey: `processing-${data.queue_id || data.token || Date.now()}`
        })
        debouncedRefresh()
      } else if (data.type === 'QUALITY_DECISION') {
        if (data.status === 'DEFERRED_SUN_DRYING') {
          toast(t('toasts.sun_drying_toast'), { id: 'farmer-sun-drying', duration: 4000, icon: '☀️' })
          addNotification({
            title: t('notifications.sun_drying_title'),
            message: t('notifications.sun_drying_msg'),
            type: 'assay',
            eventKey: `deferral-${data.queue_id || data.token || Date.now()}`
          })
        } else if (data.status === 'REJECTED') {
          toast.error(t('toasts.rejected_toast'), { id: 'farmer-rejected', duration: 4500 })
          addNotification({
            title: t('notifications.rejection_title'),
            message: t('notifications.rejection_msg'),
            type: 'alert',
            eventKey: `rejected-${data.queue_id || data.token || Date.now()}`
          })
        }
        debouncedRefresh()
      } else if (data.type === 'CANCELLED') {
        setNewToken(null)
        setActiveQueue(null)
        activeEntryIdRef.current = null
        toast.error(t('notifications.booking_cancelled_msg'), { id: 'farmer-booking-cancelled', duration: 5000, icon: '❌' })
        addNotification({
          title: t('notifications.booking_cancelled_title'),
          message: t('notifications.booking_cancelled_msg'),
          type: 'alert',
          eventKey: `cancelled-${data.queue_id || data.token || Date.now()}`
        })
        debouncedRefresh()
      }
    }, [debouncedRefresh, addNotification, t])
  )

  useEffect(() => {
    if (activeQueue?.queue_entry?.status === 'COMPLETED' && newToken) {
      setNewToken(null)
    }
  }, [activeQueue?.queue_entry?.status, newToken])

  useEffect(() => {
    const st = activeQueue?.queue_entry?.status
    if (st === 'CALLED' || st === 'PROCESSING') {
      const timer = setInterval(() => {
        loadActiveQueue()
      }, 2500)
      return () => clearInterval(timer)
    }
  }, [activeQueue?.queue_entry?.status, loadActiveQueue])

  useAdminQueue(debouncedRefresh)
  useCentreQueue(activeQueue?.queue_entry?.centre_id, debouncedRefresh)

  const handleBookingSuccess = (entry) => {
    activeEntryIdRef.current = entry.id
    setNewToken(entry)
    setShowBooking(false)
    setTab('queue')
    loadActiveQueue()
    toast.success(t('toasts.booking_confirmed_toast'))
    addNotification({
      title: t('notifications.slot_booked_title', { token: entry.token }),
      message: t('notifications.slot_booked_msg', {
        crop: translateCrop(entry.crop),
        centre: translateCentreName(entry.centre_name) || t('nav.centres')
      }),
      type: 'queue',
      eventKey: `booking-${entry.id || entry.token}`
    })
  }

  const handleVoiceBooking = (crop, quantity) => {
    setPrefilledBooking({
      crop: crop || 'Paddy',
      qty: quantity ? String(quantity) : ''
    })
    const targetCentre = selectedCentre || centres[0] || null
    setSelectedCentre(targetCentre)
    setShowBooking(true)
    setShowChatbot(false)
  }

  const hasActiveQueueBadge = activeQueue && (
    activeQueue.queue_entry?.status !== 'COMPLETED' ||
    sessionCompletedEntryId === activeQueue.queue_entry?.id
  )

  return (
    <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#09110D] text-[#16211B] dark:text-[#F1F5F2] flex flex-col w-full max-w-full overflow-x-hidden font-sans transition-colors duration-200">
      {/* Deep Forest Header */}
      <header className="bg-[#13462E] text-white px-4 sm:px-6 lg:px-10 py-3 sticky top-0 z-30 border-b border-[#0E3522]">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-3 min-w-0">
          {/* Brand */}
          <div className="min-w-0 shrink-0">
            <h1 className="text-[18px] sm:text-[19px] font-bold tracking-tight text-white whitespace-nowrap leading-tight">
              {t('common.app_name')}
            </h1>
            <p className="hidden sm:block text-emerald-200/75 text-[11px] font-normal truncate leading-tight">
              {t('common.app_tagline')}
            </p>
          </div>

          {/* Right Links & Controls */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              id="btn-quality-standards-header"
              onClick={() => setShowQualityStandardsModal(true)}
              className="hidden lg:inline-flex text-xs font-medium text-emerald-100 hover:text-white transition-colors cursor-pointer"
              title={t('quality_standards.modal_title')}
            >
              Agmark Standards
            </button>

            <button
              id="btn-msp-rates-header"
              onClick={() => setShowMspModal(true)}
              className="hidden md:inline-flex text-xs font-medium text-emerald-200/90 hover:text-white transition-colors cursor-pointer"
              title={t('msp.title')}
            >
              {t('nav.govt_msp_rates')}
            </button>

            <LanguageSwitcher dark={true} />
            <ThemeToggle dark={true} />
            <NotificationCenter dark={true} labelPrefix="Alerts" />
            <ProfileMenu
              user={user}
              logout={logout}
              onEditProfile={() => setShowProfileEdit(true)}
              onOpenMsp={() => setShowMspModal(true)}
              onOpenStandards={() => setShowQualityStandardsModal(true)}
            />
          </div>
        </div>
      </header>

      {/* Clean Underlined Navigation Bar (Desktop & Tablet) */}
      <div className="hidden sm:block bg-white dark:bg-[#101B16] border-b border-[#E2E5DE] sticky top-[57px] z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between">
          <div className="flex items-center gap-7">
            {TABS.map(({ id, label }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  id={`desktop-tab-${id}`}
                  onClick={() => setTab(id)}
                  className={`py-3 text-xs sm:text-[13px] font-medium border-b-2 -mb-[1px] transition-colors flex items-center gap-2 cursor-pointer ${
                    active
                      ? 'border-[#13462E] text-[#16211B] dark:text-white dark:border-emerald-400 font-semibold'
                      : 'border-transparent text-[#526058] hover:text-[#16211B]'
                  }`}
                >
                  <span>{label}</span>
                  {id === 'queue' && hasActiveQueueBadge && (
                    <span className="w-2 h-2 rounded-full bg-[#237A50]" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Active Queue Strip */}
      {activeQueue && activeQueue.queue_entry.status !== 'COMPLETED' && (
        <div className="bg-[#EAF0EA] dark:bg-[#15241D] text-[#16211B] dark:text-white px-4 sm:px-6 lg:px-10 py-2.5 border-b border-[#D4DFD4]">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#13462E] dark:bg-emerald-400 shrink-0" />
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="font-mono font-bold text-sm text-[#13462E] dark:text-emerald-300 bg-white dark:bg-[#101B16] px-2 py-0.5 rounded border border-[#D4DFD4]">
                  {activeQueue.queue_entry.token}
                </span>
                <span className="text-[#35413A] dark:text-emerald-200 text-xs sm:text-sm font-medium truncate">
                  {formatNumber(activeQueue.farmers_ahead)} {t('queue.farmers_ahead')} · ~{formatNumber(Math.round(activeQueue.estimated_wait_minutes))} {t('common.min')}
                </span>
              </div>
            </div>
            <button
              onClick={() => setTab('queue')}
              className="text-xs font-semibold text-[#13462E] dark:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>{t('common.view')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-7 sm:py-9 pb-24 sm:pb-12">
        {tab === 'centres' && (
          <CentreList
            centres={centres}
            loading={loadingCentres}
            onSelect={(c) => {
              setSelectedCentre(c)
              setPrefilledBooking({ crop: 'Paddy', qty: '' })
              setShowBooking(true)
            }}
            userLocation={user ? `${user.village || ''}${user.village && user.district ? ', ' : ''}${user.district || ''}` : null}
          />
        )}
        {tab === 'queue' && (
          loadingQueue ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-[#13462E] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activeQueue?.queue_entry?.status === 'COMPLETED' && sessionCompletedEntryId === activeQueue.queue_entry.id ? (
            <div className="max-w-3xl mx-auto space-y-4">
              <CompletionConfirmation queueEntry={activeQueue.queue_entry} />
            </div>
          ) : newToken ? (
            <div className="max-w-3xl mx-auto space-y-4">
              <BookingToken entry={newToken} onContinue={() => setNewToken(null)} />
              {activeQueue && activeQueue.queue_entry?.status !== 'COMPLETED' && (
                <LiveQueueScreen queueStatus={activeQueue} onRefresh={loadActiveQueue} />
              )}
            </div>
          ) : activeQueue && activeQueue.queue_entry?.status !== 'COMPLETED' ? (
            <div className="max-w-3xl mx-auto space-y-4">
              <LiveQueueScreen queueStatus={activeQueue} onRefresh={loadActiveQueue} />
              {activeQueue.queue_entry.status === 'PROCESSING' && (
                <ProcurementStatus queueEntry={activeQueue.queue_entry} />
              )}
            </div>
          ) : (
            <div className="max-w-2xl mx-auto text-center py-14 bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-8">
              <div className="w-12 h-12 bg-[#EAF0EA] rounded flex items-center justify-center mx-auto mb-4 border border-[#D4DFD4]">
                <Ticket className="w-6 h-6 text-[#13462E]" />
              </div>
              <h3 className="font-serif text-2xl font-normal text-[#16211B] dark:text-white mb-2">
                {t('token.no_active_booking')}
              </h3>
              <p className="text-[#526058] dark:text-slate-400 text-sm mb-6 max-w-sm mx-auto">
                {t('token.no_active_booking_desc')}
              </p>
              <button onClick={() => setTab('centres')} className="btn-primary text-sm">
                {t('token.browse_centres')}
              </button>
            </div>
          )
        )}
        {tab === 'history' && (
          <div className="max-w-4xl mx-auto">
            <FarmerHistory />
          </div>
        )}
      </main>

      {/* Floating Krishi AI Assistant Trigger */}
      <button
        type="button"
        id="btn-open-krishi-ai"
        onClick={() => setShowChatbot(true)}
        className="fixed bottom-20 sm:bottom-6 right-4 sm:right-8 z-40 flex items-center gap-2.5 px-4 py-2.5 rounded bg-[#13462E] hover:bg-[#0E3522] text-white shadow-lg border border-white/15 transition-colors cursor-pointer"
        title="Krishi AI Sahayak"
      >
        <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
        <div className="flex flex-col text-left">
          <span className="text-xs font-semibold text-white leading-tight flex items-center gap-1.5">
            {language === 'bn' ? 'কৃষি সহায়ক' : language === 'hi' ? 'कृषि सहायक' : 'Krishi AI'}
            <span className="text-[9px] font-bold px-1 py-0.2 rounded bg-white/15 text-emerald-200">AI</span>
          </span>
          <span className="text-[10px] text-emerald-200/80 leading-tight">
            {language === 'bn' ? '২৪x৭ প্রশ্ন করুন' : language === 'hi' ? '24x7 सहायता' : '24/7 Advisor'}
          </span>
        </div>
      </button>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden bg-white dark:bg-[#101B16] border-t border-[#E2E5DE] px-3 py-1.5 safe-bottom fixed bottom-0 left-0 right-0 z-30">
        <div className="max-w-md mx-auto flex items-center justify-between gap-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                id={`tab-${id}`}
                onClick={() => setTab(id)}
                className={`flex-1 flex flex-col items-center gap-1 py-1.5 px-1 rounded transition-colors cursor-pointer ${
                  active
                    ? 'text-[#13462E] dark:text-emerald-300 font-semibold bg-[#EAF0EA] dark:bg-white/10'
                    : 'text-[#647169] font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className="w-4.5 h-4.5" />
                  {id === 'queue' && hasActiveQueueBadge && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#13462E] rounded-full" />
                  )}
                </div>
                <span className="text-[11px]">{label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Modals */}
      {showBooking && selectedCentre && (
        <SlotBookingModal
          centre={selectedCentre}
          activeQueueToken={activeQueue && activeQueue.queue_entry?.status !== 'COMPLETED' ? activeQueue : null}
          initialCrop={prefilledBooking.crop}
          initialQty={prefilledBooking.qty}
          onClose={() => setShowBooking(false)}
          onSuccess={handleBookingSuccess}
          onGoToQueue={(cancelled) => {
            setShowBooking(false)
            if (cancelled) {
              loadActiveQueue()
              loadCentres()
            } else {
              setTab('queue')
            }
          }}
        />
      )}

      {showProfileEdit && (
        <ProfileEdit
          onClose={() => setShowProfileEdit(false)}
          onUpdated={(updatedUser) => {
            setShowProfileEdit(false)
            loadCentres(updatedUser)
          }}
        />
      )}

      <MspRatesModal
        isOpen={showMspModal}
        onClose={() => setShowMspModal(false)}
      />

      <QualityStandardsModal
        isOpen={showQualityStandardsModal}
        onClose={() => setShowQualityStandardsModal(false)}
        centreId={centres[0]?.id || 1}
        centreName={centres[0]?.name || 'Procurement Centre'}
        isEditable={false}
      />

      <KrishiChatbotModal
        user={user}
        isOpen={showChatbot}
        onClose={() => setShowChatbot(false)}
        onOpenBooking={handleVoiceBooking}
      />
    </div>
  )
}
