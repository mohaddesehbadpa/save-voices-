import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  EyeOff,
  HeartHandshake,
  PhoneCall,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { UI_COPY } from "../i18n/translations.ts";
import type { Language } from "../types/safeVoice.ts";

export type AppRoute =
  | "home"
  | "report"
  | "track"
  | "rights"
  | "directory"
  | "staff";

interface PublicHomeProps {
  lang: Language;
  onNavigate: (route: AppRoute, options?: { childMode?: boolean }) => void;
  onEnableDisguise: () => void;
}

export function PublicHome({
  lang,
  onNavigate,
  onEnableDisguise,
}: PublicHomeProps) {
  const t = UI_COPY[lang];
  const isUr = lang === "ur";
  const DirectionalArrow = isUr ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Calm Hero Section — Single Dominant Focal Anchor */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-sm font-medium text-[#2e6f5e]">
              {t.home.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-slate-900 leading-tight text-balance">
              {t.home.headline}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {t.home.subtext}
            </p>

            {/* Primary CTA + Child-Friendly Option */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onNavigate("report", { childMode: false })}
                className="min-h-[56px] px-7 py-4 bg-[#1e5f74] hover:bg-[#174c5d] text-white font-semibold text-base sm:text-lg rounded-2xl transition-colors flex items-center justify-center gap-3 shadow-sm cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t.home.primaryCta}</span>
                <DirectionalArrow className="w-5 h-5 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("report", { childMode: true })}
                className="min-h-[56px] px-5 py-3.5 bg-[#eef4f3] hover:bg-[#e1ecea] text-[#1e4d43] font-medium text-base rounded-2xl transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <HeartHandshake className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t.home.childCta}</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 pt-1">
              {t.home.trustLine}
            </p>
          </div>

          {/* Emergency Guidance Always Visible */}
          <div className="lg:col-span-4 bg-[#fdf6f3] border border-[#f2d6c9] rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <PhoneCall
                className="w-5 h-5 text-[#9a3412] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#7c2d12]">
                  {t.emergencyBannerTitle}
                </h2>
                <p className="text-sm text-[#7c2d12]/90 leading-relaxed">
                  {t.emergencyBannerText}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {t.emergencyServices.map((svc) => (
                <a
                  key={svc.number}
                  href={`tel:${svc.number}`}
                  className="min-h-[48px] px-3 py-2 bg-white border border-[#ecd0c2] rounded-xl flex flex-col justify-center hover:bg-[#fffaf7] transition-colors"
                >
                  <span className="text-xs text-slate-600">{svc.label}</span>
                  <span className="text-base font-mono font-semibold tabular-nums text-[#9a3412]">
                    {svc.number}
                  </span>
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={onEnableDisguise}
              className="w-full min-h-[44px] px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.disguiseOn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Secondary Actions Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate("track")}
          className="text-start bg-white border border-slate-200 hover:border-[#1e5f74]/50 rounded-2xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer min-h-[144px]"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#edf4f7] text-[#1e5f74] flex items-center justify-center">
              <SearchCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              {t.home.cards.trackTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.home.cards.trackDesc}
            </p>
          </div>
          <span className="text-sm font-medium text-[#1e5f74] inline-flex items-center gap-1.5">
            <span>{t.nav.track}</span>
            <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("rights")}
          className="text-start bg-white border border-slate-200 hover:border-[#1e5f74]/50 rounded-2xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer min-h-[144px]"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-[#eef4f3] text-[#2e6f5e] flex items-center justify-center">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              {t.home.cards.rightsTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.home.cards.rightsDesc}
            </p>
          </div>
          <span className="text-sm font-medium text-[#2e6f5e] inline-flex items-center gap-1.5">
            <span>{t.nav.rights}</span>
            <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("directory")}
          className="text-start bg-white border border-slate-200 hover:border-[#1e5f74]/50 rounded-2xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer min-h-[144px]"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Building2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              {t.home.cards.dirTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t.home.cards.dirDesc}
            </p>
          </div>
          <span className="text-sm font-medium text-slate-700 inline-flex items-center gap-1.5">
            <span>{t.nav.directory}</span>
            <DirectionalArrow className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* Subtle Staff Portal Entry for Mobile & Desktop */}
      <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl px-5 py-4 text-sm">
        <span className="text-slate-600">
          {isUr
            ? "کیا آپ کسی شراکت دار ادارے کے نمائندے ہیں؟"
            : "Are you a verified partner organization coordinator?"}
        </span>
        <button
          type="button"
          onClick={() => onNavigate("staff")}
          className="min-h-[40px] px-4 py-2 text-sm font-semibold text-[#1e5f74] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.nav.staff}
        </button>
      </div>
    </div>
  );
}
