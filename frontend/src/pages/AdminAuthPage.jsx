import { useState } from 'react'
import { useAuth } from '../AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { ShieldCheck, ArrowLeft, ArrowRight, Sprout } from 'lucide-react'
import toast from 'react-hot-toast'
import ThemeToggle from '../components/ThemeToggle'

export default function AdminAuthPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [mobile, setMobile] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!mobile || !password) return toast.error('Enter mobile number and password')
    setLoading(true)
    try {
      const res = await login(mobile, password, rememberMe)
      if (res.role === 'farmer') {
        toast.error('Farmer accounts must use the Farmer Portal at /')
      } else {
        toast.success(`Welcome, ${res.full_name}`)
        navigate('/admin')
      }
    } catch (err) {
      toast.error(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const fillDemoRole = (role) => {
    if (role === 'operator') {
      setMobile('9000000001')
      setPassword('operator123')
      toast.success('Loaded Operator - Haripur Mandi Centre')
    } else if (role === 'admin') {
      setMobile('9000000000')
      setPassword('admin123')
      toast.success('Loaded District Agricultural Officer')
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF9F5] dark:bg-[#09110D] text-[#16211B] dark:text-[#F1F5F2] font-sans">
      {/* Left Panel — Deep Forest Official Branding */}
      <div className="hidden lg:flex lg:w-[40%] bg-[#13462E] text-white flex-col justify-between p-10 xl:p-14 border-r border-[#0E3522]">
        <div className="flex items-center gap-3">
          <Link to="/" className="w-10 h-10 bg-white rounded flex items-center justify-center shrink-0">
            <Sprout className="w-5 h-5 text-[#13462E]" />
          </Link>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-tight">KrishiConnect Official</h1>
            <p className="text-emerald-200/80 text-[11px] leading-tight">Smart Agricultural Procurement</p>
          </div>
        </div>

        <div className="max-w-sm space-y-5 my-auto py-10">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200/85">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SECURE OFFICIAL GATEWAY</span>
          </div>

          <h2 className="font-serif text-[2.6rem] xl:text-[3rem] leading-[1.08] font-normal text-white">
            Officer & <br />
            Management Portal
          </h2>

          <p className="text-emerald-100/80 text-sm leading-relaxed">
            Restricted portal for Procurement Centre Operators and District Agricultural Officers.
          </p>
        </div>

        <div className="border-t border-white/15 pt-5">
          <p className="text-xs font-semibold text-white">Government of West Bengal</p>
          <p className="text-[11px] text-emerald-200/75 mt-0.5">Department of Agricultural Marketing</p>
        </div>
      </div>

      {/* Right Panel — Clean Official Sign-In Form */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0 px-5 sm:px-8 lg:px-12 py-6">
        <div className="flex items-center justify-between lg:justify-end gap-4 mb-8">
          <Link to="/" className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 bg-[#13462E] rounded flex items-center justify-center">
              <Sprout className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm text-[#16211B] dark:text-white">KrishiConnect Official</span>
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link to="/" className="text-xs font-medium text-[#13462E] dark:text-emerald-400 hover:underline flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go to Farmer Portal</span>
            </Link>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center pb-8">
          <div className="w-full max-w-[380px] space-y-6">
            <div>
              <p className="eyebrow mb-2">OFFICIAL ACCESS</p>
              <h1 className="font-serif text-3xl sm:text-[2.25rem] leading-tight font-normal text-[#16211B] dark:text-white">
                Officer sign-in
              </h1>
              <p className="text-xs sm:text-sm text-[#526058] dark:text-slate-400 mt-1">
                Use your official mobile number and password to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-mobile" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                  Official mobile number
                </label>
                <input
                  id="admin-mobile"
                  type="tel"
                  placeholder="e.g. 9000000001"
                  value={mobile}
                  onChange={e => setMobile(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-medium text-[#16211B] dark:text-slate-200 mb-1.5">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
                <input
                  id="admin-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-[#C7CEC4] text-[#13462E] focus:ring-[#13462E] cursor-pointer"
                />
                <span className="text-xs text-[#35413A] dark:text-slate-400">Keep me signed in</span>
              </label>

              <button
                id="btn-admin-login"
                type="submit"
                disabled={loading}
                className="w-full btn-primary flex items-center justify-center gap-2 py-3 text-sm"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <><span>Sign In to Management Portal</span> <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>

            {/* Quick Official Roles */}
            <div className="border-t border-[#E2E5DE] pt-4 space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.1em] font-semibold text-[#647169]">1-CLICK OFFICIAL ROLES</span>
                <span className="text-[#13462E] dark:text-emerald-400 font-medium">Ready to test</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  id="btn-demo-operator"
                  onClick={() => fillDemoRole('operator')}
                  className="flex items-center justify-between text-left py-1.5 group cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#16211B] dark:text-slate-200 group-hover:text-[#13462E]">Centre Operator</p>
                    <p className="text-[11px] text-[#647169] font-mono">9000000001 · Haripur</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#647169] group-hover:text-[#13462E]" />
                </button>
                <button
                  type="button"
                  id="btn-demo-admin"
                  onClick={() => fillDemoRole('admin')}
                  className="flex items-center justify-between text-left py-1.5 group cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#16211B] dark:text-slate-200 group-hover:text-[#13462E]">District Admin</p>
                    <p className="text-[11px] text-[#647169] font-mono">9000000000 · Officer</p>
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
