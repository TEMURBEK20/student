import { Check, CheckCircle2, FileSpreadsheet, Users, X } from 'lucide-react';
import { COPY } from '../lib/i18n';
import { Language } from '../types';

interface LandingAuthViewProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onSignIn: () => void;
  signingIn: boolean;
  authError: string | null;
}

const PREVIEW_ROWS = [
  { name: 'Aziza Rahimova', code: 'CS-01', marks: ['present', 'present', 'present', 'present'], pct: '100%' },
  { name: 'Jasur Karimov', code: 'CS-02', marks: ['present', 'present', 'absent', 'present'], pct: '75%' },
  { name: 'Dilnoza Saidova', code: 'CS-03', marks: ['present', 'present', 'present', 'present'], pct: '100%' },
  { name: 'Sardor Toshmatov', code: 'CS-04', marks: ['absent', 'present', 'absent', 'absent'], pct: '25%' },
] as const;

export function LandingAuthView({
  lang,
  onChangeLang,
  onSignIn,
  signingIn,
  authError,
}: LandingAuthViewProps) {
  const t = COPY[lang];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.nav.ledger}
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.nav.students}
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.nav.lessons}
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {t.nav.reports}
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              disabled={signingIn}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? t.auth.signingIn : t.auth.signIn}
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero + Interactive Ledger Preview */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 lg:py-16">
        <div className="flex items-center justify-between mb-10">
          <div className="text-xs font-medium text-slate-500">
            <span>{t.brand}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{lang === 'uz' ? 'O‘qituvchi jurnali' : 'Teacher Attendance Ledger'}</span>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => onChangeLang('uz')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'uz' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              O‘zbekcha
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <h1
                className="font-display text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] mb-5"
                style={{ textWrap: 'balance' }}
              >
                {t.auth.heroTitle}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                {t.auth.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-4">
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={signingIn}
                  className="px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {signingIn ? t.auth.signingIn : t.auth.signIn}
                </button>
              </div>
              <p className="text-xs text-slate-500">{t.auth.ctaHint}</p>

              {authError && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {authError}
                </div>
              )}
            </div>
          </div>

          {/* Right Realistic Ledger Preview */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div>
                <div className="text-sm font-semibold text-slate-900">CS-204 · React JS Frontend</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === 'uz' ? '4 ta dars · 6 ta talaba · O‘rtacha 75%' : '4 lessons · 6 students · Avg 75%'}
                </div>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">2026</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">{t.ledger.studentCol}</th>
                    <th className="py-3 px-3 text-center font-mono">D1</th>
                    <th className="py-3 px-3 text-center font-mono">D2</th>
                    <th className="py-3 px-3 text-center font-mono">D3</th>
                    <th className="py-3 px-3 text-center font-mono">D4</th>
                    <th className="py-3 px-4 text-right">{t.ledger.percentCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {PREVIEW_ROWS.map((row) => (
                    <tr key={row.code} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{row.name}</div>
                        <div className="text-xs font-mono text-slate-500">{row.code}</div>
                      </td>
                      {row.marks.map((status, idx) => (
                        <td key={idx} className="py-3 px-3 text-center">
                          {status === 'present' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-medium">
                              <Check className="w-3.5 h-3.5" />
                              {t.ledger.presentShort}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-50 text-red-700 text-xs font-medium">
                              <X className="w-3.5 h-3.5" />
                              {t.ledger.absentShort}
                            </span>
                          )}
                        </td>
                      ))}
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                        {row.pct}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
              <span>{t.ledger.clickHint}</span>
              <span className="font-mono tabular-nums">CSV · UTF-8</span>
            </div>
          </div>
        </div>

        {/* 3-Column Workflow Strip */}
        <section id="workflow" className="mt-14 pt-10 border-t border-slate-200 grid md:grid-cols-3 gap-8">
          <div className="flex flex-col gap-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-1">
              <Users className="w-4 h-4" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">{t.auth.feature1Title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.auth.feature1Desc}</p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-1">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">{t.auth.feature2Title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.auth.feature2Desc}</p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-1">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">{t.auth.feature3Title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.auth.feature3Desc}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
