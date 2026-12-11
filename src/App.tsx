import {
  BookOpen,
  Building2,
  EyeOff,
  Home as HomeIcon,
  LogOut,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DisguisedWeatherView } from "./components/DisguisedWeatherView.tsx";
import { OrgDirectory } from "./components/OrgDirectory.tsx";
import { type AppRoute, PublicHome } from "./components/PublicHome.tsx";
import { ReportForm } from "./components/ReportForm.tsx";
import { RightsGuide } from "./components/RightsGuide.tsx";
import { StaffDashboard } from "./components/StaffDashboard.tsx";
import { TrackCase } from "./components/TrackCase.tsx";
import { UI_COPY } from "./i18n/translations.ts";
import type { Language } from "./types/safeVoice.ts";

const NEUTRAL_EXIT_URL = "https://www.google.com/search?q=weather+pakistan";

export default function App() {
  const [lang, setLang] = useState<Language>("en");
  const [route, setRoute] = useState<AppRoute>("home");
  const [reportChildMode, setReportChildMode] = useState(false);
  const [disguised, setDisguised] = useState(false);
  const lastEscRef = useRef<number>(0);

  const t = UI_COPY[lang];
  const isUr = lang === "ur";

  // Sync HTML dir and lang attributes for Urdu RTL support
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isUr ? "rtl" : "ltr";
  }, [lang, isUr]);

  // Quick Exit using location.replace so Back button does not return
  const triggerQuickExit = useCallback(() => {
    try {
      window.location.replace(NEUTRAL_EXIT_URL);
    } catch {
      window.location.href = NEUTRAL_EXIT_URL;
    }
  }, []);

  // Double-Esc Quick Exit keyboard shortcut across every page (including Disguised Mode)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        const now = Date.now();
        if (now - lastEscRef.current < 1100) {
          triggerQuickExit();
        } else {
          lastEscRef.current = now;
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [triggerQuickExit]);

  function handleNavigate(
    nextRoute: AppRoute,
    options?: { childMode?: boolean }
  ) {
    if (nextRoute === "report") {
      setReportChildMode(Boolean(options?.childMode));
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (disguised) {
    return (
      <DisguisedWeatherView
        lang={lang}
        onToggleLanguage={() => setLang((prev) => (prev === "en" ? "ur" : "en"))}
        onUnlockSafeVoice={(goToReport) => {
          setDisguised(false);
          if (goToReport) {
            handleNavigate("report");
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8f8] text-slate-900 pb-20 md:pb-0">
      {/* Compact Sticky Top Bar (<= 56px on mobile to respect 15% sticky cap) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate("home")}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-slate-600"
          >
            {(
              [
                { id: "home", label: t.nav.home },
                { id: "report", label: t.nav.report },
                { id: "track", label: t.nav.track },
                { id: "rights", label: t.nav.rights },
                { id: "directory", label: t.nav.directory },
                { id: "staff", label: t.nav.staff },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  route === item.id
                    ? "text-[#1e5f74] font-semibold underline underline-offset-8 decoration-2"
                    : "hover:text-slate-900 hover:underline underline-offset-8"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Quick Exit Primary Safety Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerQuickExit}
              className="min-h-[40px] px-3.5 py-1.5 bg-[#9a3412] hover:bg-[#7c2d12] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              title="Leave immediately (or press Esc twice)"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.quickExit}</span>
              <span className="hidden sm:inline text-white/80 font-normal">
                ({t.quickExitHint})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Compact Page Utility Strip (Language Switch + Weather Disguise + Persistent Emergency Note) */}
      <div className="border-b border-slate-200/80 bg-[#eef3f4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-slate-700">
            <strong className="text-[#9a3412]">{t.emergencyBannerTitle}</strong>{" "}
            <span>{t.emergencyBannerText}</span>{" "}
            <span className="font-mono font-semibold text-slate-900">
              15 · 1122 · 1098 · 1099
            </span>
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDisguised(true)}
              className="min-h-[32px] px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.disguiseOn}</span>
            </button>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === "en" ? "ur" : "en"))}
              className="min-h-[32px] px-3 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-medium rounded-lg whitespace-nowrap cursor-pointer"
            >
              {t.languageToggle}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {route === "home" && (
          <PublicHome
            lang={lang}
            onNavigate={handleNavigate}
            onEnableDisguise={() => setDisguised(true)}
          />
        )}
        {route === "report" && (
          <ReportForm
            lang={lang}
            initialChildMode={reportChildMode}
            onNavigate={handleNavigate}
          />
        )}
        {route === "track" && <TrackCase lang={lang} />}
        {route === "rights" && <RightsGuide lang={lang} />}
        {route === "directory" && <OrgDirectory lang={lang} />}
        {route === "staff" && <StaffDashboard lang={lang} />}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between text-xs text-slate-500">
          <span>
            {t.brand} ·{" "}
            {isUr
              ? "پاکستان کے لیے گمنام معاونت کا نمونہ پلیٹ فارم (صرف ڈیمو ڈیٹا)"
              : "Anonymous Support Platform · Sample Demo Data Only"}
          </span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate("rights")}
              className="hover:text-slate-800 cursor-pointer"
            >
              {t.nav.rights}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("directory")}
              className="hover:text-slate-800 cursor-pointer"
            >
              {t.nav.directory}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("staff")}
              className="hover:text-slate-800 cursor-pointer"
            >
              {t.nav.staff}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb Navigation Bar (56px height) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {(
            [
              { id: "home", label: t.nav.home, icon: HomeIcon },
              { id: "report", label: t.nav.report, icon: ShieldCheck },
              { id: "track", label: t.nav.track, icon: SearchCheck },
              { id: "rights", label: t.nav.rights, icon: BookOpen },
              { id: "directory", label: t.nav.directory, icon: Building2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
                  active ? "text-[#1e5f74]" : "text-slate-500"
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="truncate max-w-[64px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
