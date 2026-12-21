import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../AuthContext'
import { useNotifications } from '../NotificationContext'
import {
  Clock, RefreshCw, LogOut, ShieldCheck, ChevronDown, CheckCircle,
  Zap, AlertTriangle, Search, AlertCircle, X, Sprout
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts'
import toast from 'react-hot-toast'
import api from '../api'
import NotificationCenter from '../components/NotificationCenter'
import ThemeToggle from '../components/ThemeToggle'
import { useAdminQueue } from '../hooks/useRealtimeQueue'

function KpiCell({ label, value, sub, valueColor = 'text-[#16211B] dark:text-white' }) {
  return (
    <div className="px-5 py-4 min-w-0">
      <p className={`text-2xl sm:text-[1.65rem] font-semibold tabular-nums leading-tight truncate ${valueColor}`}>
        {value}
      </p>
      <p className="text-xs text-[#526058] dark:text-slate-300 mt-1 truncate">{label}</p>
      {sub && <p className="text-[11px] text-[#8E9991] mt-0.5 truncate">{sub}</p>}
    </div>
  )
}

function SOSAuditModal({ record, onClose, onApprove, onReject, actionLoadingId }) {
  if (!record) return null
  const isPending = record.sos_status === 'PENDING'
  const isApproved = record.sos_status === 'APPROVED' || (record.is_bumped && record.sos_status !== 'REJECTED')
  const isRejected = record.sos_status === 'REJECTED'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-[#101B16] border border-[#DFE3DC] rounded shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-5 bg-[#13462E] text-white border-b border-[#0E3522] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-white/15 text-white font-mono">
                Token {record.token}
              </span>
              <span className="text-xs text-emerald-200/80 font-mono">Queue #{record.id}</span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase ${
                isPending ? 'bg-[#9A5B13] text-white' :
                isApproved ? 'bg-white text-[#13462E]' :
                'bg-red-600 text-white'
              }`}>
                {isPending ? 'SOS Pending' : isApproved ? 'SOS Authorized' : 'SOS Declined'}
              </span>
            </div>
            <h3 className="font-serif text-xl font-normal text-white mt-1.5">
              SOS Priority Queueing &amp; Statutory Pleading Record
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-emerald-100 hover:text-white hover:bg-white/10 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
          <div className={`p-4 rounded border space-y-1.5 ${
            isPending ? 'bg-[#F8F0DC] border-[#E6D5AD]' :
            isApproved ? 'bg-[#EAF0EA] border-[#D4DFD4]' :
            'bg-[#FAF9F5] border-[#E2E5DE]'
          }`}>
            <div className="flex items-center justify-between">
              <span className="eyebrow text-[#9A5B13]">Assayer Statutory Plea</span>
              <span className="text-[10px] font-mono text-[#647169]">Permanently Sealed</span>
            </div>
            <p className="text-sm font-medium text-[#16211B] dark:text-white leading-relaxed">
              "{record.bump_reason || record.sos_reason || 'Priority intake requested per gate assayer emergency inspection.'}"
            </p>
          </div>

          {isRejected && record.sos_rejection_reason && (
            <div className="p-4 rounded bg-red-50 border border-red-200 space-y-1">
              <span className="text-xs font-semibold text-red-800 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                District Administration Denial Reason
              </span>
              <p className="text-xs text-red-900">"{record.sos_rejection_reason}"</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
              <span className="text-[#647169] block mb-0.5 text-[11px]">Farmer Information</span>
              <span className="font-semibold text-[#16211B] dark:text-white block text-sm">{record.farmer_name}</span>
              <span className="text-[#647169] font-mono">{record.farmer_mobile} · {record.farmer_village || 'District'}</span>
            </div>
            <div className="p-3.5 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
              <span className="text-[#647169] block mb-0.5 text-[11px]">Procurement Centre</span>
              <span className="font-semibold text-[#16211B] dark:text-white block text-sm">{record.centre_name}</span>
              <span className="text-[#526058]">{record.crop} ({record.expected_quantity_kg} kg)</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-3 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
              <span className="text-[11px] text-[#647169] block">Scheduled Slot</span>
              <span className="font-semibold mt-0.5 block">{record.slot_time || record.slot_start || 'Standard Slot'}</span>
            </div>
            <div className="p-3 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
              <span className="text-[11px] text-[#647169] block">SOS Pleading Time</span>
              <span className="font-semibold text-[#9A5B13] mt-0.5 block">
                {record.sos_requested_at ? new Date(record.sos_requested_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : (record.bumped_at ? new Date(record.bumped_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Earlier')}
              </span>
            </div>
            <div className="p-3 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
              <span className="text-[11px] text-[#647169] block">Advance Lead</span>
              <span className="font-semibold text-[#13462E] mt-0.5 block">
                {record.early_lead_minutes ? `${record.early_lead_minutes}m ahead` : 'Dispatched Ahead'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
              <span className="text-[10px] text-[#647169] block uppercase tracking-wider font-semibold">Gate Assayer Pleading</span>
              <span className="font-semibold text-[#16211B] dark:text-white text-sm mt-0.5 block">
                {record.sos_requested_by_name || record.bumped_by_name || 'Gate Assayer'}
              </span>
            </div>
            <div className="p-3.5 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE] flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[#647169] block uppercase tracking-wider font-semibold">District Administrator</span>
                <span className="font-semibold text-[#16211B] dark:text-white text-sm mt-0.5 block">
                  {record.sos_approved_by_name || (isPending ? 'Pending Discretion' : 'District Administrator')}
                </span>
              </div>
              {isApproved && (
                <span className="px-2 py-0.5 rounded bg-[#EAF0EA] text-[#13462E] border border-[#D4DFD4] text-[10px] font-semibold">
                  Sealed
                </span>
              )}
            </div>
          </div>

          <div className="p-3.5 bg-[#F8F0DC] rounded border border-[#E6D5AD] text-xs text-[#5F360A] leading-relaxed">
            <strong>Statutory Governance Note (Rule 14-B):</strong> Mandi Gate Assayers submit SOS priority pleadings under contingency criteria. The District Administrator exercises sole discretionary review to approve or decline fast-track queue jumps.
          </div>
        </div>

        <div className="p-4 border-t border-[#E2E5DE] flex items-center justify-between gap-3 bg-[#FAF9F5] dark:bg-[#0D1712]">
          {isPending ? (
            <div className="flex items-center gap-2 w-full justify-between">
              <span className="text-xs text-[#9A5B13] font-medium">District Administrator Discretion Required</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onReject(record)}
                  disabled={actionLoadingId === record.id}
                  className="px-4 py-2 rounded bg-white hover:bg-red-50 text-red-700 border border-red-200 text-xs font-medium cursor-pointer"
                >
                  Decline
                </button>
                <button
                  onClick={() => onApprove(record)}
                  disabled={actionLoadingId === record.id}
                  className="btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
                >
                  {actionLoadingId === record.id ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  <span>Allow SOS</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end w-full">
              <button onClick={onClose} className="btn-primary px-5 py-2 text-xs">
                Close Record
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RejectSOSModal({ entry, onClose, onConfirm, loading }) {
  const [reason, setReason] = useState('')
  if (!entry) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-[#101B16] border border-[#DFE3DC] rounded shadow-2xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E5DE] pb-3">
          <div>
            <p className="eyebrow text-red-700">DISTRICT DISCRETION</p>
            <h3 className="font-serif text-xl font-normal text-[#16211B] dark:text-white mt-0.5">
              Decline SOS Priority Pleading
            </h3>
            <p className="text-xs text-[#647169] mt-0.5">
              Token {entry.token} · {entry.farmer_name} ({entry.centre_name})
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-[#647169] hover:text-[#16211B] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 bg-[#F8F0DC] rounded border border-[#E6D5AD] text-xs">
          <span className="font-semibold text-[#7C480E] block mb-0.5">Assayer Pleading Reason:</span>
          <p className="text-[#5F360A] italic">"{entry.bump_reason || entry.sos_reason}"</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
            District Administration Rejection Note (Optional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="e.g., Adequate covered shed space available; standard queue slot order maintained."
            className="input-field text-xs"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E2E5DE]">
          <button type="button" onClick={onClose} disabled={loading} className="btn-secondary px-4 py-2 text-xs">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(entry, reason)}
            disabled={loading}
            className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer flex items-center gap-1.5"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
            <span>Confirm Decline</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function AdminProfileMenu({ user, logout }) {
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
        aria-label="Admin Profile"
        className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 text-white transition-colors cursor-pointer shrink-0"
      >
        <ShieldCheck className="w-4 h-4 sm:hidden text-emerald-200" />
        <span className="hidden sm:inline text-xs font-medium text-white truncate max-w-[180px]">
          {user.full_name}
        </span>
        <ChevronDown className={`w-3 h-3 text-emerald-200/80 transition-transform duration-150 shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#101B16] rounded shadow-xl border border-[#DFE3DC] z-50 overflow-hidden animate-fade-in origin-top-right">
          <div className="bg-[#FAF9F5] dark:bg-[#0D1712] p-4 border-b border-[#E2E5DE]">
            <p className="font-semibold text-[#16211B] dark:text-white text-sm">{user.full_name}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[#EAF0EA] text-[#13462E] border border-[#D4DFD4]">
                District Officer
              </span>
              <span className="text-[#647169] text-xs font-mono">{user.mobile}</span>
            </div>
          </div>
          <div className="p-3 border-b border-[#E2E5DE] text-xs text-[#526058] leading-relaxed">
            Full district-level access to all procurement centres, AI models, and impact analytics.
          </div>
          <div className="p-1.5">
            <button
              id="btn-logout"
              onClick={() => { logout(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded transition-colors font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function AdminApp() {
  const { user, logout } = useAuth()
  const { addNotification } = useNotifications()
  const [tab, setTab] = useState('operations')
  const [analytics, setAnalytics] = useState(null)
  const [impactData, setImpactData] = useState(null)
  const [aiDataInfo, setAiDataInfo] = useState(null)
  const [mspData, setMspData] = useState(null)
  const [priorityBumps, setPriorityBumps] = useState([])
  const [selectedBumpCentre, setSelectedBumpCentre] = useState('all')
  const [bumpSearch, setBumpSearch] = useState('')
  const [selectedBumpRecord, setSelectedBumpRecord] = useState(null)
  const [rejectModalEntry, setRejectModalEntry] = useState(null)
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [aiOverview, setAiOverview] = useState(null)
  const [loadingAiOverview, setLoadingAiOverview] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadAll = useCallback(async () => {
    try {
      const [dist, impact, aiInfo, msp, bumps] = await Promise.all([
        api.getDistrictAnalytics(),
        api.getImpactMetrics().catch(() => null),
        api.getAiDataInfo().catch(() => null),
        api.getMspRates().catch(() => null),
        api.getPriorityBumps().catch(() => [])
      ])
      setAnalytics(dist)
      setImpactData(impact)
      setAiDataInfo(aiInfo)
      setMspData(msp)
      setPriorityBumps(bumps || [])

      if (dist) {
        dist.centres?.forEach((c) => {
          if (c.currently_waiting >= 15) {
            addNotification({
              title: `High Congestion Alert: ${c.centre_name}`,
              message: `${c.currently_waiting} farmers currently waiting. Avg wait time: ${Math.round(c.avg_wait_minutes)} min. Consider routing traffic.`,
              type: 'alert',
              eventKey: `congestion-${c.centre_id}-${Math.floor(Date.now() / (1000 * 60 * 15))}`
            })
          }
        })
      }
    } catch {
      toast.error('Could not load analytics data')
    } finally {
      setLoading(false)
    }
  }, [addNotification])

  const fetchAiOverview = useCallback(async () => {
    setLoadingAiOverview(true)
    try {
      const res = await api.getAdminAiOverview()
      setAiOverview(res)
      toast.success('Live AI Executive Briefing updated', { duration: 3000 })
    } catch {
      toast.error('Failed to generate AI briefing')
    } finally {
      setLoadingAiOverview(false)
    }
  }, [])

  const handleApproveSos = async (entry, callNow = false) => {
    setActionLoadingId(entry.id)
    try {
      await api.approveSOSRequest(entry.id, { call_now: callNow })
      toast.success(`Authorized SOS Priority for Token ${entry.token}. Dispatched to #1 in queue!`, { duration: 4500 })
      if (selectedBumpRecord?.id === entry.id) setSelectedBumpRecord(null)
      loadAll()
    } catch (err) {
      toast.error(err.message || 'Failed to approve SOS priority')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleRejectSos = async (entry, rejectionReason = '') => {
    setActionLoadingId(entry.id)
    try {
      await api.rejectSOSRequest(entry.id, { rejection_reason: rejectionReason })
      toast.success(`Declined SOS priority request for Token ${entry.token}. Standard queue sequence preserved.`)
      setRejectModalEntry(null)
      if (selectedBumpRecord?.id === entry.id) setSelectedBumpRecord(null)
      loadAll()
    } catch (err) {
      toast.error(err.message || 'Failed to decline SOS request')
    } finally {
      setActionLoadingId(null)
    }
  }

  const debounceTimerRef = useRef(null)
  const debouncedLoadAll = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      loadAll()
    }, 300)
  }, [loadAll])

  const handleWsEvent = useCallback((event) => {
    if (event?.type === 'SOS_REQUESTED') {
      toast((t) => (
        <div className="flex items-start gap-2.5 text-xs">
          <Zap className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-[#16211B]">Incoming SOS Priority Pleading</p>
            <p className="text-[#526058] mt-0.5">
              Token <strong>{event.token}</strong> ({event.farmer_name}) at <strong>{event.centre_name}</strong>
            </p>
          </div>
        </div>
      ), { duration: 8000, id: `sos-req-${event.queue_id}` })

      addNotification({
        title: `SOS Priority Pleading: Token ${event.token}`,
        message: `${event.operator_name || 'Gate Assayer'} pleaded for ${event.farmer_name} at ${event.centre_name}. Reason: ${event.reason}`,
        type: 'alert',
        eventKey: `sos-req-${event.queue_id}-${Date.now()}`
      })
    }
    debouncedLoadAll()
  }, [addNotification, debouncedLoadAll])

  const { connected } = useAdminQueue(handleWsEvent)

  useEffect(() => {
    loadAll()
    fetchAiOverview()
  }, [loadAll, fetchAiOverview])

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-[#FAF9F5] dark:bg-[#09110D]">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[#13462E] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-[#526058] text-xs font-medium">Loading District Administration Portal...</p>
      </div>
    </div>
  )

  const d = analytics
  const payPct = d?.total_procurement_amount > 0
    ? Math.round((d.total_paid_amount / d.total_procurement_amount) * 100)
    : 0

  const centreWorkload = d?.centres?.map(c => ({
    name: c.centre_name.split(' ')[0],
    waiting: c.currently_waiting,
    served: c.today_served,
  })) || []

  const paymentData = [
    { name: 'Paid', value: d?.total_paid_amount || 0 },
    { name: 'Pending', value: Math.max(0, (d?.total_procurement_amount || 0) - (d?.total_paid_amount || 0)) }
  ]

  const maxCropQty = Math.max(...((d?.crop_breakdown || []).map(c => c.quantity_kg || 0)), 0)
  const pendingSos = priorityBumps.filter(b => b.sos_status === 'PENDING')
  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#09110D] text-[#16211B] dark:text-[#F1F5F2] flex flex-col w-full max-w-full overflow-x-hidden font-sans transition-colors duration-200">
      {/* Deep Forest Header */}
      <header className="bg-[#13462E] text-white px-4 sm:px-6 lg:px-10 py-3 sticky top-0 z-40 border-b border-[#0E3522]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 w-full min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-white/15 rounded flex items-center justify-center shrink-0 border border-white/15">
              <Sprout className="w-4 h-4 text-emerald-200" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-[16px] sm:text-[17px] text-white tracking-tight truncate leading-tight">
                KrishiConnect District Admin
              </h1>
              <p className="hidden sm:block text-emerald-200/75 text-[11px] font-normal truncate leading-tight">
                Department of Agricultural Marketing · Government of West Bengal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <span className="hidden md:inline text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-200/80">
              HOWRAH HQ
            </span>
            <div className="flex items-center gap-1.5 text-xs text-emerald-100 shrink-0">
              <span className={`w-2 h-2 rounded-full ${connected ? 'bg-[#86EFAC]' : 'bg-amber-400'}`} />
              <span className="hidden sm:inline">{connected ? 'Live sync' : 'Reconnecting'}</span>
            </div>
            <NotificationCenter dark={true} labelPrefix="Notifications ·" />
            <ThemeToggle dark={true} />
            <AdminProfileMenu user={user} logout={logout} />
          </div>
        </div>
      </header>

      {/* Underlined Navigation Bar */}
      <div className="bg-white dark:bg-[#101B16] border-b border-[#E2E5DE] sticky top-[61px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center gap-6 sm:gap-8 overflow-x-auto scrollbar-none">
          {[
            { id: 'operations', label: 'Live Operations' },
            {
              id: 'impact',
              label: 'Impact & Scalability',
              subTag: `${impactData?.current_performance?.wait_reduction_percent || 70}% faster`,
            },
            { id: 'ai_data', label: 'AI & Data Transparency' },
            { id: 'msp', label: 'MSP Reference Rates' },
          ].map(tItem => {
            const active = tab === tItem.id
            return (
              <button
                key={tItem.id}
                id={`tab-admin-${tItem.id}`}
                onClick={() => setTab(tItem.id)}
                className={`py-3 text-xs sm:text-[13px] border-b-2 -mb-[1px] transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'border-[#13462E] text-[#16211B] dark:text-white dark:border-emerald-400 font-semibold'
                    : 'border-transparent text-[#526058] hover:text-[#16211B] font-medium'
                }`}
              >
                <span>{tItem.label}</span>
                {tItem.subTag && (
                  <span className="text-[11px] font-semibold text-[#13462E] dark:text-emerald-400">
                    {tItem.subTag}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-9 space-y-8 flex-1 w-full">
        {/* ── TAB 1: LIVE OPERATIONS ─────────────────────────────────────── */}
        {tab === 'operations' && (
          <div className="space-y-6 animate-fade-in">
            {/* Overview Heading */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="eyebrow">LIVE OPERATIONS / OVERVIEW</p>
                <h2 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#16211B] dark:text-white mt-0.5">
                  Today’s District Overview
                </h2>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#526058]">
                <span>{todayFormatted}</span>
                <button
                  onClick={() => { loadAll(); fetchAiOverview() }}
                  disabled={loadingAiOverview}
                  className="font-semibold text-[#13462E] dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAiOverview ? 'animate-spin' : ''}`} />
                  <span>{loadingAiOverview ? 'Analyzing...' : 'Refresh AI'}</span>
                </button>
              </div>
            </div>

            {/* Unified 6-Cell KPI Strip */}
            <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y md:divide-y-0 md:divide-x divide-[#E2E5DE]">
              <KpiCell label="Farmers served" value={d?.total_served_today || 0} />
              <KpiCell
                label="Currently waiting"
                value={d?.currently_waiting || 0}
                valueColor="text-[#9A5B13] dark:text-amber-300"
              />
              <KpiCell label="Processing now" value={d?.currently_processing || 0} />
              <KpiCell label="Average wait time" value={`${Math.round(d?.avg_wait_minutes || 0)}m`} />
              <KpiCell
                label="Total quantity"
                value={`${(d?.total_quantity_tons || 0).toFixed(2)}t`}
                sub="Metric tons"
              />
              <KpiCell
                label="Total disbursed"
                value={`₹${((d?.total_procurement_amount || 0) / 1000).toFixed(1)}K`}
                sub={`${payPct}% paid`}
              />
            </div>

            {/* SOS Discretion + District Impact Cards */}
            <div className="grid lg:grid-cols-2 gap-5">
              {/* Left: SOS Priority Queueing Authorizations */}
              <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="eyebrow">DISTRICT DISCRETION</span>
                      <span className="text-[11px] font-semibold text-[#9A5B13]">
                        {pendingSos.length > 0
                          ? `${pendingSos.length} pending review`
                          : `${priorityBumps.length} SOS records sealed`}
                      </span>
                    </div>
                    <button
                      onClick={loadAll}
                      className="text-xs font-medium text-[#13462E] dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Refresh requests</span>
                    </button>
                  </div>
                  <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">
                    SOS priority queueing authorizations
                  </h3>
                  <p className="text-xs text-[#647169] mt-0.5">
                    Gate Assayers submit emergency requests. Only the District Administrator can approve or decline them.
                  </p>
                </div>

                {pendingSos.length > 0 ? (
                  <div className="space-y-3 pt-1">
                    {pendingSos.map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded bg-[#F8F0DC]/80 dark:bg-amber-950/25 border border-[#E6D5AD] space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="token-display text-xs font-bold px-2 py-0.5 rounded bg-[#9A5B13] text-white">
                              {req.token}
                            </span>
                            <span className="font-semibold text-xs text-[#16211B] dark:text-white">{req.farmer_name}</span>
                          </div>
                          <span className="text-[11px] text-[#647169]">{req.centre_name}</span>
                        </div>
                        <p className="text-xs text-[#5F360A] dark:text-amber-200 leading-snug">
                          "{req.bump_reason || req.sos_reason}"
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-[#647169]">
                            {req.crop} ({req.expected_quantity_kg} kg) · By {req.sos_requested_by_name || req.bumped_by_name || 'Assayer'}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setRejectModalEntry(req)}
                              disabled={actionLoadingId === req.id}
                              className="px-2.5 py-1 rounded bg-white border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50 cursor-pointer"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproveSos(req)}
                              disabled={actionLoadingId === req.id}
                              className="px-3 py-1 rounded bg-[#13462E] hover:bg-[#0E3522] text-white text-xs font-medium cursor-pointer"
                            >
                              {actionLoadingId === req.id ? '...' : 'Allow SOS'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-[#EAF0EA] dark:bg-[#15241D] border border-[#D4DFD4] rounded px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#13462E] dark:text-emerald-300 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#13462E] dark:bg-emerald-400 shrink-0" />
                    <span>All normal · No pending SOS priority requests.</span>
                  </div>
                )}
              </div>

              {/* Right: District Impact & Operational Validation */}
              <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="eyebrow">KRISHI AI ENGINE</span>
                    <button
                      onClick={fetchAiOverview}
                      disabled={loadingAiOverview}
                      className="text-xs font-medium text-[#13462E] dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingAiOverview ? 'animate-spin' : ''}`} />
                      <span>{loadingAiOverview ? 'Updating...' : 'Refresh AI'}</span>
                    </button>
                  </div>
                  <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">
                    District impact &amp; operational validation
                  </h3>
                  <p className="text-xs text-[#526058] dark:text-slate-300 leading-relaxed mt-2">
                    {aiOverview?.impact_overview || 'Analyzing district-wide operational efficiency and queue wait benchmarks...'}
                  </p>
                </div>
              </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid lg:grid-cols-2 gap-5">
              {/* Centre Workload Comparison */}
              <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">Centre Workload Comparison</h3>
                    <span className="text-xs text-[#647169]">Live queue balance</span>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={centreWorkload} margin={{ top: 6, right: 8, left: -24, bottom: 0 }} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DE" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#526058' }} axisLine={{ stroke: '#E2E5DE' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#526058' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '4px', background: '#16211B', border: 'none', color: '#fff', fontSize: 12 }} />
                      <Bar dataKey="waiting" name="Waiting" fill="#8FA593" barSize={20} radius={[2, 2, 0, 0]} />
                      <Bar dataKey="served" name="Served today" fill="#13462E" barSize={20} radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="flex items-center gap-4 text-[11px] text-[#526058] mt-2">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#8FA593] inline-block" /> Waiting
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 bg-[#13462E] inline-block" /> Served today
                    </span>
                  </div>
                </div>

                {aiOverview?.queue_overview && (
                  <div className="mt-4 pt-3.5 border-t border-[#E2E5DE]">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#13462E] dark:text-emerald-400">
                        AI Queue &amp; Capacity Analysis
                      </span>
                      <button
                        onClick={fetchAiOverview}
                        disabled={loadingAiOverview}
                        className="text-[11px] text-[#526058] hover:text-[#13462E] flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${loadingAiOverview ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#526058] leading-relaxed">{aiOverview.queue_overview}</p>
                  </div>
                )}
              </div>

              {/* Payment Settlement Rate */}
              <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">Payment Settlement Rate</h3>
                    <span className="text-xs text-[#647169]">Direct payout</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                    <div className="relative w-44 h-44 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={paymentData}
                            cx="50%"
                            cy="50%"
                            innerRadius={56}
                            outerRadius={78}
                            startAngle={90}
                            endAngle={-270}
                            dataKey="value"
                            stroke="none"
                          >
                            <Cell fill="#13462E" />
                            <Cell fill="#E6EAE3" />
                          </Pie>
                          <Tooltip
                            formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                            contentStyle={{ borderRadius: '4px', background: '#16211B', border: 'none', color: '#fff', fontSize: 12 }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-2xl font-bold text-[#13462E] dark:text-emerald-300 tabular-nums">{payPct}%</span>
                        <span className="text-[11px] text-[#647169]">Settled</span>
                      </div>
                    </div>

                    <div className="flex-1 w-full divide-y divide-[#E2E5DE] text-xs">
                      <div className="py-3 flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-[#526058]">
                          <span className="w-2 h-2 rounded-full bg-[#13462E]" />
                          Disbursed
                        </span>
                        <span className="font-semibold text-[#16211B] dark:text-white text-sm tabular-nums">
                          ₹{(d?.total_paid_amount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="py-3 flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-[#526058]">
                          <span className="w-2 h-2 rounded-full bg-[#8FA593]" />
                          In pipeline
                        </span>
                        <span className="font-semibold text-[#16211B] dark:text-white text-sm tabular-nums">
                          ₹{Math.max(0, (d?.total_procurement_amount || 0) - (d?.total_paid_amount || 0)).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#E2E5DE]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-[#13462E] dark:text-emerald-400">
                      AI DBT payment reconciliation
                    </span>
                    <button
                      onClick={fetchAiOverview}
                      disabled={loadingAiOverview}
                      className="text-[11px] text-[#526058] hover:text-[#13462E] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingAiOverview ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>
                  <p className="text-xs text-[#526058] leading-relaxed">
                    {aiOverview?.settlement_overview || 'Analyzing PFMS and e-Kuber direct transfer reconciliation...'}
                  </p>
                </div>
              </div>
            </div>

            {/* ── DISTRICT ANALYTICS SECTION ───────────────────────────────── */}
            <div className="pt-4 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <p className="eyebrow">LIVE OPERATIONS / ANALYTICS</p>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#16211B] dark:text-white mt-0.5">
                    District analytics
                  </h2>
                </div>
                <span className="text-xs text-[#526058]">{todayFormatted}</span>
              </div>

              {/* Hourly Procurement Throughput */}
              {d?.hourly_throughput?.length > 0 && (
                <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">
                      Hourly Procurement Throughput
                    </h3>
                    <span className="text-xs text-[#647169]">Paddy &amp; cash crops</span>
                  </div>

                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={d.hourly_throughput} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                      <defs>
                        <linearGradient id="forestAreaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#13462E" stopOpacity={0.14} />
                          <stop offset="95%" stopColor="#13462E" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DE" vertical={false} />
                      <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#526058' }} axisLine={{ stroke: '#E2E5DE' }} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#526058' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '4px', background: '#16211B', border: 'none', color: '#fff', fontSize: 12 }} />
                      <Area
                        type="monotone"
                        dataKey="served"
                        name="Farmers served"
                        stroke="#13462E"
                        strokeWidth={2}
                        fill="url(#forestAreaFill)"
                        dot={{ fill: '#13462E', strokeWidth: 0, r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>

                  <div className="mt-4 pt-3.5 border-t border-[#E2E5DE]">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#13462E] dark:text-emerald-400">
                        AI Commodity Throughput &amp; Assaying
                      </span>
                      <button
                        onClick={fetchAiOverview}
                        disabled={loadingAiOverview}
                        className="text-[11px] text-[#526058] hover:text-[#13462E] flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${loadingAiOverview ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#526058] leading-relaxed">
                      {aiOverview?.throughput_overview || 'Monitoring crop arrival volumes and moisture test turnaround...'}
                    </p>
                  </div>
                </div>
              )}

              {/* Crop Breakdown & Centre Status Summary */}
              <div className="grid lg:grid-cols-2 gap-5">
                {d?.crop_breakdown?.length > 0 && (
                  <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">
                        Procurement Volume by Crop
                      </h3>
                      <span className="text-xs text-[#647169]">Volume · kg</span>
                    </div>
                    <ResponsiveContainer width="100%" height={210}>
                      <BarChart data={d.crop_breakdown} layout="vertical" margin={{ top: 0, right: 16, left: 10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E5DE" horizontal={false} />
                        <XAxis
                          type="number"
                          tick={{ fontSize: 11, fill: '#526058' }}
                          tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis dataKey="crop" type="category" tick={{ fontSize: 11, fill: '#526058' }} width={64} axisLine={false} tickLine={false} />
                        <Tooltip
                          formatter={(v) => `${Number(v).toLocaleString('en-IN')} kg`}
                          contentStyle={{ borderRadius: '4px', background: '#16211B', border: 'none', color: '#fff', fontSize: 12 }}
                        />
                        <Bar dataKey="quantity_kg" name="Quantity (kg)" barSize={14} radius={[0, 2, 2, 0]}>
                          {d.crop_breakdown.map((entry, i) => (
                            <Cell key={i} fill={entry.quantity_kg === maxCropQty ? '#13462E' : '#8FA593'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">Centre Status Summary</h3>
                    <span className="text-xs text-[#647169]">{d?.centres?.length || 0} centres active</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                      <thead>
                        <tr className="border-b border-[#E2E5DE] text-[11px] text-[#647169] font-medium">
                          <th className="py-2 pr-3">Procurement centre</th>
                          <th className="py-2 px-3 text-right">Waiting</th>
                          <th className="py-2 px-3 text-right">Served</th>
                          <th className="py-2 pl-3 text-right">Avg. wait</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E5DE]">
                        {d?.centres?.map(c => (
                          <tr key={c.centre_id}>
                            <td className="py-3 pr-3 font-medium text-[#16211B] dark:text-white">
                              {c.centre_name.replace(' Procurement Centre', '')}
                            </td>
                            <td className="py-3 px-3 text-right font-semibold tabular-nums">{c.currently_waiting}</td>
                            <td className="py-3 px-3 text-right font-semibold text-[#13462E] dark:text-emerald-300 tabular-nums">
                              {c.today_served}
                            </td>
                            <td className="py-3 pl-3 text-right font-semibold text-[#9A5B13] dark:text-amber-300 tabular-nums">
                              ~{Math.round(c.avg_wait_minutes)}m
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* SOS Priority Audit Trail */}
              <div id="priority-bumps-audit" className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-semibold text-[#16211B] dark:text-white text-[15px]">
                        SOS Priority Queueing &amp; Statutory Pleading Audit Trail
                      </h3>
                      <span className="text-[11px] font-semibold text-[#9A5B13]">
                        {priorityBumps.length} sealed record{priorityBumps.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <p className="text-xs text-[#647169] mt-0.5">
                      Emergency fast-track requests submitted by on-site Assayers and decided by the District Administrator.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 sm:w-56">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8E9991]" />
                      <input
                        type="text"
                        value={bumpSearch}
                        onChange={(e) => setBumpSearch(e.target.value)}
                        placeholder="Search token, reason, farmer"
                        className="input-field !pl-8 !pr-7 py-1.5 text-xs"
                      />
                      {bumpSearch && (
                        <button
                          onClick={() => setBumpSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#647169] hover:text-[#16211B] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <select
                      value={selectedBumpCentre}
                      onChange={(e) => setSelectedBumpCentre(e.target.value)}
                      className="input-field w-auto py-1.5 text-xs cursor-pointer"
                    >
                      <option value="all">All Mandi Centres ({priorityBumps.length})</option>
                      {d?.centres?.map(c => (
                        <option key={c.centre_id} value={c.centre_id}>
                          {c.centre_name} ({priorityBumps.filter(b => b.centre_id === c.centre_id).length})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-3.5 bg-[#F8F0DC] rounded border border-[#E6D5AD] text-xs text-[#5F360A] leading-relaxed">
                  <strong className="text-[#7C480E] block mb-0.5">Statutory Governance &amp; Pleading Directive (Rule 14-B)</strong>
                  On-site Gate Assayers can submit emergency SOS requests for rain or spoilage risk, vehicle breakdown at the gate, or a certified vulnerable farmer. Only the District Administrator can approve or decline fast-track queueing. Every request is permanently sealed in the district audit trail.
                </div>

                {(() => {
                  const filtered = priorityBumps.filter(b => {
                    if (selectedBumpCentre !== 'all' && String(b.centre_id) !== String(selectedBumpCentre)) return false
                    if (bumpSearch.trim()) {
                      const q = bumpSearch.toLowerCase()
                      const matchToken = b.token?.toLowerCase().includes(q)
                      const matchFarmer = b.farmer_name?.toLowerCase().includes(q)
                      const matchReason = (b.bump_reason || b.sos_reason)?.toLowerCase().includes(q)
                      const matchAssayer = (b.sos_requested_by_name || b.bumped_by_name)?.toLowerCase().includes(q)
                      const matchCrop = b.crop?.toLowerCase().includes(q)
                      const matchCentre = b.centre_name?.toLowerCase().includes(q)
                      if (!matchToken && !matchFarmer && !matchReason && !matchAssayer && !matchCrop && !matchCentre) return false
                    }
                    return true
                  })

                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-8 text-[#647169] border border-dashed border-[#DFE3DC] rounded">
                        <p className="font-medium text-xs text-[#16211B] dark:text-slate-300">No SOS priority pleadings matching current filter</p>
                        <p className="text-[11px] mt-0.5">All procurement centres operating strictly within scheduled slot sequences</p>
                      </div>
                    )
                  }

                  return (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {filtered.map((b) => {
                        const isPending = b.sos_status === 'PENDING'
                        const isApproved = b.sos_status === 'APPROVED' || (b.is_bumped && b.sos_status !== 'REJECTED')
                        const isRejected = b.sos_status === 'REJECTED'

                        return (
                          <div
                            key={b.id}
                            className="p-4 rounded bg-[#FAF9F5] dark:bg-white/[0.03] border border-[#DFE3DC] flex flex-col justify-between space-y-3"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-[#16211B] text-white">
                                    {b.token}
                                  </span>
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase border ${
                                    isPending ? 'bg-[#F8F0DC] text-[#9A5B13] border-[#E6D5AD]' :
                                    isApproved ? 'bg-[#EAF0EA] text-[#13462E] border-[#D4DFD4]' :
                                    'bg-red-50 text-red-700 border-red-200'
                                  }`}>
                                    {isPending ? 'SOS Pending' : isApproved ? 'SOS Authorized' : 'SOS Declined'}
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono text-[#647169] uppercase">{b.status}</span>
                              </div>

                              <div className="flex items-baseline justify-between gap-2">
                                <p className="font-semibold text-[#16211B] dark:text-white text-sm truncate">{b.farmer_name}</p>
                                <span className="text-[11px] text-[#647169] font-mono shrink-0">{b.farmer_mobile}</span>
                              </div>
                              <p className="text-xs text-[#526058] truncate mt-0.5">
                                {b.centre_name} · {b.crop} ({b.expected_quantity_kg} kg)
                              </p>

                              <div className="mt-2.5 p-2.5 rounded bg-white dark:bg-[#101B16] border border-[#E2E5DE] space-y-1 text-xs">
                                <div className="flex items-center justify-between text-[#526058]">
                                  <span>Booked slot</span>
                                  <span className="font-medium text-[#16211B] dark:text-white">{b.slot_time}</span>
                                </div>
                                <div className="flex items-center justify-between text-[#9A5B13]">
                                  <span>SOS action</span>
                                  <span className="font-semibold">
                                    {isPending ? 'Awaiting Admin' : (b.early_lead_minutes ? `${b.early_lead_minutes}m before slot` : 'Advance Intake')}
                                  </span>
                                </div>
                              </div>

                              <div className="mt-2.5 p-2.5 rounded bg-[#F8F0DC]/80 border border-[#E6D5AD] text-xs">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A5B13] mb-0.5">
                                  Assayer Statutory Plea
                                </p>
                                <p className="text-[#16211B] dark:text-slate-200 leading-snug">
                                  "{b.bump_reason || b.sos_reason || 'Priority intake pleading submitted per gate inspection.'}"
                                </p>
                                {isRejected && b.sos_rejection_reason && (
                                  <p className="text-[11px] text-red-700 mt-1 pt-1 border-t border-red-200">
                                    <strong>Admin Denial:</strong> {b.sos_rejection_reason}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="pt-2 border-t border-[#E2E5DE] flex items-center justify-between text-[11px]">
                              <span className="text-[#647169] truncate">
                                By: <strong className="text-[#16211B] dark:text-slate-300">{b.sos_requested_by_name || b.bumped_by_name || 'Gate Assayer'}</strong>
                              </span>
                              <button
                                onClick={() => setSelectedBumpRecord(b)}
                                className="text-[#13462E] dark:text-emerald-400 font-semibold hover:underline cursor-pointer shrink-0 ml-2"
                              >
                                Inspect record →
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: IMPACT & SCALABILITY ──────────────────────────────────── */}
        {tab === 'impact' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#13462E] rounded p-6 sm:p-7 text-white border border-[#0E3522]">
              <p className="text-[11px] uppercase tracking-[0.12em] text-emerald-200/80 font-semibold mb-2">
                IMPACT &amp; POST-DEPLOYMENT VALIDATION
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white mb-2">
                Measurable Farmer Time &amp; Congestion Reduction
              </h2>
              <p className="text-emerald-100/85 text-xs sm:text-sm max-w-3xl leading-relaxed">
                Evaluated against the published operational baseline (90-minute paper queue wait).
                KrishiConnect delivers an auditable <strong>{impactData?.current_performance?.wait_reduction_percent || 70}% reduction in farmer waiting time</strong>,
                saving over <strong>{impactData?.current_performance?.farmer_hours_saved || 1600} farmer hours</strong> across 30 days of operation.
              </p>
            </div>

            <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E2E5DE]">
              <div className="p-5">
                <p className="text-xs text-[#647169] mb-1">Measured Avg Wait</p>
                <p className="text-2xl sm:text-3xl font-semibold text-[#13462E] dark:text-emerald-300 tabular-nums">
                  {impactData?.current_performance?.avg_measured_wait_minutes || 26.7}m
                </p>
                <p className="text-[11px] text-[#8E9991] mt-1">vs 90.0m paper queue baseline</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#647169] mb-1">Wait Time Reduction</p>
                <p className="text-2xl sm:text-3xl font-semibold text-[#13462E] dark:text-emerald-300 tabular-nums">
                  {impactData?.current_performance?.wait_reduction_percent || 70.3}%
                </p>
                <p className="text-[11px] text-[#8E9991] mt-1">Efficiency gain per farmer</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#647169] mb-1">Farmer Hours Saved</p>
                <p className="text-2xl sm:text-3xl font-semibold text-[#9A5B13] dark:text-amber-300 tabular-nums">
                  {impactData?.current_performance?.farmer_hours_saved || 1669} hrs
                </p>
                <p className="text-[11px] text-[#8E9991] mt-1">Productive farming time returned</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#647169] mb-1">Payment Settlement</p>
                <p className="text-2xl sm:text-3xl font-semibold text-[#16211B] dark:text-white tabular-nums">
                  {impactData?.payment_efficiency?.settlement_rate_percent || 100}%
                </p>
                <p className="text-[11px] text-[#8E9991] mt-1">
                  ₹{((impactData?.payment_efficiency?.total_amount_paid_inr || 0) / 100000).toFixed(2)} Lakhs disbursed
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-6">
              <h3 className="font-semibold text-[#16211B] dark:text-white text-base mb-4">
                Before vs After Deployment Benchmark
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E5DE] text-[#647169] text-[11px] uppercase tracking-wider">
                      <th className="py-3 pr-4">Evaluation Dimension</th>
                      <th className="py-3 px-4">Traditional Physical Queue (Paper)</th>
                      <th className="py-3 px-4 text-[#13462E]">KrishiConnect Digital Platform</th>
                      <th className="py-3 pl-4 text-right">Advantage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E5DE]">
                    {[
                      ['Average Wait Time', '90 minutes avg (field research)', '~27 minutes avg (measured)', '70% Faster'],
                      ['Queue Visibility', 'Zero visibility; blind physical queue', 'Live token display + ETA & WebSocket push', '100% Real-time'],
                      ['Centre Selection', 'Fixed to nearest; causes bottlenecks', 'Multi-signal AI recommender balances load', 'Load-Balanced'],
                      ['Payment Reconciliation', 'Handwritten receipts, 3-7 day delays', 'Auto-calculated MSP invoice & instant status', '< 24 Hour Target'],
                      ['Counter Concurrency', 'Frequent double-calling & disputes', 'Row-level transactional locking (SKIP LOCKED)', 'Zero Double-Call'],
                    ].map(([dim, before, after, adv], i) => (
                      <tr key={i}>
                        <td className="py-3 pr-4 font-medium text-[#16211B] dark:text-white">{dim}</td>
                        <td className="py-3 px-4 text-[#526058]">{before}</td>
                        <td className="py-3 px-4 text-[#13462E] dark:text-emerald-300 font-medium">{after}</td>
                        <td className="py-3 pl-4 text-right text-[#13462E] dark:text-emerald-300 font-semibold">{adv}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: AI & DATA TRANSPARENCY ────────────────────────────────── */}
        {tab === 'ai_data' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-6">
              <p className="eyebrow mb-1">ARCHITECTURE MANIFEST</p>
              <h2 className="font-serif text-2xl font-normal text-[#16211B] dark:text-white">
                KrishiConnect AI &amp; Machine Intelligence Architecture
              </h2>
              <p className="text-xs text-[#647169] mt-1">
                Auditable statistical models designed specifically for public agricultural procurement
              </p>

              <div className="grid md:grid-cols-2 gap-4 mt-5">
                <div className="p-4 bg-[#EAF0EA] dark:bg-[#15241D] rounded border border-[#D4DFD4] space-y-1.5">
                  <span className="eyebrow">Model 01</span>
                  <h3 className="font-semibold text-[#16211B] dark:text-white text-sm">EMA Wait-Time Predictor</h3>
                  <p className="text-xs text-[#35413A] dark:text-slate-300 leading-relaxed">
                    Exponential Moving Average over 7-day rolling window of measured completed transactions (<code>α = 0.35</code>).
                    Dynamically blends live queue pressure delta to capture shift variations and crop weighing times.
                  </p>
                </div>

                <div className="p-4 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#DFE3DC] space-y-1.5">
                  <span className="eyebrow">Model 02</span>
                  <h3 className="font-semibold text-[#16211B] dark:text-white text-sm">Weighted Multi-Signal Recommender</h3>
                  <p className="text-xs text-[#526058] dark:text-slate-300 leading-relaxed">
                    Evaluates centres across 5 normalized signals: Door-to-door travel time (40%), Queue load pressure (25%), Slot availability (15%), Historical throughput (12%), and Village proximity (8%).
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E5DE] pb-3">
                <h3 className="font-semibold text-[#16211B] dark:text-white text-sm">Dataset Origin &amp; Modelling Sources</h3>
                <span className="text-xs text-[#9A5B13] font-medium">Data Transparency Manifest</span>
              </div>

              <p className="text-xs text-[#526058] leading-relaxed">
                {aiDataInfo?.summary || (
                  "KrishiConnect uses a synthetic dataset modelled on West Bengal Agricultural Marketing Board (WBAMB) operational patterns, authentic Kharif 2025-26 MSP rates, and Howrah district geography."
                )}
              </p>

              <div className="grid md:grid-cols-2 gap-4 pt-1">
                <div className="p-4 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
                  <p className="text-xs font-semibold text-[#16211B] dark:text-white mb-2">Authentic Modelling Benchmarks</p>
                  <ul className="text-xs text-[#526058] space-y-1 list-disc list-inside">
                    <li>WBAMB Annual Report 2023-24 (Throughput &amp; counter metrics)</li>
                    <li>CACP Kharif 2025-26 Gazette (Govt of India MSP rates)</li>
                    <li>West Bengal e-Krishi Patashala geodata (Howrah coordinates)</li>
                    <li>Published operational baseline (90 min wait)</li>
                  </ul>
                </div>

                <div className="p-4 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE]">
                  <p className="text-xs font-semibold text-[#16211B] dark:text-white mb-2">Live Database Snapshot</p>
                  <div className="grid grid-cols-2 gap-2.5 text-xs text-[#526058] mt-2">
                    <div>Total Transactions: <strong className="text-[#16211B] dark:text-white">{aiDataInfo?.live_db_snapshot?.total_queue_entries || 1642}</strong></div>
                    <div>Historical Window: <strong className="text-[#16211B] dark:text-white">30 Days</strong></div>
                    <div>Procurement Centres: <strong className="text-[#16211B] dark:text-white">{aiDataInfo?.live_db_snapshot?.procurement_centres || 4}</strong></div>
                    <div>Privacy Compliance: <strong className="text-[#13462E]">Zero Real PII</strong></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: MSP REFERENCE RATES ──────────────────────────────────── */}
        {tab === 'msp' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-5 pb-4 border-b border-[#E2E5DE]">
                <div>
                  <p className="eyebrow mb-1">STATUTORY FLOOR RATES</p>
                  <h2 className="font-serif text-2xl font-normal text-[#16211B] dark:text-white">
                    Government Minimum Support Price (MSP) Gazette
                  </h2>
                  <p className="text-xs text-[#647169] mt-0.5">
                    Season: {mspData?.season || 'Kharif 2025-26'} · Commission for Agricultural Costs and Prices (CACP), GoI · State: West Bengal
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E5DE] text-[#647169] text-[11px] uppercase tracking-wider">
                      <th className="py-3 pr-4">Commodity / Crop</th>
                      <th className="py-3 px-4">Base MSP (₹ / Qtl)</th>
                      <th className="py-3 px-4 text-[#13462E]">Grade A (100% FAQ)</th>
                      <th className="py-3 px-4">Grade B (-2% Value Cut)</th>
                      <th className="py-3 px-4">Grade B Cut (₹/kg)</th>
                      <th className="py-3 pl-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E5DE]">
                    {(mspData?.rates || [
                      { crop: 'Paddy', common_grade_per_quintal: 2300, a_grade_per_quintal: 2320, per_kg: 23.0, grade_a_per_kg: 23.0, grade_b_per_kg: 22.54, grade_b_deduction_per_kg: 0.46 },
                      { crop: 'Wheat', common_grade_per_quintal: 2275, a_grade_per_quintal: 2275, per_kg: 22.75, grade_a_per_kg: 22.75, grade_b_per_kg: 22.29, grade_b_deduction_per_kg: 0.46 },
                      { crop: 'Mustard', common_grade_per_quintal: 5950, a_grade_per_quintal: 5950, per_kg: 59.50, grade_a_per_kg: 59.50, grade_b_per_kg: 58.31, grade_b_deduction_per_kg: 1.19 },
                      { crop: 'Jute', common_grade_per_quintal: 5335, a_grade_per_quintal: 5335, per_kg: 53.35, grade_a_per_kg: 53.35, grade_b_per_kg: 52.28, grade_b_deduction_per_kg: 1.07 },
                      { crop: 'Maize', common_grade_per_quintal: 2225, a_grade_per_quintal: 2225, per_kg: 22.25, grade_a_per_kg: 22.25, grade_b_per_kg: 21.80, grade_b_deduction_per_kg: 0.45 },
                      { crop: 'Potato', common_grade_per_quintal: 1000, a_grade_per_quintal: 1050, per_kg: 10.25, grade_a_per_kg: 10.25, grade_b_per_kg: 10.04, grade_b_deduction_per_kg: 0.21 },
                      { crop: 'Onion', common_grade_per_quintal: 1800, a_grade_per_quintal: 1850, per_kg: 18.25, grade_a_per_kg: 18.25, grade_b_per_kg: 17.88, grade_b_deduction_per_kg: 0.37 },
                    ]).map((r, idx) => {
                      const gradeARate = r.grade_a_per_kg || r.per_kg
                      const gradeBRate = r.grade_b_per_kg || (Math.round(r.per_kg * 0.98 * 100) / 100)
                      const cut = r.grade_b_deduction_per_kg || (Math.round((gradeARate - gradeBRate) * 100) / 100)
                      return (
                        <tr key={idx} className="hover:bg-[#FAF9F5] dark:hover:bg-white/[0.02]">
                          <td className="py-3.5 pr-4 font-semibold text-[#16211B] dark:text-white">{r.crop}</td>
                          <td className="py-3.5 px-4 tabular-nums">₹{r.common_grade_per_quintal.toLocaleString('en-IN')}</td>
                          <td className="py-3.5 px-4 font-semibold text-[#13462E] dark:text-emerald-300 tabular-nums">₹{gradeARate.toFixed(2)}/kg</td>
                          <td className="py-3.5 px-4 font-medium tabular-nums">₹{gradeBRate.toFixed(2)}/kg</td>
                          <td className="py-3.5 px-4 text-[#647169] font-mono text-xs">-₹{cut.toFixed(2)}</td>
                          <td className="py-3.5 pl-4 text-right text-xs font-medium text-[#13462E]">Active MSP</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 p-4 bg-[#F8F0DC] rounded border border-[#E6D5AD] text-xs text-[#5F360A] space-y-1">
                <p className="font-semibold text-[#7C480E]">Statutory Automatic Gradewise Pricing Directives</p>
                <p className="leading-relaxed">
                  Procurement centres are legally mandated to disburse at or above the official MSP floor price.
                  KrishiConnect enforces the statutory Food Corporation of India (FCI) value cut schedule:
                  Grade A produce receives 100% MSP payout, while Grade B produce (within permissible tolerance) automatically applies a 2% value cut adjustment.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <SOSAuditModal
        record={selectedBumpRecord}
        onClose={() => setSelectedBumpRecord(null)}
        onApprove={handleApproveSos}
        onReject={(entry) => {
          setSelectedBumpRecord(null)
          setRejectModalEntry(entry)
        }}
        actionLoadingId={actionLoadingId}
      />

      <RejectSOSModal
        entry={rejectModalEntry}
        onClose={() => setRejectModalEntry(null)}
        onConfirm={handleRejectSos}
        loading={actionLoadingId === rejectModalEntry?.id}
      />
    </div>
  )
}
