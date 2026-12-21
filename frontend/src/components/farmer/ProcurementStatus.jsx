import { useState, useEffect, useCallback } from 'react'
import { CheckCircle, IndianRupee } from 'lucide-react'
import api from '../../api'
import { useTranslation } from '../../i18n'
import { useCentreQueue } from '../../hooks/useRealtimeQueue'

export default function ProcurementStatus({ queueEntry }) {
  const { t, translateCrop, formatNumber } = useTranslation()
  const [proc, setProc] = useState(null)

  const load = useCallback(() => {
    if (queueEntry?.id) {
      api.getProcurement(queueEntry.id).then(setProc).catch(() => {})
    }
  }, [queueEntry?.id])

  useEffect(() => {
    load()
  }, [load])

  useCentreQueue(queueEntry?.centre_id, load)

  if (!proc) return null

  const steps = [
    { label: t('procurement.step_booked'), done: true },
    { label: t('procurement.step_waiting'), done: true },
    { label: t('procurement.step_called'), done: ['CALLED', 'PROCESSING', 'COMPLETED'].includes(queueEntry.status) },
    { label: t('procurement.step_processing'), done: ['PROCESSING', 'COMPLETED'].includes(queueEntry.status) },
    { label: t('procurement.step_completed'), done: queueEntry.status === 'COMPLETED' },
  ]

  const isPaid = proc.payment?.status === 'PAID'

  return (
    <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#E2E5DE]">
        <h3 className="font-semibold text-sm text-[#16211B] dark:text-white">{t('procurement.title')}</h3>
      </div>
      <div className="p-5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-center flex-1">
              <div className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                step.done ? 'bg-[#13462E] border-[#13462E] text-white' : 'border-[#C7CEC4] bg-white'
              }`}>
                {step.done && <CheckCircle className="w-3.5 h-3.5" />}
              </div>
              <p className="text-[11px] text-[#526058] mt-1.5 text-center leading-tight">{step.label}</p>
            </div>
          ))}
        </div>

        {proc.accepted_quantity_kg && (
          <div className="bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE] p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#647169]">{t('procurement.crop')}</span>
              <span className="font-semibold text-[#16211B] dark:text-white">{translateCrop(proc.crop)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647169]">{t('procurement.expected')}</span>
              <span className="font-medium tabular-nums">{formatNumber(proc.expected_quantity_kg)} {t('common.kg')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647169]">{t('procurement.accepted')}</span>
              <span className="font-medium tabular-nums">{formatNumber(proc.accepted_quantity_kg)} {t('common.kg')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#647169]">Certified Grade</span>
              <span className="font-semibold px-2 py-0.5 rounded bg-[#EAF0EA] text-[#13462E] border border-[#D4DFD4]">
                {proc.grade || 'Grade A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647169]">{t('procurement.rate')}</span>
              <span className="font-medium tabular-nums">₹{formatNumber(proc.rate_per_kg)} {t('common.per_kg')}</span>
            </div>
            <div className="flex justify-between border-t border-[#E2E5DE] pt-2 mt-2">
              <span className="font-semibold text-[#16211B] dark:text-white">{t('procurement.total_amount')}</span>
              <span className="font-semibold text-[#13462E] dark:text-emerald-300 text-sm tabular-nums">
                ₹{formatNumber(proc.total_amount?.toLocaleString('en-IN'))}
              </span>
            </div>
          </div>
        )}

        {proc.payment && (
          <div className={`flex items-center justify-between p-4 rounded border ${
            isPaid ? 'bg-[#EAF0EA] border-[#D4DFD4]' : 'bg-[#F8F0DC] border-[#E6D5AD]'
          }`}>
            <div className="flex items-center gap-2.5">
              <IndianRupee className={`w-4 h-4 ${isPaid ? 'text-[#13462E]' : 'text-[#9A5B13]'}`} />
              <div>
                <p className="font-semibold text-sm text-[#16211B] dark:text-white tabular-nums">
                  ₹{formatNumber(proc.payment.amount?.toLocaleString('en-IN'))}
                </p>
                <p className="text-[11px] text-[#526058]">{t('procurement.payment')}</p>
              </div>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded ${
              isPaid ? 'bg-[#13462E] text-white' : 'bg-white text-[#9A5B13] border border-[#E6D5AD]'
            }`}>
              {isPaid ? t('procurement.paid_badge') : t('procurement.processing_badge')}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
