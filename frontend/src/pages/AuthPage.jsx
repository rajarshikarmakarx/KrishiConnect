import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { useTranslation } from '../i18n'
import { Eye, EyeOff, ArrowRight, ShieldCheck, MapPin, Ticket, Scale, IndianRupee, Sprout, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api'
import LanguageSwitcher from '../components/LanguageSwitcher'
import ThemeToggle from '../components/ThemeToggle'

export default function AuthPage() {
  const { login, loginWithOtp, register } = useAuth()
  const { t, language } = useTranslation()
  const [mode, setMode] = useState('otp') // 'otp' | 'password' | 'register'
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [otpSending, setOtpSending] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const [form, setForm] = useState({
    full_name: '',
    mobile: '9876543210',
    village: '',
    district: '',
    farmer_id: '',
    password: 'password123'
  })

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handlePasswordLogin = async (e) => {
    e.preventDefault()
    if (!form.mobile || !form.password) {
      toast.error(t('toasts.enter_mobile_password'))
      return
    }
    setLoading(true)
    try {
      await login(form.mobile, form.password, rememberMe)
      toast.success(t('toasts.welcome_back'))
    } catch (err) {
      toast.error(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSendOtp = async () => {
    if (!form.mobile || form.mobile.length < 10) {
      toast.error(t('toasts.enter_valid_mobile'))
      return
    }
    setOtpSending(true)
    try {
      const res = await api.sendOtp(form.mobile, language)
      setOtpSent(true)
      if (res.sms_provider === 'TWILIO_GSM_REAL') {
        toast.success(`Real SMS delivered to +91 ${form.mobile}!`, { duration: 6000 })
      } else if (res.sms_provider === 'FAST2SMS_REAL') {
        toast.success(`Real SMS delivered to +91 ${form.mobile} in ${language.toUpperCase()}!`, { duration: 6000 })
      } else {
        toast.success(`OTP sent to +91 ${form.mobile}!`, { duration: 6000 })
      }
    } catch (err) {
      toast.error(err.message || t('toasts.failed_send_otp'))
    } finally {
      setOtpSending(false)
    }
  }

  const handleOtpLogin = async (e) => {
    e.preventDefault()
    if (!form.mobile || form.mobile.length < 10) {
      toast.error(t('toasts.enter_valid_mobile'))
      return
    }
    if (!otpCode) {
      toast.error(t('toasts.enter_otp'))
      return
    }
    setLoading(true)
    try {
      await loginWithOtp(form.mobile, otpCode, rememberMe)
      toast.success(t('toasts.otp_verified'))
    } catch (err) {
      toast.error(err.message || t('toasts.invalid_otp'))
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    if (!form.full_name || !form.mobile || !form.village || !form.district || !form.password) {
      toast.error(t('toasts.fill_all_fields'))
      return
    }
    setLoading(true)
    try {
      await register(form, rememberMe)
      toast.success(t('toasts.registration_success'))
    } catch (err) {
      toast.error(err.message || t('toasts.registration_failed'))
    } finally {
      setLoading(false)
    }
  }

  const fillDemoCredentials = (role) => {
    if (role === 'farmer-1') {
      update('mobile', '9876543210')
      update('password', 'demo123')
      setOtpCode('482913')
      setOtpSent(true)
      toast.success(t('toasts.loaded_demo_farmer', { name: 'Ramesh Kumar' }))
    } else if (role === 'farmer-2') {
      update('mobile', '9000000002')
      update('password', 'demo1234')
      setOtpCode('482913')
      setOtpSent(true)
      toast.success(t('toasts.loaded_demo_farmer', { name: 'Suresh Ghosh' }))
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF9F5] dark:bg-[#09110D] text-[#16211B] dark:text-[#F1F5F2] font-sans">
      {/* Left Panel — Deep Forest Gov Branding */}
      <div className="hidden lg:flex lg:w-[46%] bg-[#13462E] text-white flex-col justify-between p-10 xl:p-14 border-r border-[#0E3522]">
        <div className="flex items-center gap-3">
          <Link to="/" className="w-10 h-10 bg-white rounded flex items-center justify-center shrink-0">
            <Sprout className="w-5 h-5 text-[#13462E]" />
          </Link>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-tight">{t('common.app_name')}</h1>
            <p className="text-emerald-200/80 text-[11px] leading-tight">{t('common.app_tagline')}</p>
          </div>
        </div>

        <div className="max-w-md space-y-6 my-auto py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200/80">
            {t('common.gov_portal_badge')} / {t('auth.hero_badge')}
          </p>

          <h2 className="font-serif text-[2.6rem] xl:text-[3rem] leading-[1.08] font-normal text-white">
            {t('auth.hero_title_1')} <br />
            {t('auth.hero_title_2')}
          </h2>

          <p className="text-emerald-100/80 text-sm leading-relaxed">
            {t('auth.hero_desc')}
          </p>

          <div className="border-t border-white/15 pt-6 grid grid-cols-2 gap-x-6 gap-y-5">
            {[
              { icon: MapPin, label: t('auth.feature_geo'), desc: t('auth.feature_geo_desc') },
              { icon: Ticket, label: t('auth.feature_token'), desc: t('auth.feature_token_desc') },
              { icon: Scale, label: t('auth.feature_assay'), desc: t('auth.feature_assay_desc') },
              { icon: IndianRupee, label: t('auth.feature_dbt'), desc: t('auth.feature_dbt_desc') },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="flex items-start gap-2.5">
                  <Icon className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-xs text-white">{item.label}</p>
                    <p className="text-[11px] text-emerald-200/75 mt-0.5 leading-snug">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="border-t border-white/15 pt-5 space-y-2">
          <div>
            <p className="text-xs font-semibold text-white">{t('common.gov_title')}</p>
            <p className="text-[11px] text-emerald-200/75">{t('common.gov_dept')}</p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-200/80">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('common.ssl_secured')}</span>
          </div>
        </div>
      </div>

      {/* Right Panel — Editorial Flat Auth Form */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0 px-5 sm:px-8 lg:px-12 py-6">
        {/* Top utility bar */}
        <div className="flex items-center justify-between lg:justify-end gap-3 mb-8">
          <Link to="/" className="lg:hidden flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#13462E] rounded flex items-center justify-center">
              <Sprout className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-[#16211B] dark:text-white leading-tight">{t('common.app_name')}</h1>
              <p className="text-[10px] text-[#647169] leading-tight">{t('common.app_tagline')}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher variant="minimal" />
          </div>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center pb-8">
          <div className="w-full max-w-[400px] space-y-6">
            <div>
              <p className="eyebrow mb-2">FARMER PORTAL</p>
              <h2 className="font-serif text-3xl sm:text-[2.25rem] leading-tight font-normal text-[#16211B] dark:text-white">
                {mode === 'register' ? (t('auth.tab_register') || 'Farmer registration') : 'Farmer sign-in'}
              </h2>
              <p className="text-xs sm:text-sm text-[#526058] dark:text-slate-400 mt-1">
                Sign in to book slots and track your procurement.
              </p>
            </div>

            {/* Underlined Tabs */}
            <div className="flex items-center gap-6 border-b border-[#E2E5DE]">
              {[
                { id: 'otp', elId: 'tab-otp', label: t('auth.tab_otp') || 'Mobile OTP' },
                { id: 'password', elId: 'tab-login', label: t('auth.tab_password') || 'Password' },
                { id: 'register', elId: 'tab-register', label: t('auth.tab_register') || 'Register' },
              ].map((tItem) => (
                <button
                  key={tItem.id}
                  id={tItem.elId}
                  type="button"
                  onClick={() => setMode(tItem.id)}
                  className={`pb-2.5 text-xs sm:text-sm font-medium border-b-2 -mb-[1px] transition-colors cursor-pointer ${
                    mode === tItem.id
                      ? 'border-[#13462E] text-[#16211B] dark:text-white dark:border-emerald-400 font-semibold'
                      : 'border-transparent text-[#647169] hover:text-[#16211B]'
                  }`}
                >
                  {tItem.label}
                </button>
              ))}
            </div>

            {/* OTP Mode */}
            {mode === 'otp' && (
              <form onSubmit={handleOtpLogin} className="space-y-4">
                <div>
                  <label htmlFor="otp-mobile" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                    {t('auth.mobile_label') || 'Mobile number'}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="otp-mobile"
                      type="tel"
                      placeholder={t('auth.mobile_placeholder')}
                      value={form.mobile}
                      onChange={e => update('mobile', e.target.value)}
                      className="input-field !pr-24 font-medium"
                      required
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpSending}
                      className="absolute right-3 text-xs font-semibold text-[#13462E] dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {otpSending ? (
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      ) : (
                        <><span>{t('auth.get_otp') || 'Get OTP'}</span> <ArrowRight className="w-3 h-3" /></>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="otp-code" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                    {t('auth.otp_code_label') || '6-digit OTP code'}
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    maxLength={6}
                    placeholder={t('auth.otp_code_placeholder') || 'Enter 6-digit code'}
                    value={otpCode}
                    onChange={e => setOtpCode(e.target.value)}
                    className="input-field font-mono tracking-wider"
                    required
                  />
                </div>

                <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
                  <input
                    id="remember-otp"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#C7CEC4] text-[#13462E] focus:ring-[#13462E] cursor-pointer"
                  />
                  <span className="text-xs text-[#35413A] dark:text-slate-400">{t('auth.remember_me')}</span>
                </label>

                <button
                  id="btn-otp-login"
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <><span>{t('auth.verify_and_enter')}</span> <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            )}

            {/* Password Mode */}
            {mode === 'password' && (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-mobile" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                    {t('auth.mobile_label') || 'Mobile number'}
                  </label>
                  <input
                    id="login-mobile"
                    type="tel"
                    placeholder={t('auth.mobile_password_placeholder')}
                    value={form.mobile}
                    onChange={e => update('mobile', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                    {t('auth.password_label') || 'Password'}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      placeholder={t('auth.password_placeholder')}
                      value={form.password}
                      onChange={e => update('password', e.target.value)}
                      className="input-field !pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 p-1 text-[#647169] hover:text-[#16211B] cursor-pointer"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
                  <input
                    id="remember-pass"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#C7CEC4] text-[#13462E] focus:ring-[#13462E] cursor-pointer"
                  />
                  <span className="text-xs text-[#35413A] dark:text-slate-400">{t('auth.remember_me')}</span>
                </label>

                <button
                  id="btn-password-login"
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <><span>{t('auth.sign_in_portal')}</span> <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            )}

            {/* Register Mode */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1">
                    {t('auth.full_name')} *
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    placeholder={t('auth.name_placeholder')}
                    value={form.full_name}
                    onChange={e => update('full_name', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="reg-mobile" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1">
                    {t('auth.mobile_label')} *
                  </label>
                  <input
                    id="reg-mobile"
                    type="tel"
                    placeholder={t('auth.mobile_placeholder')}
                    value={form.mobile}
                    onChange={e => update('mobile', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-village" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1">
                      {t('auth.village')} *
                    </label>
                    <input
                      id="reg-village"
                      type="text"
                      placeholder={t('auth.village_placeholder')}
                      value={form.village}
                      onChange={e => update('village', e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-district" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1">
                      {t('auth.district')} *
                    </label>
                    <input
                      id="reg-district"
                      type="text"
                      placeholder={t('auth.district_placeholder')}
                      value={form.district}
                      onChange={e => update('district', e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1">
                    {t('auth.set_password')} *
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    placeholder={t('auth.min_chars')}
                    value={form.password}
                    onChange={e => update('password', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>

                <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
                  <input
                    id="remember-reg"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#C7CEC4] text-[#13462E] focus:ring-[#13462E] cursor-pointer"
                  />
                  <span className="text-xs text-[#35413A] dark:text-slate-400">{t('auth.remember_me')}</span>
                </label>

                <button
                  id="btn-register"
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <><span>{t('auth.complete_registration')}</span> <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            )}

            {/* Quick Demo Credentials */}
            <div className="border-t border-[#E2E5DE] pt-4 space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.1em] font-semibold text-[#647169]">
                  {t('auth.quick_eval_login') || 'QUICK DEMO CREDENTIALS'}
                </span>
                <span className="text-[#13462E] dark:text-emerald-400 font-medium">
                  {t('auth.one_click_fill') || '1-click auto fill'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  id="btn-demo-farmer-1"
                  onClick={() => fillDemoCredentials('farmer-1')}
                  className="flex items-center justify-between text-left py-1.5 group cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#16211B] dark:text-slate-200 group-hover:text-[#13462E]">Ramesh Kumar</p>
                    <p className="text-[11px] text-[#647169] font-mono">9876543210 · Amta</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#647169] group-hover:text-[#13462E]" />
                </button>
                <button
                  type="button"
                  id="btn-demo-farmer-2"
                  onClick={() => fillDemoCredentials('farmer-2')}
                  className="flex items-center justify-between text-left py-1.5 group cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#16211B] dark:text-slate-200 group-hover:text-[#13462E]">Suresh Ghosh</p>
                    <p className="text-[11px] text-[#647169] font-mono">9000000002 · Singur</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#647169] group-hover:text-[#13462E]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
