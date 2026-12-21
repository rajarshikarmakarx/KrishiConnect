import { useState } from 'react'
import { ArrowRight, ArrowUpRight, AlertTriangle, X, Navigation } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useAuth } from '../../AuthContext'
import MandiRouteMap from './MandiRouteMap'

function StatusBadge({ status }) {
  const { t } = useTranslation()
  const dotMap = {
    OPEN: 'bg-[#237A50]',
    CLOSED: 'bg-red-600',
    FULL: 'bg-[#9A5B13]',
  }
  const textMap = {
    OPEN: 'text-[#13462E] dark:text-emerald-300',
    CLOSED: 'text-red-700 dark:text-red-400',
    FULL: 'text-[#9A5B13] dark:text-amber-300',
  }
  const labelMap = {
    OPEN: t('common.open') || 'Open',
    CLOSED: t('common.closed') || 'Closed',
    FULL: t('common.full') || 'Full',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${textMap[status] || textMap.OPEN}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotMap[status] || dotMap.OPEN}`} />
      <span>{labelMap[status] || status}</span>
    </span>
  )
}

function CentreCard({ centre, onSelect, onPreviewRoute, isRecommended, isLongDistance }) {
  const { t, translateCentreName, translateLocation, translateReason, formatNumber } = useTranslation()
  const eta = Math.round(centre.estimated_wait_minutes)
  const roundtripTravelMins = Math.round(centre.distance_km * 2 * 3.0)
  const totalDoorToDoor = roundtripTravelMins + eta
  const isDisabled = centre.status !== 'OPEN' || centre.available_slots_today === 0

  return (
    <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] card-hover overflow-hidden">
      <div className="p-5 sm:p-6">
        {isRecommended && !isLongDistance && (
          <p className="eyebrow mb-2">
            RECOMMENDED · BEST OVERALL CENTRE
          </p>
        )}
        {isRecommended && isLongDistance && (
          <p className="eyebrow text-[#9A5B13] mb-2 flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3" />
            <span>{t('centres.nearest_regional_badge')}</span>
          </p>
        )}

        {/* Header Row */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E5DE]">
          <div className="min-w-0">
            <h3 className="font-semibold text-[#16211B] dark:text-white text-base sm:text-[17px] leading-snug">
              {translateCentreName(centre.name)}
            </h3>
            <p className="text-xs text-[#647169] mt-0.5">
              {translateLocation(centre.location)} · {formatNumber(centre.distance_km)} km away
            </p>
          </div>
          <div className="shrink-0 pt-0.5">
            <StatusBadge status={centre.status} />
          </div>
        </div>

        {/* 4-Column Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 py-5">
          <div>
            <div className="text-xl sm:text-[1.4rem] font-semibold text-[#16211B] dark:text-white tabular-nums leading-tight">
              {formatNumber(centre.waiting_count)}
            </div>
            <div className="text-xs text-[#647169] mt-1">{t('common.waiting') || 'Waiting'}</div>
          </div>

          <div>
            <div className="text-xl sm:text-[1.4rem] font-semibold text-[#16211B] dark:text-white tabular-nums leading-tight">
              {formatNumber(centre.active_counters)}
            </div>
            <div className="text-xs text-[#647169] mt-1">{t('common.counters') || 'Counters'}</div>
          </div>

          <div>
            <div className="text-xl sm:text-[1.4rem] font-semibold text-[#16211B] dark:text-white tabular-nums leading-tight">
              ~{formatNumber(eta)} {t('common.min') || 'min'}
            </div>
            <div className="text-xs text-[#647169] mt-1">{t('common.est_wait') || 'Estimated wait'}</div>
          </div>

          <div>
            <div className="text-xl sm:text-[1.4rem] font-semibold text-[#13462E] dark:text-emerald-400 tabular-nums leading-tight">
              ~{formatNumber(totalDoorToDoor)} {t('common.min') || 'min'}
            </div>
            <div className="text-xs text-[#647169] mt-1">
              Door-to-door estimate
            </div>
            <div className="text-[11px] text-[#8E9991] mt-0.5">
              {formatNumber(roundtripTravelMins)} min travel + {formatNumber(eta)} min wait
            </div>
          </div>
        </div>

        {/* Footer Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
          <div className="space-y-1.5 min-w-0">
            {centre.recommendation_reasons?.length > 0 && (
              <p className="text-xs text-[#647169] truncate">
                {centre.recommendation_reasons.map((r) => translateReason(r)).join(' · ')}
              </p>
            )}
            <button
              type="button"
              onClick={() => onPreviewRoute?.(centre)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#13462E] dark:text-emerald-400 hover:underline cursor-pointer"
              title={t('map.view_route')}
            >
              <span>View route &amp; directions</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            id={`btn-select-centre-${centre.id}`}
            onClick={() => onSelect(centre)}
            disabled={isDisabled}
            className={`px-4 py-2 rounded text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              isRecommended && !isLongDistance
                ? 'bg-[#13462E] hover:bg-[#0E3522] text-white'
                : 'bg-white dark:bg-[#15241D] hover:bg-[#F2F3EE] text-[#16211B] dark:text-white border border-[#D4DAD2]'
            }`}
          >
            <span>{t('centres.book_slot')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CentreList({ centres, loading, onSelect, userLocation }) {
  const { user } = useAuth()
  const { t, translateLocation, formatNumber } = useTranslation()
  const [previewCentre, setPreviewCentre] = useState(null)

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-44 bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC]" />
      ))}
    </div>
  )

  if (!centres.length) return (
    <div className="text-center py-16 text-[#647169] bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC]">
      {t('centres.no_centres_found')}
    </div>
  )

  const nearbyCentres = centres.filter(c => c.distance_km < 50.0)
  const distantCentres = centres.filter(c => c.distance_km >= 50.0)
  const hasNoNearbyCentres = nearbyCentres.length === 0

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Page Title Block */}
      <div className="space-y-1">
        <p className="eyebrow">FARMER PORTAL / CENTRE FINDER</p>
        <h2 className="font-serif text-3xl sm:text-[2.35rem] leading-[1.1] font-normal text-[#16211B] dark:text-white">
          {hasNoNearbyCentres ? (t('centres.regional_available_heading') || 'Regional procurement centres') : 'Nearby procurement centres'}
        </h2>
        <div className="flex items-center justify-between gap-4 pt-1">
          <p className="text-xs sm:text-sm text-[#526058] dark:text-slate-400">
            Within 50 km · Sorted by door-to-door time
          </p>
          <span className="text-xs font-semibold text-[#13462E] dark:text-emerald-400 shrink-0">
            {formatNumber(centres.length)} available
          </span>
        </div>
      </div>

      {/* Routing Banner */}
      {!hasNoNearbyCentres ? (
        <div className="bg-[#EAF0EA] dark:bg-[#15241D] border border-[#D4DFD4] rounded px-4 sm:px-5 py-3.5">
          <p className="eyebrow mb-1">SMART QUEUE-AWARE CENTRE ROUTING</p>
          <p className="text-xs sm:text-sm text-[#35413A] dark:text-emerald-100/90 leading-relaxed">
            {t('centres.ai_routing_desc')}
          </p>
        </div>
      ) : (
        <div className="bg-[#F8F0DC] dark:bg-amber-950/30 border border-[#E6D5AD] rounded px-4 sm:px-5 py-3.5 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A5B13] mb-0.5">
              {t('centres.no_nearby_title')}
            </p>
            <p className="text-xs sm:text-sm text-[#5F360A] dark:text-amber-200 leading-relaxed">
              {t('centres.no_nearby_desc', { location: userLocation ? ` (${translateLocation(userLocation)})` : '' })}
            </p>
          </div>
        </div>
      )}

      {/* Nearby Centres */}
      {nearbyCentres.length > 0 && (
        <div className="space-y-4">
          {nearbyCentres.map((c, i) => (
            <CentreCard
              key={c.id}
              centre={c}
              onSelect={onSelect}
              onPreviewRoute={(targetCentre) => setPreviewCentre(targetCentre)}
              isRecommended={i === 0}
              isLongDistance={false}
            />
          ))}
        </div>
      )}

      {/* Distant / Regional Centres */}
      {distantCentres.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b border-[#E2E5DE] pb-2">
            <h3 className="font-serif text-xl text-[#16211B] dark:text-white">
              {hasNoNearbyCentres ? t('centres.regional_available_heading') : t('centres.regional_heading')}
            </h3>
            <span className="text-xs text-[#9A5B13] font-medium">
              {t('centres.longer_transit')}
            </span>
          </div>

          {distantCentres.map((c, i) => (
            <CentreCard
              key={c.id}
              centre={c}
              onSelect={onSelect}
              onPreviewRoute={(targetCentre) => setPreviewCentre(targetCentre)}
              isRecommended={hasNoNearbyCentres && i === 0}
              isLongDistance={true}
            />
          ))}
        </div>
      )}

      {/* Route Preview Modal */}
      {previewCentre && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setPreviewCentre(null)} />
          <div className="relative bg-white dark:bg-[#101B16] w-full sm:max-w-lg rounded-t sm:rounded shadow-2xl max-h-[92vh] overflow-y-auto animate-slide-up border border-[#DFE3DC]">
            <div className="sticky top-0 bg-white dark:bg-[#101B16] z-20 px-5 py-3.5 border-b border-[#E2E5DE] flex items-center justify-between">
              <h3 className="font-semibold text-[#16211B] dark:text-white text-sm flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#13462E]" />
                <span>{t('map.mandi_route_preview')}</span>
              </h3>
              <button
                type="button"
                onClick={() => setPreviewCentre(null)}
                className="p-1 rounded hover:bg-[#F2F3EE] text-[#647169] hover:text-[#16211B] transition-colors cursor-pointer"
                aria-label={t('common.close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <MandiRouteMap
                centre={previewCentre}
                farmerVillage={user?.village}
                farmerDistrict={user?.district}
                defaultExpanded={true}
              />
              <button
                type="button"
                onClick={() => {
                  const c = previewCentre
                  setPreviewCentre(null)
                  onSelect(c)
                }}
                disabled={previewCentre.status !== 'OPEN' || previewCentre.available_slots_today === 0}
                className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>{t('centres.book_slot')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
