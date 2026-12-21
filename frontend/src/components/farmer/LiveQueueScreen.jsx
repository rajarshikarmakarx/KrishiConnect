import { useState, useEffect, useCallback } from 'react'
import { Users, Clock, Bell, Award, Info, Zap, RefreshCw } from 'lucide-react'
import api from '../../api'
import { useTranslation } from '../../i18n'
import { useAuth } from '../../AuthContext'
import { useCentreQueue } from '../../hooks/useRealtimeQueue'
import CompletionConfirmation from './CompletionConfirmation'
import MandiRouteMap from './MandiRouteMap'
import QualityStandardsModal from './QualityStandardsModal'

export default function LiveQueueScreen({ queueStatus: initialStatus, onRefresh }) {
  const { user } = useAuth()
  const { t, translateCrop, translateCentreName, translateCounter, formatTimeSlot, formatNumber } = useTranslation()
  const [status, setStatus] = useState(initialStatus)
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState(initialStatus?.notification)
  const [showStandardsModal, setShowStandardsModal] = useState(false)

  useEffect(() => {
    setStatus(initialStatus || null)
    if (initialStatus?.notification && initialStatus.notification !== notification) {
      setNotification(initialStatus.notification)
    }
  }, [initialStatus, notification])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getMyActiveQueue()
      setStatus(data || null)
      if (data?.notification && data.notification !== notification) {
        setNotification(data.notification)
      }
      if (onRefresh) onRefresh()
    } catch {} finally {
      setLoading(false)
    }
  }, [notification, onRefresh])

  useEffect(() => {
    const entryStatus = status?.queue_entry?.status
    if (entryStatus === 'CALLED' || entryStatus === 'PROCESSING') {
      const interval = setInterval(() => {
        refresh()
      }, 2500)
      return () => clearInterval(interval)
    }
  }, [status?.queue_entry?.status, refresh])

  const { connected, reconnecting } = useCentreQueue(
    status?.queue_entry?.centre_id,
    refresh
  )

  if (!status) return null

  if (status.queue_entry?.status === 'COMPLETED') {
    return <CompletionConfirmation queueEntry={status.queue_entry} />
  }

  const { queue_entry: entry, farmers_ahead, estimated_wait_minutes, currently_serving_token } = status
  const eta = Math.round(estimated_wait_minutes)

  const getStatusBadgeText = (st) => {
    switch (st) {
      case 'WAITING': return t('queue.status_waiting')
      case 'CALLED': return t('queue.status_called')
      case 'PROCESSING': return t('queue.status_processing')
      case 'DEFERRED_SUN_DRYING': return t('queue.sun_drying_grace_badge')
      case 'REJECTED': return t('queue.status_rejected')
      case 'COMPLETED': return t('queue.status_completed')
      case 'CANCELLED': return t('queue.status_cancelled')
      default: return st
    }
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Page Title */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">FARMER PORTAL / LIVE QUEUE</p>
          <h2 className="font-serif text-3xl font-normal text-[#16211B] dark:text-white mt-0.5">
            {translateCentreName(entry.centre_name)}
          </h2>
          <p className="text-xs text-[#526058] mt-0.5">
            {formatTimeSlot(entry.slot_start_time, entry.slot_end_time)} · {translateCrop(entry.crop)}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium shrink-0">
          <span className={`w-2 h-2 rounded-full ${reconnecting ? 'bg-amber-500' : 'bg-[#237A50]'}`} />
          <span className="text-[#13462E] dark:text-emerald-300">
            {reconnecting ? t('common.reconnecting') : t('common.live')}
          </span>
        </div>
      </div>

      {/* SOS Priority Banner */}
      {entry?.is_bumped && (
        <div className="bg-[#F8F0DC] border border-[#E6D5AD] rounded px-4 py-3.5 flex items-start gap-3">
          <Zap className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-[#7C480E]">SOS Priority Queueing Authorized</p>
            <p className="text-xs text-[#5F360A] mt-0.5">
              Reason: <span className="font-medium">{entry.bump_reason || entry.sos_reason}</span>
            </p>
          </div>
        </div>
      )}

      {notification && !entry?.is_bumped && (
        <div className="bg-[#F8F0DC] border border-[#E6D5AD] rounded px-4 py-3 flex items-start gap-3">
          <Bell className="w-4 h-4 text-[#9A5B13] mt-0.5 shrink-0" />
          <p className="text-[#5F360A] text-xs font-medium">{notification}</p>
        </div>
      )}

      {/* Main Queue Card */}
      <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-[#E2E5DE] border-b border-[#E2E5DE]">
          <div className="p-5 sm:p-6 bg-[#EAF0EA]/60 dark:bg-[#15241D]">
            <p className="eyebrow mb-1.5">{t('queue.your_token')}</p>
            <p className="token-display text-3xl sm:text-5xl font-bold text-[#13462E] dark:text-emerald-300 tabular-nums">
              {entry.token}
            </p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                entry.status === 'WAITING' ? 'status-waiting' :
                entry.status === 'CALLED' ? 'status-called' :
                entry.status === 'PROCESSING' ? 'status-processing' :
                entry.status === 'DEFERRED_SUN_DRYING' ? 'bg-[#F8F0DC] text-[#7C480E] border border-[#E6D5AD]' :
                entry.status === 'REJECTED' ? 'status-cancelled' :
                'bg-[#F2F3EE] text-[#35413A]'
              }`}>{getStatusBadgeText(entry.status)}</span>
              {entry.is_bumped && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F8F0DC] text-[#9A5B13] border border-[#E6D5AD]">
                  <Zap className="w-2.5 h-2.5" />
                  SOS Priority
                </span>
              )}
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="eyebrow text-[#647169] mb-1.5">{t('queue.serving_now')}</p>
            <p className="token-display text-3xl sm:text-5xl font-bold text-[#16211B] dark:text-white tabular-nums">
              {currently_serving_token || '—'}
            </p>
            <p className="text-xs text-[#647169] mt-2">{t('queue.at_counter')}</p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {entry.status === 'WAITING' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-3.5 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
                <Users className="w-4 h-4 text-[#526058]" />
                <div>
                  <p className="text-xl font-semibold text-[#16211B] dark:text-white tabular-nums leading-tight">
                    {formatNumber(farmers_ahead)}
                  </p>
                  <p className="text-xs text-[#647169]">{t('queue.farmers_ahead')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-[#EAF0EA] dark:bg-[#15241D] rounded border border-[#D4DFD4]">
                <Clock className="w-4 h-4 text-[#13462E]" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-semibold text-[#13462E] dark:text-emerald-300 tabular-nums leading-tight">
                      ~{formatNumber(eta)} {t('common.min')}
                    </p>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#13462E] dark:text-emerald-400">
                      {t('queue.ai_ema')}
                    </span>
                  </div>
                  <p className="text-xs text-[#526058]">{t('queue.estimated_wait')}</p>
                </div>
              </div>
            </div>
          )}

          {entry.status === 'CALLED' && (
            <div className="bg-[#EAF0EA] border border-[#D4DFD4] rounded p-4 text-center">
              <p className="text-[#13462E] font-semibold text-base">{t('queue.your_turn')}</p>
              <p className="text-[#35413A] text-xs sm:text-sm mt-1">
                {t('queue.proceed_to_counter', { counter: translateCounter(entry.counter_label) })}
              </p>
            </div>
          )}

          {entry.status === 'PROCESSING' && (
            <div className="bg-[#F8F0DC] border border-[#E6D5AD] rounded p-4 text-center">
              <p className="text-[#7C480E] font-semibold text-base">{t('queue.processing_procurement')}</p>
              <p className="text-[#5F360A] text-xs sm:text-sm mt-1">
                {t('queue.weighing_and_grading', { counter: translateCounter(entry.counter_label) })}
              </p>
            </div>
          )}

          {entry.status === 'DEFERRED_SUN_DRYING' && (
            <div className="bg-[#F8F0DC] border border-[#E6D5AD] rounded p-4">
              <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                <span className="text-[#7C480E] font-semibold text-sm">{t('queue.sun_drying_grace_title')}</span>
                <button
                  onClick={() => setShowStandardsModal(true)}
                  className="text-xs font-semibold text-[#13462E] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{t('completion.view_standards_btn')}</span>
                </button>
              </div>
              <p className="text-[#5F360A] text-xs">
                {t('queue.sun_drying_grace_desc', { moisture: formatNumber(entry.assay_record?.moisture_percentage) || '18+' })}
              </p>
            </div>
          )}

          {entry.status === 'REJECTED' && (
            <div className="bg-red-50 border border-red-200 rounded p-4">
              <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                <span className="text-red-800 font-semibold text-sm">{t('queue.lot_rejected_title')}</span>
                <button
                  onClick={() => setShowStandardsModal(true)}
                  className="text-xs font-semibold text-red-800 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{t('completion.view_standards_btn')}</span>
                </button>
              </div>
              <p className="text-red-700 text-xs">
                {entry.assay_record?.rejection_reason || t('queue.lot_rejected_default_desc')}
              </p>
            </div>
          )}

          <button
            id="btn-refresh-queue"
            onClick={refresh}
            disabled={loading}
            className="w-full pt-2 border-t border-[#E2E5DE] text-xs text-[#526058] hover:text-[#13462E] transition-colors flex items-center justify-center gap-2 font-medium cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{connected ? t('queue.live_auto_updating') : t('queue.reconnecting_status')}</span>
          </button>
        </div>
      </div>

      <MandiRouteMap
        centre={entry}
        farmerVillage={user?.village}
        farmerDistrict={user?.district}
        defaultExpanded={false}
      />

      {showStandardsModal && (
        <QualityStandardsModal
          isOpen={showStandardsModal}
          onClose={() => setShowStandardsModal(false)}
          initialCrop={entry?.crop}
        />
      )}
    </div>
  )
}
