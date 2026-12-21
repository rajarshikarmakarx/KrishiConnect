import { useState, useEffect } from 'react'
import { Calendar, FileText, Loader2 } from 'lucide-react'
import api from '../../api'
import { useAuth } from '../../AuthContext'
import { useTranslation } from '../../i18n'
import PrintInvoiceModal from './PrintInvoiceModal'

export default function FarmerHistory() {
  const { user } = useAuth()
  const { t, translateCrop, translateCentreName, formatNumber } = useTranslation()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedInvoiceEntry, setSelectedInvoiceEntry] = useState(null)
  const [selectedProcurement, setSelectedProcurement] = useState(null)
  const [loadingInvoice, setLoadingInvoice] = useState(false)

  useEffect(() => {
    api.getMyQueue().then(data => {
      setEntries(data.filter(e => ['COMPLETED', 'CANCELLED', 'REJECTED', 'DEFERRED_SUN_DRYING'].includes(e.status)))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const openInvoice = async (entry) => {
    setLoadingInvoice(true)
    setSelectedInvoiceEntry(entry)
    try {
      const proc = await api.getProcurement(entry.id)
      setSelectedProcurement(proc || null)
    } catch {
      setSelectedProcurement(null)
    } finally {
      setLoadingInvoice(false)
    }
  }

  const closeInvoice = () => {
    setSelectedInvoiceEntry(null)
    setSelectedProcurement(null)
  }

  if (loading) return (
    <div className="space-y-3 animate-pulse">
      {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC]" />)}
    </div>
  )

  if (!entries.length) return (
    <div className="text-center py-16 bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] text-[#526058]">
      <Calendar className="w-10 h-10 mx-auto mb-3 text-[#8E9991]" />
      <p className="font-medium text-sm">{t('history.empty_title')}</p>
    </div>
  )

  const getStatusLabel = (status) => {
    switch (status) {
      case 'COMPLETED': return t('queue.status_completed')
      case 'DEFERRED_SUN_DRYING': return t('queue.status_deferred')
      case 'REJECTED': return t('queue.status_rejected')
      case 'CANCELLED': return t('queue.status_cancelled')
      default: return status
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">FARMER PORTAL / RECORDS</p>
        <h2 className="font-serif text-3xl font-normal text-[#16211B] dark:text-white mt-0.5">
          {t('history.title')}
        </h2>
      </div>

      <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] divide-y divide-[#E2E5DE]">
        {entries.map(entry => (
          <div key={entry.id} className="p-5 hover:bg-[#FAF9F5] dark:hover:bg-white/[0.02] transition-colors">
            <div className="flex items-start justify-between gap-4 mb-2.5">
              <div>
                <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                  <span className="token-display font-bold text-[#16211B] dark:text-white text-sm">{entry.token}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                    entry.status === 'COMPLETED' ? 'status-completed' :
                    entry.status === 'DEFERRED_SUN_DRYING' ? 'bg-[#F8F0DC] text-[#7C480E] border border-[#E6D5AD]' :
                    'status-cancelled'
                  }`}>{getStatusBadgeOrLabel(getStatusLabel(entry.status))}</span>
                </div>
                <p className="text-xs text-[#647169]">{translateCentreName(entry.centre_name)}</p>
              </div>
              <div className="text-right text-xs text-[#647169] shrink-0">
                {new Date(entry.booked_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2.5 border-t border-[#EFEFEF] dark:border-white/5 flex-wrap gap-2">
              <div className="flex items-center gap-2.5 flex-wrap text-[#35413A] dark:text-slate-300">
                <span className="font-medium">
                  {translateCrop(entry.crop)} · {formatNumber(entry.expected_quantity_kg)} {t('common.kg')}
                </span>
                {entry.assay_record && (
                  <span className="text-[11px] bg-[#EAF0EA] text-[#13462E] px-2 py-0.5 rounded border border-[#D4DFD4] font-medium">
                    {entry.assay_record.grade} ({formatNumber(entry.assay_record.moisture_percentage)}%)
                  </span>
                )}
              </div>

              {entry.status === 'COMPLETED' && (
                <button
                  onClick={() => openInvoice(entry)}
                  disabled={loadingInvoice && selectedInvoiceEntry?.id === entry.id}
                  className="text-xs font-semibold text-[#13462E] dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  {loadingInvoice && selectedInvoiceEntry?.id === entry.id
                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    : <FileText className="w-3.5 h-3.5" />
                  }
                  <span>{t('invoice.view_invoice_btn')}</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedInvoiceEntry && !loadingInvoice && (
        <PrintInvoiceModal
          isOpen={!!selectedInvoiceEntry}
          onClose={closeInvoice}
          queueEntry={selectedInvoiceEntry}
          procurement={selectedProcurement}
          farmer={user}
        />
      )}
    </div>
  )
}

function getStatusBadgeOrLabel(text) {
  return text
}
