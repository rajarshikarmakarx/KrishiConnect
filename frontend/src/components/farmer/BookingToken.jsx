import { CheckCircle, MapPin, Clock, ArrowRight } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useAuth } from '../../AuthContext'
import MandiRouteMap from './MandiRouteMap'

export default function BookingToken({ entry, onContinue }) {
  const { user } = useAuth()
  const { t, translateCrop, translateCentreName, formatTimeSlot, formatNumber } = useTranslation()

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] overflow-hidden">
        <div className="bg-[#13462E] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.12em] text-emerald-200/80 font-semibold">
              SLOT RESERVATION
            </p>
            <h2 className="font-serif text-2xl font-normal text-white mt-0.5">
              {t('token.booking_confirmed')}
            </h2>
          </div>
          <CheckCircle className="w-7 h-7 text-emerald-300 shrink-0" />
        </div>

        <div className="p-6 text-center space-y-5">
          <div>
            <p className="eyebrow mb-2">{t('token.your_queue_token')}</p>
            <div className="token-display text-4xl sm:text-6xl font-bold text-[#13462E] dark:text-emerald-300 py-5 px-4 bg-[#EAF0EA] dark:bg-[#15241D] rounded border border-[#D4DFD4] tabular-nums">
              {entry.token}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-left border-t border-b border-[#E2E5DE] py-4 text-xs">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#13462E] shrink-0 mt-0.5" />
              <div>
                <p className="text-[#647169]">Centre</p>
                <p className="font-semibold text-[#16211B] dark:text-white mt-0.5">{translateCentreName(entry.centre_name)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-[#13462E] shrink-0 mt-0.5" />
              <div>
                <p className="text-[#647169]">Window</p>
                <p className="font-semibold text-[#16211B] dark:text-white mt-0.5">{formatTimeSlot(entry.slot_start_time, entry.slot_end_time)}</p>
              </div>
            </div>
            <div>
              <p className="text-[#647169]">Produce</p>
              <p className="font-semibold text-[#16211B] dark:text-white mt-0.5">
                {translateCrop(entry.crop)} · {formatNumber(entry.expected_quantity_kg)} {t('common.kg')}
              </p>
            </div>
          </div>

          <button
            id="btn-view-queue"
            onClick={onContinue}
            className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
          >
            <span>{t('token.view_live_queue')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <MandiRouteMap
        centre={entry}
        farmerVillage={user?.village}
        farmerDistrict={user?.district}
        defaultExpanded={true}
      />
    </div>
  )
}
