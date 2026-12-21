import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from '../i18n'
import { ArrowUpRight, ArrowRight, Menu, X, Scale, Sprout, Ticket, IndianRupee, Check } from 'lucide-react'
import LanguageSwitcher from '../components/LanguageSwitcher'
import ThemeToggle from '../components/ThemeToggle'

const NAV_LINKS = [
  { key: 'landing.nav_home', href: '#home', default: 'Home' },
  { key: 'landing.nav_features', href: '#features', default: 'Features' },
  { key: 'landing.nav_how_it_works', href: '#how-it-works', default: 'How It Works' },
  { key: 'landing.nav_contact', href: '#contact', default: 'Contact' },
]

const FEATURES = [
  { num: '01', titleKey: 'landing.feature_geo_title', descKey: 'landing.feature_geo_desc' },
  { num: '02', titleKey: 'landing.feature_token_title', descKey: 'landing.feature_token_desc' },
  { num: '03', titleKey: 'landing.feature_assay_title', descKey: 'landing.feature_assay_desc' },
  { num: '04', titleKey: 'landing.feature_dbt_title', descKey: 'landing.feature_dbt_desc' },
  { num: '05', titleKey: 'landing.feature_secure_title', descKey: 'landing.feature_secure_desc' },
]

const STATS = [
  { value: '5L+', labelKey: 'landing.stat_farmers' },
  { value: '200+', labelKey: 'landing.stat_mandis' },
  { value: '₹1,200Cr+', labelKey: 'landing.stat_dbt' },
  { value: '99.8%', labelKey: 'landing.stat_success' },
]

const HOW_IT_WORKS = [
  { step: '01', titleKey: 'landing.step_1_title', descKey: 'landing.step_1_desc' },
  { step: '02', titleKey: 'landing.step_2_title', descKey: 'landing.step_2_desc' },
  { step: '03', titleKey: 'landing.step_3_title', descKey: 'landing.step_3_desc' },
  { step: '04', titleKey: 'landing.step_4_title', descKey: 'landing.step_4_desc' },
]

