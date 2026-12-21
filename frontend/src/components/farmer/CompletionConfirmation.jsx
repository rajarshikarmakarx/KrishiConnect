import { useState, useEffect, useCallback, useRef } from 'react'
import {
  CheckCircle,
  IndianRupee,
  Calendar,
  ShieldCheck,
  FileCheck,
  RefreshCw,
  FileText,
  Info
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../api'
import { useAuth } from '../../AuthContext'
import { useTranslation } from '../../i18n'
import { useCentreQueue } from '../../hooks/useRealtimeQueue'
import PrintInvoiceModal from './PrintInvoiceModal'
import QualityStandardsModal from './QualityStandardsModal'

export default function CompletionConfirmation({ queueEntry }) {
  const { user } = useAuth()
  const { t, translateCrop, translateCentreName, formatNumber } = useTranslation()
  const [proc, setProc] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)
  const [showStandardsModal, setShowStandardsModal] = useState(false)
  const isFirstLoadRef = useRef(true)
  const prevPaidStatusRef = useRef(false)

  const loadProcurement = useCallback(async () => {
    if (!queueEntry?.id) return
    try {
      setLoading(true)
      const data = await api.getProcurement(queueEntry.id)
      if (data) {
        setProc(data)
        const currentlyPaid = data.payment?.status === 'PAID'
        if (isFirstLoadRef.current) {
          isFirstLoadRef.current = false
          prevPaidStatusRef.current = currentlyPaid
        } else if (currentlyPaid && !prevPaidStatusRef.current) {
          prevPaidStatusRef.current = true
          toast.success(t('toasts.dbt_settled_toast', { token: queueEntry.token }), {
            id: `dbt-settled-${queueEntry.id}`,
            duration: 4000,
          })
        }
      }
    } catch {} finally {
      setLoading(false)
    }
  }, [queueEntry?.id, queueEntry?.token, t])

  useEffect(() => {
    loadProcurement()
  }, [loadProcurement])

  useCentreQueue(queueEntry?.centre_id, loadProcurement)

  useEffect(() => {
    const isPaid = proc?.payment?.status === 'PAID'
    if (isPaid || !queueEntry?.id) return
    const pollTimer = setInterval(() => {
      loadProcurement()
    }, 2000)
    return () => clearInterval(pollTimer)
  }, [proc?.payment?.status, queueEntry?.id, loadProcurement])

  const displayCrop = proc?.crop || queueEntry?.crop || 'Paddy'
  const displayExpectedQty = proc?.expected_quantity_kg || queueEntry?.expected_quantity_kg || 200
  const displayAcceptedQty = proc?.accepted_quantity_kg || queueEntry?.expected_quantity_kg || 200
  const displayRate = proc?.rate_per_kg || 23.0
  const displayTotal = proc?.total_amount || (displayAcceptedQty * displayRate)
  const isPaid = proc?.payment?.status === 'PAID'

  const assignedGrade = proc?.assay_record?.grade || proc?.grade || queueEntry?.assay_record?.grade || 'Grade A'
  const isGradeB = assignedGrade.includes('Grade B') || assignedGrade === 'Grade B'
  const isGradeC = assignedGrade.includes('Grade C') || assignedGrade === 'Grade C'
  const baseRate = proc?.base_rate_per_kg || (isGradeB ? Math.round((displayRate / 0.98) * 100) / 100 : isGradeC ? Math.round((displayRate / 0.90) * 100) / 100 : displayRate)
  const discountPct = proc?.discount_percentage ?? (isGradeB ? 2.0 : isGradeC ? 10.0 : 0.0)

  const dbtRefNumber = proc?.payment?.id
    ? `WB-DBT-2025-${String(proc.payment.id).padStart(6, '0')}`
    : `WB-DBT-2025-${String(queueEntry.id).padStart(6, '0')}`

  const completedDateFormatted = queueEntry.completed_at
    ? new Date(queueEntry.completed_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : t('common.today')

  return (
    <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] overflow-hidden animate-fade-in print:border-none">
      <div className="bg-[#13462E] px-6 py-5 text-white flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-emerald-200/80 font-semibold">
            {t('common.gov_dept')} · {t('common.gov_title')}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white mt-0.5">{t('completion.title')}</h2>
        </div>
        <CheckCircle className="w-8 h-8 text-emerald-300 shrink-0" />
      </div>

      <div className="p-6 space-y-5">
        {/* Token & Centre Info */}
        <div className="bg-[#FAF9F5] dark:bg-[#15241D] rounded p-4 border border-[#E2E5DE]">
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="eyebrow mb-1">{t('completion.token_number')}</p>
              <p className="text-2xl font-bold text-[#16211B] dark:text-white token-display">{queueEntry.token}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#647169] mb-0.5">{t('completion.procurement_centre')}</p>
              <p className="font-semibold text-[#16211B] dark:text-slate-200 text-sm">{translateCentreName(queueEntry.centre_name)}</p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-[#647169] pt-2.5 border-t border-[#E2E5DE]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{t('completion.completed_on', { date: completedDateFormatted })}</span>
            </div>
            {loading && (
              <span className="flex items-center gap-1 text-[11px] text-[#13462E] font-medium">
                <RefreshCw className="w-3 h-3 animate-spin" /> {t('completion.live_syncing')}
              </span>
            )}
          </div>
        </div>

        {/* Procurement Summary */}
        <div className="rounded p-5 border border-[#E2E5DE]">
          <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-[#E2E5DE]">
            <h3 className="font-semibold text-[#16211B] dark:text-white text-sm">{t('completion.invoice_title')}</h3>
            <span className="text-[11px] text-[#647169] font-medium">{t('completion.official_receipt')}</span>
          </div>
          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-[#647169]">{t('completion.commodity_crop')}</span>
              <span className="font-semibold text-[#16211B] dark:text-white">{translateCrop(displayCrop)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647169]">{t('completion.expected_quantity')}</span>
              <span className="tabular-nums">{formatNumber(displayExpectedQty)} {t('common.kg')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647169]">{t('completion.verified_accepted_qty')}</span>
              <span className="font-semibold text-[#13462E] dark:text-emerald-300 tabular-nums">{formatNumber(displayAcceptedQty)} {t('common.kg')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#647169]">Base Statutory MSP</span>
              <span className="tabular-nums">₹{formatNumber(baseRate.toFixed(2))} {t('common.per_kg')}</span>
            </div>
            {discountPct > 0 && (
              <div className="flex justify-between text-[#9A5B13]">
                <span>Quality Adjustment ({assignedGrade})</span>
                <span className="font-semibold tabular-nums">-{discountPct}% (-₹{formatNumber((baseRate - displayRate).toFixed(2))}/kg)</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#647169] font-medium">{t('completion.statutory_msp_rate')}</span>
              <span className="font-semibold text-[#13462E] dark:text-emerald-300 tabular-nums">₹{formatNumber(displayRate.toFixed(2))} {t('common.per_kg')}</span>
            </div>
            <div className="flex justify-between items-center border-t border-[#E2E5DE] pt-3 mt-3">
              <span className="font-semibold text-[#16211B] dark:text-white">{t('completion.total_payout_amount')}</span>
              <span className="font-bold text-[#13462E] dark:text-emerald-300 text-xl tabular-nums">
                ₹{formatNumber(displayTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 }))}
              </span>
            </div>
          </div>
        </div>

        {/* Quality Assay Certificate */}
        {(proc?.assay_record || queueEntry?.assay_record || proc?.grade) && (
          <div className="rounded p-5 border border-[#E2E5DE]">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h3 className="font-semibold text-[#16211B] dark:text-white text-sm">{t('completion.quality_cert_title')}</h3>
              <div className="flex items-center gap-3">
                <button
                  id="btn-view-quality-standards"
                  onClick={() => setShowStandardsModal(true)}
                  className="text-xs text-[#13462E] dark:text-emerald-400 hover:underline font-medium flex items-center gap-1 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{t('completion.view_standards_btn')}</span>
                </button>
                <span className="text-xs bg-[#EAF0EA] text-[#13462E] font-semibold px-2 py-0.5 rounded border border-[#D4DFD4]">
                  {proc?.assay_record?.grade || proc?.grade || queueEntry?.assay_record?.grade || 'Grade A (FAQ)'}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-3 divide-x divide-[#E2E5DE] border border-[#E2E5DE] rounded text-center py-3">
              <div className="px-2">
                <p className="text-[11px] text-[#647169]">{t('completion.moisture')}</p>
                <p className="text-base font-semibold text-[#16211B] dark:text-white mt-0.5 tabular-nums">
                  {formatNumber(proc?.assay_record?.moisture_percentage ?? queueEntry?.assay_record?.moisture_percentage ?? 13.5)}%
                </p>
                <p className="text-[10px] text-[#8E9991]">{t('completion.moisture_standard')}</p>
              </div>
              <div className="px-2">
                <p className="text-[11px] text-[#647169]">{t('completion.foreign_chaff')}</p>
                <p className="text-base font-semibold text-[#16211B] dark:text-white mt-0.5 tabular-nums">
                  {formatNumber(proc?.assay_record?.chaff_percentage ?? queueEntry?.assay_record?.chaff_percentage ?? 0.5)}%
                </p>
                <p className="text-[10px] text-[#8E9991]">{t('completion.chaff_standard')}</p>
              </div>
              <div className="px-2">
                <p className="text-[11px] text-[#647169]">{t('completion.damaged_grain')}</p>
                <p className="text-base font-semibold text-[#16211B] dark:text-white mt-0.5 tabular-nums">
                  {formatNumber(proc?.assay_record?.damaged_grains_percentage ?? queueEntry?.assay_record?.damaged_grains_percentage ?? 0.0)}%
                </p>
                <p className="text-[10px] text-[#8E9991]">{t('completion.damaged_standard')}</p>
              </div>
            </div>
            <p className="text-[11px] text-[#647169] mt-3">{t('completion.safety_compliance')}</p>
          </div>
        )}

        {/* Payment Status */}
        {proc === null ? (
          <div className="rounded p-5 border border-[#E2E5DE] bg-[#FAF9F5] animate-pulse h-20" />
        ) : (
          <div className={`rounded p-5 border ${
            isPaid ? 'bg-[#EAF0EA] border-[#D4DFD4]' : 'bg-[#F8F0DC] border-[#E6D5AD]'
          }`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className={`rounded p-2 mt-0.5 ${isPaid ? 'bg-[#13462E] text-white' : 'bg-[#9A5B13] text-white'}`}>
                  {isPaid ? <ShieldCheck className="w-5 h-5" /> : <IndianRupee className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-[#16211B] dark:text-white text-lg tabular-nums">
                      ₹{formatNumber((proc?.payment?.amount || displayTotal).toLocaleString('en-IN', { minimumFractionDigits: 2 }))}
                    </p>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${
                      isPaid ? 'bg-[#13462E] text-white' : 'bg-white text-[#9A5B13] border border-[#E6D5AD]'
                    }`}>
                      {isPaid ? t('completion.direct_payout_settled') : t('completion.payout_in_pipeline')}
                    </span>
                  </div>
                  <p className="text-xs text-[#526058] mt-0.5">
                    {isPaid ? t('completion.dbt_credited') : t('completion.payment_processing')}
                  </p>
                </div>
              </div>
              {!isPaid && (
                <button
                  onClick={loadProcurement}
                  disabled={loading}
                  className="text-xs text-[#9A5B13] hover:underline flex items-center gap-1 font-medium cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                  <span>{t('common.sync')}</span>
                </button>
              )}
            </div>

            {isPaid ? (
              <div className="mt-4 pt-3 border-t border-[#D4DFD4] space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 bg-white dark:bg-[#101B16] p-2.5 rounded border border-[#D4DFD4]">
                  <span className="font-medium text-[#13462E] flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5" />
                    {t('completion.dbt_ref_id')}
                  </span>
                  <span className="font-mono font-semibold text-[#16211B] dark:text-white">{dbtRefNumber}</span>
                </div>
                <div className="flex items-center justify-between text-[#526058] px-1">
                  <span>{t('completion.disbursed_via')}</span>
                  <span className="font-medium text-[#16211B] dark:text-slate-200">
                    {proc?.payment?.paid_at
                      ? new Date(proc.payment.paid_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
                      : t('common.just_now')}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-3 pt-3 border-t border-[#E6D5AD] text-xs text-[#7C480E] text-center">
                {t('completion.officer_issuing_notice')}
              </div>
            )}
          </div>
        )}

        {(proc?.notes || queueEntry.notes) && (
          <div className="bg-[#FAF9F5] rounded p-3.5 border border-[#E2E5DE] text-xs space-y-1">
            <p className="font-semibold text-[#16211B]">{t('completion.notes_heading')}</p>
            <p className="text-[#526058]">{proc?.notes || queueEntry.notes}</p>
          </div>
        )}

        <div className="print:hidden">
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-sm"
          >
            <FileText className="w-4 h-4" />
            <span>{t('invoice.view_invoice_btn')}</span>
          </button>
        </div>

        <PrintInvoiceModal
          isOpen={showInvoiceModal}
          onClose={() => setShowInvoiceModal(false)}
          queueEntry={queueEntry}
          procurement={proc}
          farmer={user}
        />

        {showStandardsModal && (
          <QualityStandardsModal
            isOpen={showStandardsModal}
            onClose={() => setShowStandardsModal(false)}
            initialCrop={displayCrop}
          />
        )}
      </div>
    </div>
  )
}
