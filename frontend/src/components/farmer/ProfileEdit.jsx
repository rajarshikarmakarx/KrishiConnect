import { useState, useEffect } from 'react'
import { Save, Trash2, AlertCircle, X } from 'lucide-react'
import api from '../../api'
import { useAuth } from '../../AuthContext'
import { useTranslation } from '../../i18n'

const DEFAULT_DISTRICTS = [
  'Howrah',
  'Hooghly',
  'Purba Bardhaman',
  'Nadia',
  'North 24 Parganas',
  'South 24 Parganas'
]

const FALLBACK_VILLAGES = {
  'Howrah': ['Haripur', 'Bagnan', 'Uluberia', 'Amta', 'Shyampur', 'Domjur', 'Panchla', 'Jagatballavpur', 'Sankrail', 'Bally'],
  'Hooghly': ['Singur', 'Tarakeswar', 'Pandua', 'Polba', 'Arambagh', 'Chinsurah', 'Chandannagar', 'Serampore', 'Haripal', 'Balagarh'],
  'Purba Bardhaman': ['Memari', 'Kalna', 'Katwa', 'Galsi', 'Jamalpur', 'Raina', 'Bardhaman Sadar', 'Monteswar', 'Bhatar'],
  'Nadia': ['Krishnanagar', 'Ranaghat', 'Shantipur', 'Chakdaha', 'Nakashipara', 'Tehatta', 'Kalyani', 'Chapra', 'Karimpur'],
  'North 24 Parganas': ['Barasat', 'Basirhat', 'Habra', 'Bongaon', 'Deganga', 'Amdanga', 'Gaighata', 'Swarupnagar', 'Baduria'],
  'South 24 Parganas': ['Baruipur', 'Diamond Harbour', 'Canning', 'Kakdwip', 'Joynagar', 'Gosaba', 'Sonarpur', 'Amtala', 'Kulpi']
}

export default function ProfileEdit({ onClose, onProfileUpdated, onUpdated }) {
  const { user, setUser, updateUser, logout } = useAuth()
  const { t, translateDistrict, translateVillage } = useTranslation()
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    mobile: user?.mobile || '',
    district: user?.district || 'Howrah',
    village: user?.village || 'Haripur'
  })
  const [districts, setDistricts] = useState(DEFAULT_DISTRICTS)
  const [villages, setVillages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    async function loadDistricts() {
      try {
        const dList = await api.getDistricts()
        if (Array.isArray(dList) && dList.length > 0) setDistricts(dList)
      } catch {
        setDistricts(DEFAULT_DISTRICTS)
      }
    }
    loadDistricts()
  }, [])

  useEffect(() => {
    async function loadVillages() {
      if (!formData.district) return
      try {
        const vData = await api.getVillages(formData.district)
        if (Array.isArray(vData) && vData.length > 0) {
          const names = vData.map(v => typeof v === 'string' ? v : v.village)
          setVillages(names)
          if (!names.includes(formData.village)) {
            setFormData(prev => ({ ...prev, village: names[0] || '' }))
          }
          return
        }
      } catch {}

      const fallbackList = FALLBACK_VILLAGES[formData.district] || []
      setVillages(fallbackList)
      if (fallbackList.length > 0 && !fallbackList.includes(formData.village)) {
        setFormData(prev => ({ ...prev, village: fallbackList[0] }))
      }
    }
    loadVillages()
  }, [formData.district])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError(null)
    setSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const updated = await api.updateProfile(formData)
      const mergedUser = { ...user, ...updated }
      if (updateUser) updateUser(mergedUser)
      else setUser(mergedUser)
      setSuccess(true)
      onProfileUpdated?.(mergedUser)
      onUpdated?.(mergedUser)
      setTimeout(() => {
        onClose()
      }, 800)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    setError(null)
    try {
      await api.deleteProfile()
      logout()
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to delete account')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-[#101B16] rounded border border-[#DFE3DC] shadow-2xl w-full max-w-md overflow-hidden animate-fade-in">
        <div className="bg-[#13462E] px-6 py-4 flex items-center justify-between text-white">
          <h2 className="font-serif text-xl font-normal text-white">{t('profile.title')}</h2>
          <button onClick={onClose} className="text-emerald-100 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {success && (
            <div className="mb-4 bg-[#EAF0EA] border border-[#D4DFD4] rounded p-3 flex items-center gap-2 text-xs text-[#13462E] font-medium">
              <Save className="w-4 h-4 shrink-0" />
              <span>{t('profile.success')}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded p-3 flex items-start gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                {t('profile.full_name')}
              </label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                className="input-field"
                placeholder={t('profile.name_placeholder')}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                {t('profile.mobile')}
              </label>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                className="input-field"
                placeholder={t('profile.mobile_placeholder')}
                pattern="[0-9]{10}"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                {t('profile.district')}
              </label>
              <select
                name="district"
                value={formData.district}
                onChange={handleChange}
                className="input-field cursor-pointer"
                required
              >
                {districts.map(d => (
                  <option key={d} value={d}>{translateDistrict(d)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                {t('profile.village')}
              </label>
              {villages.length > 0 ? (
                <select
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  className="input-field cursor-pointer"
                  required
                >
                  {villages.map(v => (
                    <option key={v} value={v}>{translateVillage(v)}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  name="village"
                  value={formData.village}
                  onChange={handleChange}
                  className="input-field"
                  placeholder={t('profile.village_placeholder')}
                  required
                />
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1 py-2.5 text-xs"
                disabled={loading}
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="btn-primary flex-1 py-2.5 flex items-center justify-center gap-2 text-xs"
                disabled={loading}
              >
                <Save className="w-3.5 h-3.5" />
                <span>{loading ? t('profile.saving') : t('profile.save_btn')}</span>
              </button>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E2E5DE]">
            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full text-red-700 hover:underline font-medium text-xs py-1 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('profile.delete_account')}</span>
              </button>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded p-3 space-y-2.5">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-red-900">{t('profile.delete_confirm_title')}</p>
                    <p className="text-[11px] text-red-700">{t('profile.delete_confirm_desc')}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-1.5 bg-white border border-[#DFE3DC] text-[#35413A] text-xs font-medium rounded cursor-pointer"
                    disabled={loading}
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded cursor-pointer disabled:opacity-50"
                    disabled={loading}
                  >
                    {loading ? t('profile.deleting') : t('profile.confirm_delete')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
