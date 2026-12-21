import { useState, useEffect } from 'react'
import { X, Scale, Info, ShieldCheck } from 'lucide-react'
import api from '../../api'
import { useTranslation } from '../../i18n'

const DEFAULT_RATES = [
  { crop: 'Paddy', common_grade_per_quintal: 2300, a_grade_per_quintal: 2320, per_kg: 23.0 },
  { crop: 'Wheat', common_grade_per_quintal: 2275, a_grade_per_quintal: 2275, per_kg: 22.75 },
  { crop: 'Mustard', common_grade_per_quintal: 5950, a_grade_per_quintal: 5950, per_kg: 59.50 },
  { crop: 'Jute', common_grade_per_quintal: 5335, a_grade_per_quintal: 5335, per_kg: 53.35 },
  { crop: 'Maize', common_grade_per_quintal: 2225, a_grade_per_quintal: 2225, per_kg: 22.25 },
  { crop: 'Potato', common_grade_per_quintal: 1000, a_grade_per_quintal: 1050, per_kg: 10.25 },
  { crop: 'Onion', common_grade_per_quintal: 1800, a_grade_per_quintal: 1850, per_kg: 18.25 },
]

export default function MspRatesModal({ isOpen = true, onClose }) {
  const { t, translateCrop, formatNumber } = useTranslation()
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!isOpen) return
    api.getMspRates()
      .then(res => setData(res))
      .catch(() => setData(null))
  }, [isOpen])

  if (!isOpen) return null

  const rates = data?.rates || DEFAULT_RATES

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-[#13462E] p-5 text-white flex items-start justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Scale className="w-4 h-4 text-emerald-300" />
              <h3 className="font-serif text-xl font-normal text-white">{t('msp.title')}</h3>
            </div>
            <p className="text-emerald-200/80 text-xs">
              {data?.season || t('msp.kharif_season')} · {t('msp.wb_mandated')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded text-emerald-100 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="bg-[#EAF0EA] dark:bg-[#15241D] border border-[#D4DFD4] rounded p-3.5 flex items-start gap-3 text-xs">
            <ShieldCheck className="w-4 h-4 text-[#13462E] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#16211B] dark:text-white">{t('msp.guarantee_title')}</p>
              <p className="text-[#526058] dark:text-slate-300 mt-0.5">{t('msp.guarantee_desc')}</p>
            </div>
          </div>

          <div className="divide-y divide-[#E2E5DE] border border-[#DFE3DC] rounded overflow-hidden">
            {rates.map((r, idx) => {
              const gradeARate = r.grade_a_per_kg || r.per_kg
              const gradeBRate = r.grade_b_per_kg || (Math.round(r.per_kg * 0.98 * 100) / 100)
              return (
                <div key={idx} className="p-3.5 hover:bg-[#FAF9F5] dark:hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-[#16211B] dark:text-white text-sm">{translateCrop(r.crop)}</h4>
                      <p className="text-xs text-[#647169]">
                        ₹{formatNumber(r.common_grade_per_quintal.toLocaleString('en-IN'))} {t('msp.per_quintal')}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="text-base font-bold text-[#13462E] dark:text-emerald-300">₹{formatNumber(gradeARate.toFixed(2))}</span>
                      <span className="text-xs text-[#647169] ml-1">{t('common.per_kg')}</span>
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs bg-[#FAF9F5] dark:bg-white/5 rounded p-2 border border-[#E2E5DE]">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[#13462E] dark:text-emerald-300 font-medium text-[11px]">Grade A (100%):</span>
                      <span className="font-semibold tabular-nums">₹{formatNumber(gradeARate.toFixed(2))}</span>
                    </div>
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[#526058] font-medium text-[11px]">Grade B (-2%):</span>
                      <span className="font-semibold tabular-nums">₹{formatNumber(gradeBRate.toFixed(2))}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="p-3.5 bg-[#F8F0DC] rounded border border-[#E6D5AD] text-xs text-[#5F360A] space-y-1">
            <p className="font-semibold flex items-center gap-1.5 text-[#7C480E]">
              <Info className="w-3.5 h-3.5" />
              <span>{t('msp.faq_standards_title')}</span>
            </p>
            <p className="text-[11px] leading-relaxed">
              {t('msp.faq_standards_desc')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E2E5DE] bg-[#FAF9F5] dark:bg-[#0D1712] flex justify-end shrink-0">
          <button onClick={onClose} className="btn-primary py-2 px-5 text-xs">
            {t('msp.got_it')}
          </button>
        </div>
      </div>
    </div>
  )
}
