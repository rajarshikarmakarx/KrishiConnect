import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '../AuthContext'
import { useNotifications } from '../NotificationContext'
import {
  Users, X, IndianRupee, User, LogOut, Building2, ChevronDown, Scale,
  AlertCircle, ShieldCheck, ShieldAlert, Droplets, Sun,
  Zap, Lock, Award, ArrowRight
} from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api'
import NotificationCenter from '../components/NotificationCenter'
import ThemeToggle from '../components/ThemeToggle'
import QualityStandardsModal from '../components/farmer/QualityStandardsModal'
import { useCentreQueue } from '../hooks/useRealtimeQueue'

const MSP_RATES = {
  'Paddy': 23.00,
  'Wheat': 22.75,
  'Mustard': 59.50,
  'Jute': 53.35,
  'Maize': 22.25,
  'Potato': 10.25,
  'Onion': 18.25
}

function StatCard({ label, value, color = 'slate' }) {
  const colors = {
    slate: 'text-[#16211B] dark:text-white',
    green: 'text-[#13462E] dark:text-emerald-300',
    orange: 'text-[#9A5B13] dark:text-amber-300',
    red: 'text-[#16211B] dark:text-red-300'
  }
  return (
    <div className="bg-[#EAF0EA] dark:bg-[#15241D] rounded px-5 py-4 border border-[#D4DFD4]">
      <div className={`text-2xl sm:text-[1.75rem] font-semibold tabular-nums leading-tight ${colors[color]}`}>
        {value}
      </div>
      <div className="text-xs text-[#526058] dark:text-slate-400 mt-1">{label}</div>
    </div>
  )
}