export default function LandingPage() {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12)
      const sections = ['home', 'features', 'how-it-works', 'contact']
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 140) {
          setActiveSection(id)
          break
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#09110D] text-[#16211B] dark:text-[#F1F5F2] font-sans">
      {/* ========================= NAVBAR ========================= */}
      <nav className={`landing-nav ${scrolled ? 'scrolled' : ''}`} id="landing-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 lg:h-[72px]">
            {/* Brand */}
            <a href="#home" className="shrink-0">
              <h1 className="text-[19px] font-bold tracking-tight text-[#16211B] dark:text-white leading-tight">
                KrishiConnect
              </h1>
              <p className="text-[11px] text-[#647169] font-normal leading-tight">
                {t('common.app_tagline') || 'Smart Agricultural Procurement'}
              </p>
            </a>

            {/* Centered Nav Links */}
            <div className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${activeSection === link.href.replace('#', '') ? 'active' : ''}`}
                >
                  {t(link.key) || link.default}
                </a>
              ))}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden sm:block">
                <LanguageSwitcher variant="minimal" />
              </div>
              <ThemeToggle />
              <Link
                to="/login"
                id="btn-nav-login"
                className="inline-flex items-center gap-1.5 bg-[#13462E] hover:bg-[#0E3522] text-white px-4 py-2 rounded font-medium text-xs sm:text-sm transition-colors"
              >
                <span>{t('landing.login') || 'Login'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded text-[#526058] hover:bg-[#EAECE6] dark:hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden pb-4 border-t border-[#E2E5DE] pt-3 animate-fade-in">
              <div className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded text-sm font-medium text-[#35413A] dark:text-slate-300 hover:bg-[#EAF0EA] dark:hover:bg-white/5"
                  >
                    {t(link.key) || link.default}
                  </a>
                ))}
              </div>
              <div className="mt-3 px-3 sm:hidden">
                <LanguageSwitcher variant="minimal" />
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* ========================= HERO ========================= */}
      <section id="home" className="pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-[#E2E5DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left — Editorial Serif Hero */}
            <div className="lg:col-span-6">
              <p className="eyebrow mb-4">
                {t('landing.hero_badge') || 'MSP ASSURANCE & REAL-TIME QUEUEING'}
              </p>

              <h2 className="font-serif text-[2.6rem] sm:text-[3.3rem] lg:text-[3.8rem] leading-[1.06] tracking-[-0.02em] font-normal text-[#16211B] dark:text-white mb-6">
                {t('landing.hero_title_1') || 'Digital Mandi Intake'}{' '}
                <span className="block text-[#13462E] dark:text-emerald-400">
                  {t('landing.hero_title_2') || 'Empowering Every Farmer'}
                </span>
              </h2>

              <p className="text-[15px] sm:text-base text-[#526058] dark:text-slate-300 leading-relaxed max-w-lg mb-8">
                {t('landing.hero_desc') || 'Transparent moisture assaying, automated Agmark grading, real-time counter routing, and instant Direct Benefit Transfer (DBT) payout — all in one platform.'}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link to="/login" className="btn-cta-primary">
                  <span>{t('landing.get_started') || 'Get Started'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <a href="#how-it-works" className="btn-cta-secondary">
                  <span>{t('landing.how_it_works_btn') || 'How It Works'}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right — Hero Illustration with Editorial Floating Badges */}
            <div className="lg:col-span-6">
              <div className="relative lg:px-4 lg:py-3">
                <div className="bg-white dark:bg-[#101B16] p-1.5 rounded border border-[#DFE3DC] shadow-panel">
                  <img
                    src="/hero-illustration.jpg"
                    alt="KrishiConnect Digital Mandi Procurement Centre"
                    className="w-full rounded-[2px] block"
                    loading="eager"
                  />
                </div>

                {/* Floating badge: Digital Assaying */}
                <div className="hidden lg:flex absolute -left-2 top-[22%] bg-white/95 dark:bg-[#101B16]/95 backdrop-blur-sm rounded px-3.5 py-2.5 shadow-panel border border-[#DFE3DC] items-center gap-3 min-w-[195px]">
                  <div className="w-8 h-8 rounded bg-[#EAF0EA] dark:bg-[#15241D] border border-[#D4DFD4] flex items-center justify-center text-[#13462E] dark:text-emerald-300 shrink-0">
                    <Scale className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#16211B] dark:text-white leading-tight">
                      {t('landing.feature_assay_title') || 'Digital Assaying'}
                    </p>
                    <p className="text-[10px] text-[#647169] leading-tight mt-0.5">
                      {t('landing.realtime_analysis') || 'Real-time Analysis'}
                    </p>
                  </div>
                  <div className="w-4.5 h-4.5 rounded-full bg-[#EAF0EA] text-[#13462E] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                </div>

                {/* Floating badge: Agmark Standards */}
                <div className="hidden lg:flex absolute -right-2 top-0 bg-white/95 dark:bg-[#101B16]/95 backdrop-blur-sm rounded px-3.5 py-2.5 shadow-panel border border-[#DFE3DC] items-center gap-3 min-w-[195px]">
                  <div className="w-8 h-8 rounded bg-[#EAF0EA] dark:bg-[#15241D] border border-[#D4DFD4] flex items-center justify-center text-[#13462E] dark:text-emerald-300 shrink-0">
                    <Sprout className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#16211B] dark:text-white leading-tight">
                      {t('nav.govt_quality_standards') || 'Agmark Standards'}
                    </p>
                    <p className="text-[10px] text-[#647169] leading-tight mt-0.5">
                      {t('landing.automated_accurate') || 'Automated & Accurate'}
                    </p>
                  </div>
                  <div className="w-4.5 h-4.5 rounded-full bg-[#EAF0EA] text-[#13462E] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                </div>

                {/* Floating badge: Smart Tokens */}
                <div className="hidden lg:flex absolute left-4 -bottom-3 bg-white/95 dark:bg-[#101B16]/95 backdrop-blur-sm rounded px-3.5 py-2.5 shadow-panel border border-[#DFE3DC] items-center gap-3 min-w-[185px]">
                  <div className="w-8 h-8 rounded bg-[#EAF0EA] dark:bg-[#15241D] border border-[#D4DFD4] flex items-center justify-center text-[#13462E] dark:text-emerald-300 shrink-0">
                    <Ticket className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#16211B] dark:text-white leading-tight">
                      {t('landing.feature_token_title') || 'Smart Tokens'}
                    </p>
                    <p className="text-[10px] text-[#647169] leading-tight mt-0.5">
                      {t('landing.fair_transparent') || 'Fair & Transparent'}
                    </p>
                  </div>
                  <div className="w-4.5 h-4.5 rounded-full bg-[#EAF0EA] text-[#13462E] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                </div>

                {/* Floating badge: Direct DBT */}
                <div className="hidden lg:flex absolute -right-2 bottom-4 bg-white/95 dark:bg-[#101B16]/95 backdrop-blur-sm rounded px-3.5 py-2.5 shadow-panel border border-[#DFE3DC] items-center gap-3 min-w-[185px]">
                  <div className="w-8 h-8 rounded bg-[#EAF0EA] dark:bg-[#15241D] border border-[#D4DFD4] flex items-center justify-center text-[#13462E] dark:text-emerald-300 shrink-0">
                    <IndianRupee className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#16211B] dark:text-white leading-tight">
                      {t('landing.feature_dbt_title') || 'Direct DBT'}
                    </p>
                    <p className="text-[10px] text-[#647169] leading-tight mt-0.5">
                      {t('landing.instant_transfers') || 'Instant Transfers'}
                    </p>
                  </div>
                  <div className="w-4.5 h-4.5 rounded-full bg-[#EAF0EA] text-[#13462E] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================= FEATURES ========================= */}
      <section id="features" className="py-16 lg:py-24 bg-[#FAF9F5] dark:bg-[#09110D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-12 lg:mb-14">
            <div>
              <p className="eyebrow mb-2.5">
                {t('landing.features_subtitle') || 'KEY FEATURES'}
              </p>
              <h3 className="font-serif text-3xl sm:text-[2.5rem] leading-[1.12] tracking-[-0.015em] font-normal text-[#16211B] dark:text-white">
                {t('landing.features_title') || 'Everything You Need, In One Place'}
              </h3>
            </div>
            <p className="text-sm text-[#526058] dark:text-slate-400">
              {t('landing.features_tagline') || 'Smarter processes. Fairer markets. Stronger farmers.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-7">
            {FEATURES.map((feature) => (
              <div
                key={feature.num}
                className="border-t border-[#13462E] dark:border-emerald-500/40 pt-4 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-mono font-medium text-[#13462E] dark:text-emerald-400 block mb-2.5">
                    {feature.num}
                  </span>
                  <h4 className="text-[15px] font-semibold text-[#16211B] dark:text-white mb-2">
                    {t(feature.titleKey)}
                  </h4>
                  <p className="text-[13px] text-[#526058] dark:text-slate-400 leading-relaxed mb-4">
                    {t(feature.descKey)}
                  </p>
                </div>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#13462E] dark:text-emerald-400 hover:underline"
                >
                  <span>{t('landing.learn_more') || 'Learn more'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= HOW IT WORKS ========================= */}
      <section id="how-it-works" className="py-16 lg:py-24 bg-[#F1F5EF] dark:bg-[#0D1712] border-t border-[#E2E5DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-12 lg:mb-14">
            <p className="eyebrow mb-2.5">
              {t('landing.how_it_works_subtitle') || 'HOW IT WORKS'}
            </p>
            <h3 className="font-serif text-3xl sm:text-[2.5rem] leading-[1.12] tracking-[-0.015em] font-normal text-[#16211B] dark:text-white mb-3">
              {t('landing.how_it_works_title') || 'From Farm to Fair Price in 4 Steps'}
            </h3>
            <p className="text-sm text-[#526058] dark:text-slate-400 leading-relaxed">
              {t('landing.how_it_works_desc') || 'A streamlined digital workflow that eliminates middlemen and ensures farmers get paid at government MSP rates.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="border-t border-[#13462E] dark:border-emerald-500/40 pt-5"
              >
                <div className="font-serif text-4xl leading-none font-normal text-[#13462E] dark:text-emerald-400 mb-4">
                  {item.step}
                </div>
                <h4 className="text-[15px] font-semibold text-[#16211B] dark:text-white mb-2">
                  {t(item.titleKey)}
                </h4>
                <p className="text-[13px] text-[#526058] dark:text-slate-400 leading-relaxed">
                  {t(item.descKey)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= STATS BAR ========================= */}
      <section className="bg-[#E9EFE7] dark:bg-[#101F17] border-y border-[#D7E0D5] py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8 items-center">
            {STATS.map((stat, i) => (
              <div key={i}>
                <p className="font-serif text-2xl sm:text-[1.85rem] font-normal text-[#13462E] dark:text-emerald-300 leading-tight tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs text-[#526058] dark:text-slate-400 mt-1">{t(stat.labelKey)}</p>
              </div>
            ))}
            <div className="col-span-2 lg:col-span-1 lg:text-right">
              <p className="font-serif text-lg sm:text-xl leading-snug text-[#13462E] dark:text-emerald-300">
                {t('landing.quote') || 'Better Markets, Brighter Futures.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================= CONTACT / GET STARTED ========================= */}
      <section id="contact" className="py-16 lg:py-24 bg-[#FAF9F5] dark:bg-[#09110D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <p className="eyebrow mb-3">
                {t('landing.cta_subtitle') || 'GET STARTED TODAY'}
              </p>
              <h3 className="font-serif text-3xl sm:text-[2.75rem] leading-[1.1] tracking-[-0.015em] font-normal text-[#16211B] dark:text-white mb-4">
                {t('landing.cta_title') || 'Ready to Transform Your Procurement Journey?'}
              </h3>
              <p className="text-sm sm:text-[15px] text-[#526058] dark:text-slate-400 max-w-lg leading-relaxed">
                {t('landing.cta_desc') || "Whether you're a farmer looking for the nearest MSP centre, or a government officer managing procurement operations — KrishiConnect has you covered."}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white dark:bg-[#101B16] border border-[#DFE3DC] rounded p-6">
                <p className="eyebrow pb-3.5 border-b border-[#E2E5DE]">CHOOSE A PORTAL</p>
                <div className="divide-y divide-[#E2E5DE]">
                  <Link
                    to="/login"
                    className="py-4 flex items-center justify-between gap-4 group"
                  >
                    <div>
                      <p className="text-[15px] font-semibold text-[#13462E] dark:text-emerald-300 group-hover:underline">
                        {t('landing.farmer_portal') || 'Farmer Portal'}
                      </p>
                      <p className="text-xs text-[#647169] mt-0.5">
                        Find an MSP centre and book a slot.
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#13462E] dark:text-emerald-300 shrink-0" />
                  </Link>

                  <Link
                    to="/admin-login"
                    className="py-4 flex items-center justify-between gap-4 group"
                  >
                    <div>
                      <p className="text-[15px] font-semibold text-[#13462E] dark:text-emerald-300 group-hover:underline">
                        {t('landing.officer_portal') || 'Officer / Admin Portal'}
                      </p>
                      <p className="text-xs text-[#647169] mt-0.5">
                        Manage procurement operations.
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#13462E] dark:text-emerald-300 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================= FOOTER ========================= */}
      <footer className="bg-[#0F3121] text-emerald-100/80 border-t border-[#1A432E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-14">
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-8 mb-10">
            <div className="lg:col-span-6">
              <h4 className="text-base font-bold text-white">KrishiConnect</h4>
              <p className="text-[11px] text-emerald-200/70 mb-4">
                {t('common.app_tagline') || 'Smart Agricultural Procurement'}
              </p>
              <p className="text-xs text-emerald-100/75 leading-relaxed max-w-md">
                {t('landing.footer_desc') || 'An initiative by the Department of Agricultural Marketing, Government of India. Empowering farmers with transparent, digital procurement at Minimum Support Prices.'}
              </p>
            </div>

            <div className="lg:col-span-3">
              <h5 className="text-xs font-semibold text-white mb-3.5">{t('landing.quick_links') || 'Quick Links'}</h5>
              <div className="space-y-2">
                {NAV_LINKS.filter(l => l.href !== '#contact').map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="block text-xs text-emerald-100/75 hover:text-white transition-colors"
                  >
                    {t(link.key) || link.default}
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3">
              <h5 className="text-xs font-semibold text-white mb-3.5">{t('landing.portals') || 'Portals'}</h5>
              <div className="space-y-2">
                <Link to="/login" className="block text-xs text-emerald-100/75 hover:text-white transition-colors">
                  {t('landing.farmer_login') || 'Farmer Login'}
                </Link>
                <Link to="/admin-login" className="block text-xs text-emerald-100/75 hover:text-white transition-colors">
                  {t('landing.officer_login') || 'Officer Login'}
                </Link>
                <a href="#contact" className="block text-xs text-emerald-100/75 hover:text-white transition-colors">
                  {t('landing.help_support') || 'Help & Support'}
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-emerald-200/70">
            <p>{t('landing.copyright', { year: new Date().getFullYear() }) || `© ${new Date().getFullYear()} KrishiConnect. Department of Agricultural Marketing, Government of India.`}</p>
            <span>{t('landing.ssl_secured_footer') || 'SSL Secured · NIC Infrastructure'}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