function OperatorProfileMenu({ user, logout, centreName, onOpenStandards }) {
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
        aria-label="Operator Profile"
        className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 transition-colors cursor-pointer shrink-0"
      >
        <div className="w-7 h-7 sm:hidden bg-white/15 rounded flex items-center justify-center shrink-0">
          <User className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="hidden sm:flex flex-col text-right leading-tight min-w-0">
          <span className="text-xs font-semibold text-white max-w-[160px] lg:max-w-[210px] truncate flex items-center gap-1">
            <span>{user.full_name}</span>
            <ChevronDown className={`w-3 h-3 text-emerald-200/80 transition-transform duration-150 shrink-0 ${open ? 'rotate-180' : ''}`} />
          </span>
          <span className="text-[10px] text-emerald-200/75 font-normal truncate">
            Procurement Officer
          </span>
        </div>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#101B16] rounded shadow-xl border border-[#DFE3DC] z-50 overflow-hidden animate-fade-in origin-top-right">
          <div className="bg-[#FAF9F5] dark:bg-[#0D1712] p-4 border-b border-[#E2E5DE]">
            <p className="font-semibold text-[#16211B] dark:text-white text-sm">{user.full_name}</p>
            <p className="text-[#647169] text-xs mt-0.5 font-mono">Procurement Officer · {user.mobile}</p>
          </div>
          <div className="p-3 border-b border-[#E2E5DE]">
            <div className="flex items-center gap-2 px-1.5 py-0.5 text-xs text-[#526058]">
              <Building2 className="w-3.5 h-3.5 shrink-0 text-[#13462E]" />
              <span className="truncate">{centreName || 'Assigned Centre'}</span>
            </div>
          </div>
          <div className="p-1.5 space-y-0.5">
            <button
              id="btn-quality-standards-menu-op"
              onClick={() => { onOpenStandards?.(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#16211B] dark:text-slate-200 hover:bg-[#EAF0EA] dark:hover:bg-white/5 rounded transition-colors font-medium cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-[#13462E] shrink-0" />
              <span>Agmark Standards</span>
            </button>
            <button
              id="btn-logout"
              onClick={() => { logout(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded transition-colors font-medium cursor-pointer border-t border-[#E2E5DE] mt-1 pt-2"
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

function CounterCard({ counter, onComplete, onStart }) {
  const hasEntry = !!counter.current_token
  return (
    <div className={`rounded border px-4 py-3.5 transition-colors ${
      hasEntry
        ? 'bg-[#F8F0DC]/60 dark:bg-amber-950/20 border-[#E6D5AD]'
        : 'bg-white dark:bg-[#101B16] border-[#DFE3DC]'
    }`}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-semibold text-sm text-[#16211B] dark:text-white">{counter.label}</span>
        <span className={`text-xs font-semibold ${
          hasEntry ? 'text-[#9A5B13] dark:text-amber-300' : 'text-[#13462E] dark:text-emerald-400'
        }`}>
          {hasEntry ? 'Busy' : 'Free'}
        </span>
      </div>

      {hasEntry ? (
        <div className="pt-1 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="token-display text-xl font-bold text-[#16211B] dark:text-white">{counter.current_token}</span>
            <span className="text-xs font-medium text-[#35413A] dark:text-slate-300 truncate">{counter.current_farmer_name}</span>
          </div>
          {counter.current_crop && (
            <p className="text-xs text-[#647169]">
              {counter.current_crop} · {counter.current_expected_qty != null ? (Math.round(Number(counter.current_expected_qty) * 10) / 10) : ''} kg expected
            </p>
          )}
          {counter.current_assay && (
            <div className="text-[11px] font-medium bg-white dark:bg-[#15241D] px-2.5 py-1 rounded border border-[#DFE3DC] flex items-center justify-between">
              <span className="text-[#13462E] font-semibold">{counter.current_assay.grade}</span>
              <span className="text-[#526058]">{counter.current_assay.moisture_percentage}% moisture</span>
            </div>
          )}
          <div className="flex gap-2 pt-1">
            {counter.current_entry_status === 'CALLED' && (
              <button
                id={`btn-start-${counter.id}`}
                onClick={() => onStart(counter.current_queue_entry_id)}
                className="flex-1 text-xs bg-white hover:bg-[#F2F3EE] text-[#16211B] border border-[#D4DAD2] py-1.5 px-3 rounded font-medium transition-colors cursor-pointer"
              >
                Start
              </button>
            )}
            <button
              id={`btn-complete-${counter.id}`}
              onClick={() => onComplete(
                counter.current_queue_entry_id,
                counter.current_token,
                counter.current_crop,
                counter.current_expected_qty,
                counter.current_farmer_name,
                counter.current_assay
              )}
              className="flex-1 text-xs bg-[#13462E] hover:bg-[#0E3522] text-white py-1.5 px-3 rounded font-medium transition-colors cursor-pointer"
            >
              Intake &amp; Complete
            </button>
          </div>
        </div>
      ) : (
        <p className="text-[#647169] text-xs">No farmer assigned</p>
      )}
    </div>
  )
}

function CompleteModal({ queueId, token, crop, expectedQty, farmerName, initialAssay, onClose, onSuccess }) {
  const mspRate = crop && MSP_RATES[crop] ? MSP_RATES[crop] : (MSP_RATES['Paddy'] || 23.00)
  const formattedQty = expectedQty != null ? String(Math.round(Number(expectedQty) * 10) / 10) : ''
  const [acceptedQty, setAcceptedQty] = useState(formattedQty)
  const [moisture, setMoisture] = useState(initialAssay?.moisture_percentage ?? 13.5)
  const [chaff, setChaff] = useState(initialAssay?.chaff_percentage ?? 0.5)
  const [damaged, setDamaged] = useState(initialAssay?.damaged_grains_percentage ?? 0.0)
  const [notes, setNotes] = useState(initialAssay?.notes || '')
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [isManualOverride, setIsManualOverride] = useState(false)

  const numMoisture = parseFloat(moisture) || 0
  const numChaff = parseFloat(chaff) || 0
  const numDamaged = parseFloat(damaged) || 0

  let tierMoisture = 1
  if (numMoisture <= 14.0) tierMoisture = 1
  else if (numMoisture <= 17.0) tierMoisture = 2
  else if (numMoisture < 20.0) tierMoisture = 3
  else tierMoisture = 4

  let tierChaff = 1
  if (numChaff <= 1.0) tierChaff = 1
  else if (numChaff <= 1.5) tierChaff = 2
  else if (numChaff <= 3.0) tierChaff = 3
  else tierChaff = 4

  let tierDamaged = 1
  if (numDamaged <= 1.0) tierDamaged = 1
  else if (numDamaged <= 3.0) tierDamaged = 2
  else if (numDamaged <= 5.0) tierDamaged = 3
  else tierDamaged = 4

  const avgTier = (tierMoisture + tierChaff + tierDamaged) / 3.0

  const isSpoiled = numMoisture >= 20.0 || numChaff > 3.0 || numDamaged > 5.0 || avgTier > 3.4
  const isMarginal = !isSpoiled && (numMoisture > 17.0 || avgTier > 2.4)
  const isGradeB = !isSpoiled && !isMarginal && avgTier > 1.0
  const isGradeA = !isSpoiled && !isMarginal && !isGradeB

  let gradeLabel = 'Grade A · FAQ Standard (Grade I Premium)'
  let gradeBadgeColor = 'bg-[#EAF0EA] text-[#13462E] border-[#D4DFD4]'
  let suggestedRate = mspRate
  let gradeDesc = 'Excellent produce quality! Meets Govt Fair Average Quality (FAQ) Grade I norms for full statutory MSP.'

  if (isSpoiled) {
    if (numMoisture >= 20.0) {
      gradeLabel = `Rejected · Silo Spoilage Hazard (${numMoisture.toFixed(1)}% Moisture)`
      gradeDesc = 'Severe Spoilage Risk: Moisture (≥20.0%) exceeds safe silo storage limits. Direct intake blocked to prevent fungal aflatoxin rot.'
    } else if (numChaff > 3.0) {
      gradeLabel = `Rejected · Sample Grade (${numChaff.toFixed(1)}% Foreign Chaff)`
      gradeDesc = 'Sample Grade: Foreign matter / chaff exceeds permissible statutory threshold (3.0%). Produce rejected for direct procurement.'
    } else if (numDamaged > 5.0) {
      gradeLabel = `Rejected · Sample Grade (${numDamaged.toFixed(1)}% Damaged Kernels)`
      gradeDesc = 'Sample Grade: Damaged/discolored grains exceed permissible statutory threshold (5.0%). Produce rejected for direct procurement.'
    } else {
      gradeLabel = `Rejected · Sample Grade (Average Tier ${avgTier.toFixed(2)})`
      gradeDesc = 'Sample Grade Rejection: Composite 3-parameter quality score exceeds permissible commercial thresholds.'
    }
    gradeBadgeColor = 'bg-red-50 text-red-800 border-red-200'
    suggestedRate = 0
  } else if (isMarginal) {
    gradeLabel = numMoisture > 17.0
      ? `Grade C / High Moisture (${numMoisture.toFixed(1)}%) · Sun-Drying Needed`
      : `Grade C / Utility (Grade III & IV) · 10% Value Cut`
    gradeBadgeColor = 'bg-[#F8F0DC] text-[#7C480E] border-[#E6D5AD]'
    suggestedRate = Math.round(mspRate * 0.90 * 100) / 100
    gradeDesc = numMoisture > 17.0
      ? 'Moisture is marginal (17.1-19.9%). Mandi courtyard sun-drying grace (2.5h) or 10% Grade C value cut recommended.'
      : 'Composite quality evaluated as Grade III & IV Utility. Blending or 10% value cut applies.'
  } else if (isGradeB) {
    gradeLabel = 'Grade B · Permissible Standard (Grade II)'
    gradeBadgeColor = 'bg-blue-50 text-blue-800 border-blue-200'
    suggestedRate = Math.round(mspRate * 0.98 * 100) / 100
    gradeDesc = 'Composite Agmark score within permissible Grade II limits. Approved with statutory 2% value cut.'
  }

  const [rate, setRate] = useState(String(suggestedRate))

  useEffect(() => {
    if (!isManualOverride) {
      setRate(String(suggestedRate))
    }
  }, [suggestedRate, isManualOverride])

  const total = acceptedQty && rate && !isSpoiled ? (parseFloat(acceptedQty) * parseFloat(rate)).toFixed(2) : null

  const handleSubmit = async () => {
    if (isSpoiled) {
      return toast.error('Intake Prohibited: Produce fails Agmark quality thresholds. Please reject lot or grant sun-drying grace.')
    }
    if (!acceptedQty || !rate) return toast.error('Enter accepted quantity and rate')
    setLoading(true)
    try {
      await api.completeProcurement(queueId, {
        accepted_quantity_kg: parseFloat(acceptedQty),
        rate_per_kg: parseFloat(rate),
        moisture_percentage: numMoisture,
        chaff_percentage: parseFloat(chaff) || 0,
        damaged_grains_percentage: parseFloat(damaged) || 0,
        notes: notes || undefined
      })
      toast.success(`Token ${token} verified (${gradeLabel.split('·')[0].trim()}) & completed! Payment initiated.`, { duration: 3500 })
      onSuccess()
    } catch (e) {
      toast.error(e.message || 'Failed to complete procurement')
    } finally {
      setLoading(false)
    }
  }

  const handleQualityAction = async (actionType) => {
    setActionLoading(true)
    try {
      await api.recordQualityAction(queueId, {
        action: actionType,
        moisture_percentage: numMoisture,
        chaff_percentage: parseFloat(chaff) || 0,
        damaged_grains_percentage: parseFloat(damaged) || 0,
        notes: notes || undefined
      })
      if (actionType === 'REJECT') {
        const rejDetail = numMoisture >= 20.0 ? `${numMoisture.toFixed(1)}% moisture` : numChaff > 3.0 ? `${numChaff.toFixed(1)}% chaff` : numDamaged > 5.0 ? `${numDamaged.toFixed(1)}% damaged` : 'defect limits exceeded'
        toast.error(`Token ${token} produce rejected (${rejDetail}). Farmer notified.`, { duration: 4000 })
      } else {
        toast.success(`Token ${token} granted 2.5h sun-drying grace. Farmer notified.`, { duration: 4000, icon: '☀️' })
      }
      onSuccess()
    } catch (e) {
      toast.error(e.message || 'Failed to record quality decision')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#101B16] rounded shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in border border-[#DFE3DC]">
        <div className="sticky top-0 bg-[#13462E] text-white px-5 py-4 border-b border-[#0E3522] flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <span className="token-display text-lg font-bold bg-white/15 px-2.5 py-0.5 rounded">{token}</span>
            <div>
              <h3 className="font-semibold text-sm text-white">{crop || 'Produce'} Intake &amp; Quality Assay</h3>
              <p className="text-xs text-emerald-200/80">{farmerName ? `Farmer: ${farmerName}` : 'Counter Inspection & Weighbridge'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded text-emerald-100 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-[#FAF9F5] dark:bg-white/5 rounded p-4 border border-[#E2E5DE] space-y-3">
            <div className="flex items-center justify-between border-b border-[#E2E5DE] pb-2">
              <span className="eyebrow flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5" /> 1. Digital Moisture &amp; Quality Assay
              </span>
              <span className="text-[11px] text-[#526058] font-medium">Agmark / Mandi Norms</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="moisture-val" className="text-xs font-medium text-[#16211B] dark:text-slate-200">
                  Moisture Content Percentage
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="moisture-val"
                    type="number"
                    step="0.1"
                    min="5"
                    max="30"
                    value={moisture}
                    onChange={e => setMoisture(parseFloat(e.target.value) || 0)}
                    className="w-16 text-center text-sm font-semibold text-[#13462E] bg-white dark:bg-[#101B16] border border-[#D4DAD2] rounded py-0.5"
                  />
                  <span className="text-xs font-medium text-[#647169]">%</span>
                </div>
              </div>
              <input
                id="moisture-slider"
                type="range"
                min="8.0"
                max="25.0"
                step="0.1"
                value={moisture}
                onChange={e => setMoisture(parseFloat(e.target.value))}
                className="w-full accent-[#13462E] cursor-pointer h-1.5 bg-[#DFE3DC] rounded"
              />
              <div className="flex justify-between text-[10px] text-[#647169] mt-1 font-mono">
                <span>8% Dry</span>
                <span className="text-[#13462E] font-semibold">14% Max FAQ</span>
                <span className="text-[#9A5B13] font-semibold">17% Max Grade B</span>
                <span className="text-red-600 font-semibold">20%+ Spoilage</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs text-[#526058] font-medium mb-1">Foreign Chaff / Insoluble (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={chaff}
                  onChange={e => setChaff(parseFloat(e.target.value) || 0)}
                  className="input-field py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[#526058] font-medium mb-1">Damaged / Discolored (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={damaged}
                  onChange={e => setDamaged(parseFloat(e.target.value) || 0)}
                  className="input-field py-1.5 text-xs"
                />
              </div>
            </div>

            <div className={`rounded p-3 border text-xs flex items-start gap-2.5 ${gradeBadgeColor}`}>
              <div className="mt-0.5 shrink-0">
                {isSpoiled ? <AlertCircle className="w-4 h-4 text-red-700" /> : isMarginal ? <Sun className="w-4 h-4 text-[#9A5B13]" /> : <ShieldCheck className="w-4 h-4 text-[#13462E]" />}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-xs sm:text-sm">{gradeLabel}</p>
                <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">{gradeDesc}</p>
              </div>
            </div>

            {(isMarginal || isSpoiled) && (
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleQualityAction('SUN_DRYING_DEFERRAL')}
                  disabled={actionLoading}
                  className="flex-1 text-xs bg-[#9A5B13] hover:bg-[#7C480E] text-white font-medium py-2 px-3 rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Grant 2.5h Yard Drying</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQualityAction('REJECT')}
                  disabled={actionLoading}
                  className="flex-1 text-xs bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-3 rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reject Produce Lot</span>
                </button>
              </div>
            )}
          </div>

          <div className="bg-[#FAF9F5] dark:bg-white/5 rounded p-4 border border-[#E2E5DE] space-y-3">
            <div className="flex items-center justify-between border-b border-[#E2E5DE] pb-2">
              <span className="eyebrow flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5" /> 2. Weighbridge &amp; Payout Disbursal
              </span>
              <span className="text-[11px] text-[#13462E] font-semibold">
                Govt MSP: ₹{mspRate.toFixed(2)}/kg
              </span>
            </div>

            <div className="bg-white dark:bg-[#101B16] rounded p-3 border border-[#DFE3DC] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#16211B] dark:text-white">Automatic Gradewise Pricing</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${gradeBadgeColor}`}>
                  {isGradeB ? 'Grade B: -2% Cut' : isMarginal ? 'Grade C: -10% Cut' : isGradeA ? 'Grade A: 100% MSP' : 'Blocked'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px] pt-1.5 border-t border-[#E2E5DE]">
                <div>
                  <span className="text-[#647169] block">Base MSP</span>
                  <span className="font-semibold tabular-nums">₹{mspRate.toFixed(2)}/kg</span>
                </div>
                <div>
                  <span className="text-[#647169] block">Adjustment</span>
                  <span className="font-semibold tabular-nums">
                    {isGradeB ? `-2% (-₹${(mspRate - suggestedRate).toFixed(2)})` : isMarginal ? `-10% (-₹${(mspRate - suggestedRate).toFixed(2)})` : isSpoiled ? '₹0.00' : '0%'}
                  </span>
                </div>
                <div>
                  <span className="text-[#647169] block">Mandated Rate</span>
                  <span className="font-semibold text-[#13462E] tabular-nums">₹{suggestedRate.toFixed(2)}/kg</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1">Accepted Weight (kg) *</label>
                <input
                  id="accepted-qty"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 242.5"
                  value={acceptedQty}
                  onChange={e => setAcceptedQty(e.target.value)}
                  className="input-field font-medium"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-[#16211B] dark:text-slate-200">
                    Rate (₹/kg) {isManualOverride ? '(Manual)' : '(Auto)'} *
                  </label>
                  {isManualOverride && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsManualOverride(false)
                        setRate(String(suggestedRate))
                      }}
                      className="text-[10px] text-[#13462E] hover:underline font-semibold cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <input
                  id="rate-per-kg"
                  type="number"
                  step="0.01"
                  placeholder="e.g. 23.00"
                  value={rate}
                  onChange={e => {
                    setRate(e.target.value)
                    setIsManualOverride(true)
                  }}
                  className="input-field font-medium"
                />
              </div>
            </div>

            {total && !isSpoiled && (
              <div className="bg-[#EAF0EA] border border-[#D4DFD4] rounded p-3 flex items-center justify-between">
                <div>
                  <p className="eyebrow">Total Direct Benefit Transfer (DBT)</p>
                  <p className="text-xl font-bold text-[#13462E] tabular-nums mt-0.5">
                    ₹{parseFloat(total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="text-right text-[11px] text-[#35413A]">
                  <p className="tabular-nums">{acceptedQty} kg @ ₹{parseFloat(rate).toFixed(2)}</p>
                  <p className="font-semibold text-[#13462E]">Direct to Bank A/C</p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1">Assayer / Inspection Remarks</label>
              <input
                id="proc-notes"
                type="text"
                placeholder="e.g. FAQ standard passed, clean sample"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="input-field text-xs"
              />
            </div>
          </div>

          {isSpoiled ? (
            <div className="bg-red-50 border border-red-200 rounded p-3 text-center text-xs text-red-800 font-semibold">
              Procurement blocked: Moisture ({numMoisture.toFixed(1)}%) exceeds the 20% safe storage limit. Please reject the lot or send for sun-drying.
            </div>
          ) : (
            <button
              id="btn-confirm-complete"
              onClick={handleSubmit}
              disabled={loading || actionLoading || !acceptedQty || !rate}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Approve Produce & Disburse Payment'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function CancelConfirmModal({ entry, onClose, onConfirm, loading }) {
  if (!entry) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#101B16] rounded shadow-2xl w-full max-w-sm overflow-hidden border border-[#DFE3DC] p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 bg-red-50 text-red-700 rounded flex items-center justify-center shrink-0 border border-red-200">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#16211B] dark:text-white">Cancel Queue Booking?</h3>
            <p className="text-xs text-[#526058] mt-1">
              This will remove the farmer from the active queue and cancel their token.
            </p>
          </div>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-white/5 rounded p-3.5 border border-[#E2E5DE] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#647169]">Token Number</span>
            <span className="token-display font-bold text-[#16211B] dark:text-white">{entry.token}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#647169]">Farmer Name</span>
            <span className="font-medium text-[#16211B] dark:text-slate-200">{entry.farmer_name}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#647169]">Crop &amp; Quantity</span>
            <span>{entry.crop} · {entry.expected_quantity_kg != null ? (Math.round(Number(entry.expected_quantity_kg) * 10) / 10) : ''} kg</span>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary flex-1 py-2 text-xs"
          >
            Keep in Queue
          </button>
          <button
            type="button"
            id="btn-confirm-cancel-entry"
            onClick={() => onConfirm(entry.id)}
            disabled={loading}
            className="flex-1 py-2 px-3 rounded bg-red-600 hover:bg-red-700 text-white font-medium text-xs flex items-center justify-center disabled:opacity-50 cursor-pointer"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Yes, Cancel Booking'}
          </button>
        </div>
      </div>
    </div>
  )
}

const STATUTORY_BUMP_PRESETS = [
  "Perishable produce at spoilage risk (high ambient moisture / rain threat)",
  "Elderly, disabled, or women farmer special queue accommodation",
  "Tractor / logistics vehicle overheating or breakdown outside gate",
  "Sun-Drying yard re-inspection following completed grace period",
  "Statutory administrative order / priority lot inspection",
  "Other statutory ground (specify custom justification below)"
]

function BumpPriorityModal({ entry, onClose, onSuccess }) {
  const [selectedPreset, setSelectedPreset] = useState(STATUTORY_BUMP_PRESETS[0])
  const [customReason, setCustomReason] = useState('')
  const [loading, setLoading] = useState(false)

  const isRemarksValid = customReason.trim().length >= 5
  const effectiveReason = selectedPreset.startsWith('Other')
    ? customReason.trim()
    : `${selectedPreset} — ${customReason.trim()}`

  const handleConfirm = async () => {
    if (!isRemarksValid) {
      return toast.error('Additional Assayer Remarks are required (minimum 5 characters).')
    }
    setLoading(true)
    try {
      await api.requestSOSPriority(entry.id, {
        reason: effectiveReason,
        preset: selectedPreset,
        remarks: customReason.trim(),
        priority_level: 1,
        call_now: true
      })
      toast.success(`SOS Priority Authorization requested for Token ${entry.token}. Sent to District Admin in real-time.`, { duration: 5000 })
      onSuccess()
    } catch (err) {
      toast.error(err.message || 'Failed to request SOS priority authorization')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#101B16] rounded shadow-2xl max-w-lg w-full p-6 border border-[#DFE3DC] animate-fade-in space-y-4">
        <div className="flex items-start justify-between border-b border-[#E2E5DE] pb-3">
          <div>
            <p className="eyebrow text-[#9A5B13]">SOS PRIORITY QUEUEING</p>
            <h3 className="font-serif text-xl font-normal text-[#16211B] dark:text-white mt-0.5">Gate Assayer Priority Pleading</h3>
          </div>
          <button onClick={onClose} className="text-[#647169] hover:text-[#16211B] p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#FAF9F5] dark:bg-white/5 rounded p-3.5 border border-[#E2E5DE] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="token-display text-lg font-bold text-[#9A5B13] bg-[#F8F0DC] px-2.5 py-1 rounded border border-[#E6D5AD]">
              {entry.token}
            </span>
            <div>
              <div className="font-semibold text-[#16211B] dark:text-white text-sm">{entry.farmer_name}</div>
              <div className="text-xs text-[#647169]">{entry.crop} · {entry.expected_quantity_kg != null ? (Math.round(Number(entry.expected_quantity_kg) * 10) / 10) : ''} kg</div>
            </div>
          </div>
          <span className="text-xs text-[#526058]">Waiting in queue</span>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
            Statutory Reason Preset <span className="text-red-600">*</span>
          </label>
          <select
            value={selectedPreset}
            onChange={(e) => setSelectedPreset(e.target.value)}
            className="input-field cursor-pointer"
          >
            {STATUTORY_BUMP_PRESETS.map((preset, idx) => (
              <option key={idx} value={preset}>{preset}</option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-[#16211B] dark:text-slate-200">
              Additional Assayer Remarks <span className="text-red-600">*</span>
            </label>
            <span className="text-[11px] text-[#647169]">
              {customReason.trim().length}/5 chars min
            </span>
          </div>
          <textarea
            rows={2}
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Enter mandatory inspection notes, vehicle number, or reason details..."
            className="input-field"
          />
        </div>

        <div className="bg-[#F8F0DC] border border-[#E6D5AD] rounded p-3 flex items-start gap-2.5 text-xs text-[#5F360A]">
          <ShieldAlert className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Statutory Pleading Layer:</strong> Submitting dispatches a real-time SOS priority request to the District Administrator for review.
          </p>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary flex-1 py-2.5 text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            id="btn-confirm-bump"
            onClick={handleConfirm}
            disabled={loading || !isRemarksValid}
            className="flex-1 py-2.5 px-4 rounded bg-[#9A5B13] hover:bg-[#7C480E] text-white font-medium text-xs transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Request Authorization'}
          </button>
        </div>
      </div>
    </div>
  )
}

function BumpAuditViewModal({ entry, onClose }) {
  if (!entry) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white dark:bg-[#101B16] rounded shadow-2xl max-w-md w-full p-6 border border-[#DFE3DC] animate-fade-in space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E5DE] pb-3">
          <div>
            <p className="eyebrow text-[#9A5B13]">OFFICIAL MANDI RECORD</p>
            <h3 className="font-serif text-lg font-normal text-[#16211B] dark:text-white mt-0.5">Statutory SOS Priority Audit</h3>
          </div>
          <button onClick={onClose} className="text-[#647169] hover:text-[#16211B] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-[#E2E5DE]">
            <span className="text-[#647169]">Token Number</span>
            <span className="font-bold font-mono">{entry.token}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#E2E5DE]">
            <span className="text-[#647169]">Farmer Name</span>
            <span className="font-medium">{entry.farmer_name}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-[#E2E5DE]">
            <span className="text-[#647169]">Requested By (Assayer)</span>
            <span className="font-medium">{entry.sos_requested_by_name || entry.bumped_by_name || 'Gate Assayer'}</span>
          </div>
          {entry.sos_approved_by_name && (
            <div className="flex justify-between py-1.5 border-b border-[#E2E5DE]">
              <span className="text-[#647169]">Approved By (Admin)</span>
              <span className="font-medium">{entry.sos_approved_by_name}</span>
            </div>
          )}
          <div className="flex justify-between py-1.5 border-b border-[#E2E5DE]">
            <span className="text-[#647169]">Timestamp</span>
            <span className="font-medium">
              {entry.bumped_at ? new Date(entry.bumped_at).toLocaleString('en-IN') : (entry.sos_requested_at ? new Date(entry.sos_requested_at).toLocaleString('en-IN') : 'N/A')}
            </span>
          </div>
          <div className="pt-1">
            <span className="text-[#647169] block mb-1">Immutable Statutory Reason:</span>
            <div className="p-3 bg-[#FAF9F5] dark:bg-white/5 rounded border border-[#E2E5DE] text-xs leading-relaxed">
              {entry.bump_reason || entry.sos_reason || 'Priority lot intake authorized per assayer inspection.'}
            </div>
          </div>
        </div>

        <div className="bg-[#EAF0EA] border border-[#D4DFD4] rounded p-2.5 flex items-center gap-2 text-xs text-[#13462E]">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>Audit status: Legally sealed and tamper-proof.</span>
        </div>

        <button type="button" onClick={onClose} className="btn-secondary w-full py-2 text-xs">
          Close
        </button>
      </div>
    </div>
  )
}

function PaymentPanel({ centreId, onPay, payingId }) {
  const [items, setItems] = useState([])

  const load = useCallback(async () => {
    try {
      const data = await api.getPendingPayments(centreId)
      setItems(data || [])
    } catch {}
  }, [centreId])

  useEffect(() => {
    load()
  }, [load, payingId])

  useCentreQueue(centreId, load)

  if (!items.length) return null

  return (
    <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] overflow-hidden animate-fade-in">
      <div className="px-5 py-4 border-b border-[#E2E5DE] flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-[#16211B] dark:text-white text-sm sm:text-base flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-[#13462E]" />
            <span>Direct Benefit Transfer (DBT) Payout Settlement</span>
          </h2>
          <p className="text-xs text-[#647169] mt-0.5">
            Authorise instant government payment credit to farmer bank accounts via PFMS / e-Kuber gateway.
          </p>
        </div>
        <span className="text-xs bg-[#EAF0EA] text-[#13462E] font-semibold px-2.5 py-1 rounded border border-[#D4DFD4] shrink-0">
          {items.length} Pending
        </span>
      </div>

      <div className="divide-y divide-[#E2E5DE]">
        {items.map((item) => (
          <div key={item.payment_id} className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-3.5 hover:bg-[#FAF9F5] dark:hover:bg-white/[0.02] transition-colors gap-3">
            <div>
              <div className="flex items-center gap-2.5 mb-0.5 flex-wrap">
                <span className="token-display font-bold text-[#16211B] dark:text-white text-sm">{item.token}</span>
                <span className="font-medium text-sm text-[#16211B] dark:text-slate-200">{item.farmer_name}</span>
                <span className="text-xs text-[#647169]">
                  {item.crop} · {item.accepted_quantity_kg} kg @ ₹{item.rate_per_kg}/kg
                </span>
              </div>
              <p className="text-xs text-[#526058]">
                Direct payout due: <strong className="text-[#13462E] dark:text-emerald-300 tabular-nums">₹{item.amount?.toLocaleString('en-IN')}</strong>
              </p>
            </div>
            <button
              id={`btn-pay-${item.payment_id}`}
              onClick={() => onPay(item.payment_id, item.token, item.amount)}
              disabled={payingId === item.payment_id}
              className="btn-primary py-2 px-4 text-xs flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {payingId === item.payment_id ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Confirm Govt Payment Disbursal'
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function OperatorApp() {
  const { user, logout } = useAuth()
  const { addNotification } = useNotifications()
  const centreId = user?.assigned_centre_id || 1
  const [queue, setQueue] = useState(null)
  const [centreDetail, setCentreDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [callingNext, setCallingNext] = useState(false)
  const [callingId, setCallingId] = useState(null)
  const [completeModal, setCompleteModal] = useState(null)
  const [cancelModal, setCancelModal] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [payingId, setPayingId] = useState(null)
  const [bumpModal, setBumpModal] = useState(null)
  const [auditModal, setAuditModal] = useState(null)
  const [showQualityStandardsModal, setShowQualityStandardsModal] = useState(false)

  const loadQueue = useCallback(async () => {
    try {
      const [q, c] = await Promise.all([
        api.getCentreQueue(centreId),
        api.getCentre(centreId)
      ])
      setQueue(q)
      setCentreDetail(c)
    } catch {
      toast.error('Could not load queue')
    } finally {
      setLoading(false)
    }
  }, [centreId])

  const debounceTimerRef = useRef(null)
  const debouncedLoadQueue = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      loadQueue()
    }, 250)
  }, [loadQueue])

  const { reconnecting } = useCentreQueue(centreId, debouncedLoadQueue)

  useEffect(() => { loadQueue() }, [loadQueue])

  const handleCallNext = async () => {
    setCallingNext(true)
    try {
      const res = await api.callNext(centreId)
      if (res.token) {
        toast.success(`Called ${res.token} → ${res.counter}`)
        addNotification({
          title: `Called Token ${res.token}`,
          message: `Farmer called to ${res.counter || 'Counter'}. Digital moisture testing & weighbridge inspection active.`,
          type: 'queue',
          eventKey: `call-${res.token}-${Date.now()}`
        })
        await loadQueue()
      } else {
        toast('No farmers waiting in queue', { icon: 'ℹ️' })
      }
    } catch (e) {
      toast.error(e.message || 'Failed to call next')
    } finally {
      setCallingNext(false)
    }
  }

  const handleCallSpecific = async (entry) => {
    setCallingId(entry.id)
    try {
      const res = await api.callSpecific(entry.id)
      toast.success(`Called ${res.token} → ${res.counter || 'counter'}`)
      addNotification({
        title: `Called Token ${res.token}`,
        message: `Farmer ${entry.farmer_name} called to ${res.counter || 'Counter'} for produce inspection.`,
        type: 'queue',
        eventKey: `call-spec-${entry.id}-${Date.now()}`
      })
      await loadQueue()
    } catch (e) {
      toast.error(e.message || 'Could not call farmer')
    } finally {
      setCallingId(null)
    }
  }

  const handleConfirmCancel = async (queueId) => {
    setCancelling(true)
    try {
      await api.cancelBooking(queueId)
      toast.success('Booking cancelled successfully')
      addNotification({
        title: 'Queue Booking Cancelled',
        message: `Queue entry #${queueId} was removed from the active queue.`,
        type: 'alert',
        eventKey: `cancel-${queueId}-${Date.now()}`
      })
      setCancelModal(null)
      await loadQueue()
    } catch (e) {
      if (e.message && (e.message.includes('not found') || e.message.includes('404') || e.message.includes('Not found') || e.message.includes('already cancelled'))) {
        setQueue(prev => prev ? { ...prev, entries: prev.entries.filter(en => en.id !== queueId) } : prev)
        setCancelModal(null)
        toast('Queue booking already removed from active list.', { icon: 'ℹ️' })
        await loadQueue()
      } else {
        toast.error(e.message || 'Failed to cancel booking')
      }
    } finally {
      setCancelling(false)
    }
  }

  const handleStart = async (queueId) => {
    try {
      await api.startProcessing(queueId)
      toast.success('Processing started')
      addNotification({
        title: 'Intake Processing Started',
        message: `Sample assay and weight capture initiated for Queue Entry #${queueId}.`,
        type: 'info',
        eventKey: `start-${queueId}-${Date.now()}`
      })
      await loadQueue()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const handleCompleteSuccess = async () => {
    setCompleteModal(null)
    addNotification({
      title: 'Procurement Intake Certified',
      message: `Produce quality certified and procurement recorded. DBT payment queued for disbursal.`,
      type: 'success',
      eventKey: `completed-op-${Date.now()}`
    })
    await loadQueue()
  }

  const handleMarkPaid = async (paymentId, token, amount) => {
    setPayingId(paymentId)
    try {
      await api.markPaid(paymentId)
      toast.success(`Govt Payment of ₹${amount?.toLocaleString('en-IN')} for ${token} completed & disbursed!`, { duration: 3800 })
      addNotification({
        title: 'DBT Payment Disbursed',
        message: `₹${amount?.toLocaleString('en-IN')} disbursed to farmer for Token ${token}.`,
        type: 'payment',
        eventKey: `paid-${paymentId}-${Date.now()}`
      })
      await loadQueue()
    } catch (e) {
      toast.error(e.message || 'Failed to disburse payment')
    } finally {
      setPayingId(null)
    }
  }

  const waiting = queue?.entries.filter(e => e.status === 'WAITING') || []
  const processing = queue?.entries.filter(e => ['CALLED', 'PROCESSING'].includes(e.status)) || []

  const activeCounters = centreDetail?.counters?.filter(c => c.is_active) || []
  const occupiedCount = activeCounters.filter(c => processing.some(e => e.counter_id === c.id)).length
  const allCountersOccupied = activeCounters.length > 0 && occupiedCount >= activeCounters.length

  const centreShortName = (queue?.centre_name || 'Centre').split(' ')[0]

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen bg-[#FAF9F5] dark:bg-[#09110D]">
      <div className="w-8 h-8 border-2 border-[#13462E] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#09110D] text-[#16211B] dark:text-[#F1F5F2] w-full max-w-full overflow-x-hidden flex flex-col font-sans transition-colors duration-200">
      {/* Deep Forest Header */}
      <header className="bg-[#13462E] text-white px-4 sm:px-6 lg:px-10 py-3 sticky top-0 z-30 border-b border-[#0E3522]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 w-full min-w-0">
          <div className="min-w-0">
            <h1 className="font-bold text-[17px] sm:text-[18px] text-white tracking-tight truncate leading-tight">
              KrishiConnect · {centreShortName}
            </h1>
            <p className="hidden sm:block text-emerald-200/75 text-[11px] font-normal truncate leading-tight">
              Real-time Counter Manager &amp; Gate Assayer Portal
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              id="btn-quality-standards-header"
              onClick={() => setShowQualityStandardsModal(true)}
              className="hidden sm:inline-flex text-xs font-medium text-emerald-100 hover:text-white transition-colors cursor-pointer"
              title="Centre Agmark Quality Standards & Mandi Rules"
            >
              Agmark Standards
            </button>

            <div className="flex items-center gap-1.5 text-xs text-emerald-100 shrink-0">
              <span className={`w-2 h-2 rounded-full ${reconnecting ? 'bg-amber-400' : 'bg-[#86EFAC]'}`} />
              <span className="hidden sm:inline">{reconnecting ? 'Reconnecting' : 'Live'}</span>
            </div>

            <ThemeToggle dark={true} />
            <NotificationCenter dark={true} labelPrefix="Alerts" />
            <OperatorProfileMenu
              user={user}
              logout={logout}
              centreName={queue?.centre_name}
              onOpenStandards={() => setShowQualityStandardsModal(true)}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-9 space-y-7 flex-1 w-full">
        {/* Page Header */}
        <div>
          <p className="eyebrow">OFFICER DESK</p>
          <h2 className="font-serif text-3xl sm:text-[2.35rem] leading-[1.1] font-normal text-[#16211B] dark:text-white mt-0.5">
            {queue?.centre_name || 'Procurement Centre'}
          </h2>
        </div>

        {/* 4 Sage KPI Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <StatCard label="Waiting" value={queue?.waiting_count || 0} color="slate" />
          <StatCard label="Processing" value={queue?.processing_count || 0} color="orange" />
          <StatCard label="Completed" value={queue?.completed_count || 0} color="green" />
          <StatCard label="Cancelled" value={queue?.cancelled_count || 0} color="red" />
        </div>

        {/* Active Procurement Counters */}
        {activeCounters.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-[#16211B] dark:text-white text-sm sm:text-base">
                Active Procurement Counters
              </h3>
              <span className="text-xs text-[#647169]">
                {occupiedCount} of {activeCounters.length} counters occupied
              </span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {activeCounters.map(counter => {
                const activeEntry = processing.find(e => e.counter_id === counter.id)
                return (
                  <CounterCard
                    key={counter.id}
                    counter={{
                      ...counter,
                      current_token: activeEntry?.token || counter.current_token,
                      current_farmer_name: activeEntry?.farmer_name || counter.current_farmer_name,
                      current_queue_entry_id: activeEntry?.id || counter.current_queue_entry_id,
                      current_entry_status: activeEntry?.status,
                      current_crop: activeEntry?.crop,
                      current_expected_qty: activeEntry?.expected_quantity_kg
                    }}
                    onComplete={(id, token, crop, expectedQty) => setCompleteModal({ queueId: id, token, crop, expectedQty })}
                    onStart={handleStart}
                  />
                )
              })}
            </div>
          </div>
        )}

        {/* Next in Queue Table */}
        <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E5DE] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#16211B] dark:text-white text-sm sm:text-base">Next in Queue</h3>
              <p className="text-xs text-[#647169] mt-0.5">
                {waiting.length} farmers waiting
                {allCountersOccupied && <span className="text-[#9A5B13] font-medium ml-2">· All counters busy</span>}
              </p>
            </div>
            <button
              id="btn-call-next"
              onClick={handleCallNext}
              disabled={callingNext || waiting.length === 0 || allCountersOccupied}
              title={allCountersOccupied ? "Cannot call: All counters are occupied" : "Call the next waiting farmer"}
              className="btn-primary py-2 px-4 text-xs sm:text-sm flex items-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {callingNext ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{allCountersOccupied ? 'All Counters Busy' : 'Call Next Farmer'}</span>
                  {!allCountersOccupied && <ArrowRight className="w-3.5 h-3.5" />}
                </>
              )}
            </button>
          </div>

          {waiting.length === 0 ? (
            <div className="text-center py-10 text-[#647169]">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs sm:text-sm">No farmers waiting</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b border-[#E2E5DE] text-[11px] text-[#647169] font-medium">
                    <th className="py-2.5 pl-5 pr-2 w-10">#</th>
                    <th className="py-2.5 px-3">Token</th>
                    <th className="py-2.5 px-3">Farmer</th>
                    <th className="py-2.5 px-3">Crop</th>
                    <th className="py-2.5 px-3">Weight</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5DE]">
                  {waiting.slice(0, 8).map((entry, i) => (
                    <tr
                      key={entry.id}
                      className={
                        entry.is_bumped
                          ? 'bg-[#F8F0DC] dark:bg-amber-950/25'
                          : entry.sos_status === 'PENDING'
                          ? 'bg-[#FBF6EA] dark:bg-amber-950/15'
                          : 'hover:bg-[#FAF9F5] dark:hover:bg-white/[0.02]'
                      }
                    >
                      <td className="py-3 pl-5 pr-2 text-[#647169] tabular-nums">{i + 1}</td>
                      <td className="py-3 px-3 font-semibold text-[#16211B] dark:text-white token-display">{entry.token}</td>
                      <td className="py-3 px-3 font-medium text-[#16211B] dark:text-slate-200">{entry.farmer_name}</td>
                      <td className="py-3 px-3 text-[#526058]">{entry.crop}</td>
                      <td className="py-3 px-3 text-[#526058] tabular-nums">
                        {entry.expected_quantity_kg != null ? `${Math.round(Number(entry.expected_quantity_kg) * 10) / 10} kg` : '—'}
                      </td>
                      <td className="py-3 px-3">
                        {entry.is_bumped ? (
                          <button
                            type="button"
                            onClick={() => setAuditModal(entry)}
                            className="font-semibold text-[#9A5B13] hover:underline cursor-pointer"
                            title={`SOS Priority Approved: ${entry.bump_reason}. Click to view audit seal.`}
                          >
                            SOS priority
                          </button>
                        ) : entry.sos_status === 'PENDING' ? (
                          <span className="font-medium text-[#9A5B13]">SOS pending</span>
                        ) : entry.sos_status === 'REJECTED' ? (
                          <span className="text-red-700 text-xs">Declined</span>
                        ) : (
                          <span className="text-[#8E9991]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {entry.is_bumped ? (
                          <button
                            id={`btn-call-${entry.id}`}
                            onClick={() => handleCallSpecific(entry)}
                            disabled={callingId === entry.id || allCountersOccupied}
                            className="font-semibold text-[#13462E] dark:text-emerald-300 hover:underline disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                          >
                            {callingId === entry.id ? 'Calling...' : 'Call'}
                          </button>
                        ) : entry.sos_status === 'PENDING' ? (
                          <span className="text-[#8E9991] text-xs">Awaiting Admin</span>
                        ) : (
                          <button
                            type="button"
                            id={`btn-bump-call-${entry.id}`}
                            onClick={() => setBumpModal(entry)}
                            title="Request statutory SOS priority queueing"
                            className="font-semibold text-[#9A5B13] hover:underline cursor-pointer"
                          >
                            SOS
                          </button>
                        )}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right">
                        <button
                          id={`btn-cancel-${entry.id}`}
                          onClick={() => setCancelModal(entry)}
                          title="Cancel this booking"
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer inline-flex items-center justify-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {waiting.length > 8 && (
            <div className="px-5 py-3 border-t border-[#E2E5DE] text-xs text-[#647169]">
              +{waiting.length - 8} more farmers waiting
            </div>
          )}
        </div>

        {/* Pending DBT Payments */}
        <PaymentPanel centreId={centreId} onPay={handleMarkPaid} payingId={payingId} />
      </main>

      {completeModal && (
        <CompleteModal
          queueId={completeModal.queueId}
          token={completeModal.token}
          crop={completeModal.crop}
          expectedQty={completeModal.expectedQty}
          farmerName={completeModal.farmerName}
          initialAssay={completeModal.initialAssay}
          onClose={() => setCompleteModal(null)}
          onSuccess={handleCompleteSuccess}
        />
      )}

      {cancelModal && (
        <CancelConfirmModal
          entry={cancelModal}
          onClose={() => setCancelModal(null)}
          onConfirm={handleConfirmCancel}
          loading={cancelling}
        />
      )}

      {bumpModal && (
        <BumpPriorityModal
          entry={bumpModal}
          onClose={() => setBumpModal(null)}
          onSuccess={async () => {
            setBumpModal(null)
            await loadQueue()
          }}
        />
      )}

      {auditModal && (
        <BumpAuditViewModal
          entry={auditModal}
          onClose={() => setAuditModal(null)}
        />
      )}

      <QualityStandardsModal
        isOpen={showQualityStandardsModal}
        onClose={() => setShowQualityStandardsModal(false)}
        centreId={centreId}
        centreName={queue?.centre_name || centreDetail?.name}
        isEditable={true}
      />
    </div>
  )
}
