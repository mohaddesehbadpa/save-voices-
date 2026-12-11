import { Cloud, CloudSun, Droplets, Sun, Wind } from "lucide-react";
import { useState } from "react";
import type { Language } from "../types/safeVoice.ts";

interface DisguisedWeatherViewProps {
  lang: Language;
  onToggleLanguage: () => void;
  onUnlockSafeVoice: (goToReport?: boolean) => void;
}

const CITIES_WEATHER = [
  {
    city: "Islamabad",
    cityUr: "اسلام آباد",
    temp: 19,
    condition: "Partly Cloudy",
    conditionUr: "جزوی ابر آلود",
    humidity: "48%",
    wind: "11 km/h",
    icon: "partly",
  },
  {
    city: "Lahore",
    cityUr: "لاہور",
    temp: 24,
    condition: "Clear & Mild",
    conditionUr: "صاف اور معتدل",
    humidity: "42%",
    wind: "9 km/h",
    icon: "sun",
  },
  {
    city: "Karachi",
    cityUr: "کراچی",
    temp: 29,
    condition: "Coastal Breeze",
    conditionUr: "ساحلی ہوا",
    humidity: "61%",
    wind: "18 km/h",
    icon: "cloud",
  },
  {
    city: "Peshawar",
    cityUr: "پشاور",
    temp: 21,
    condition: "Clear Sky",
    conditionUr: "صاف آسمان",
    humidity: "39%",
    wind: "8 km/h",
    icon: "sun",
  },
  {
    city: "Multan",
    cityUr: "ملتان",
    temp: 26,
    condition: "Sunny",
    conditionUr: "دھوپ",
    humidity: "34%",
    wind: "12 km/h",
    icon: "sun",
  },
  {
    city: "Quetta",
    cityUr: "کوئٹہ",
    temp: 14,
    condition: "Crisp Breeze",
    conditionUr: "خوشگوار سردی",
    humidity: "28%",
    wind: "15 km/h",
    icon: "cloud",
  },
];

const FIVE_DAY = [
  { day: "Tue", dayUr: "منگل", high: 24, low: 12, label: "Sunny", labelUr: "دھوپ" },
  { day: "Wed", dayUr: "بدھ", high: 23, low: 11, label: "Light Clouds", labelUr: "ہلکے بادل" },
  { day: "Thu", dayUr: "جمعرات", high: 22, low: 10, label: "Breezy", labelUr: "تیز ہوا" },
  { day: "Fri", dayUr: "جمعہ", high: 25, low: 12, label: "Clear", labelUr: "صاف" },
  { day: "Sat", dayUr: "ہفتہ", high: 24, low: 11, label: "Mild", labelUr: "معتدل" },
];

export function DisguisedWeatherView({
  lang,
  onToggleLanguage,
  onUnlockSafeVoice,
}: DisguisedWeatherViewProps) {
  const [selectedCityIdx, setSelectedCityIdx] = useState(0);
  const [showTip, setShowTip] = useState(true);
  const current = CITIES_WEATHER[selectedCityIdx];
  const isUr = lang === "ur";

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-slate-800">
      {/* Innocuous Weather Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onDoubleClick={() => onUnlockSafeVoice(false)}
            className="text-lg font-semibold text-slate-900 tracking-tight whitespace-nowrap shrink-0 cursor-default"
            title="Mausam Watch Pakistan"
          >
            {isUr ? "موسم واچ پاکستان" : "Mausam Watch"}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <span className="font-medium text-slate-900 whitespace-nowrap shrink-0">
              {isUr ? "آج کا موسم" : "Today"}
            </span>
            <span className="whitespace-nowrap shrink-0">
              {isUr ? "5 روزہ پیشگوئی" : "5-Day Outlook"}
            </span>
            <span className="whitespace-nowrap shrink-0">
              {isUr ? "فضائی معیار" : "Air Quality"}
            </span>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="min-h-[40px] px-3 py-1.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {isUr ? "English" : "اردو"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {showTip && (
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 flex items-center justify-between gap-4 text-xs sm:text-sm text-sky-900">
            <span>
              {isUr
                ? "موسم کا خفیہ موڈ فعال ہے۔ سیو وائسز پر واپس جانے کے لیے نیچے 'تفصیلی UV اور پولن ایڈوائزری' پر کلک کریں یا Esc دو بار دبا کر فوری باہر نکلیں۔"
                : "Weather disguise active. Select 'Extended UV & Pollen Advisory' below to return to Save Voices, or press Esc twice to exit quickly."}
            </span>
            <button
              type="button"
              onClick={() => setShowTip(false)}
              className="min-h-[36px] px-2.5 text-xs font-medium text-sky-800 hover:underline whitespace-nowrap shrink-0"
            >
              {isUr ? "چھپائیں" : "Hide hint"}
            </button>
          </div>
        )}

        {/* City Selector */}
        <div className="flex flex-wrap gap-2">
          {CITIES_WEATHER.map((c, idx) => (
            <button
              key={c.city}
              type="button"
              onClick={() => setSelectedCityIdx(idx)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                idx === selectedCityIdx
                  ? "bg-[#1e5f74] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {isUr ? c.cityUr : c.city}
            </button>
          ))}
        </div>

        {/* Main Weather Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">
                  {isUr ? "مقامی وقت · پاکستان" : "Regional Forecast · Pakistan"}
                </p>
                <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
                  {isUr ? current.cityUr : current.city}
                </h1>
                <p className="text-base text-slate-600 mt-1">
                  {isUr ? current.conditionUr : current.condition}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {current.icon === "sun" && (
                  <Sun className="w-12 h-12 text-amber-500" aria-hidden="true" />
                )}
                {current.icon === "partly" && (
                  <CloudSun className="w-12 h-12 text-sky-600" aria-hidden="true" />
                )}
                {current.icon === "cloud" && (
                  <Cloud className="w-12 h-12 text-slate-500" aria-hidden="true" />
                )}
                <span className="text-5xl font-semibold tabular-nums text-slate-900">
                  {current.temp}°
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <Droplets className="w-4 h-4 text-sky-600" aria-hidden="true" />
                <span>{isUr ? "نمی:" : "Humidity:"}</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {current.humidity}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Wind className="w-4 h-4 text-sky-600" aria-hidden="true" />
                <span>{isUr ? "ہوا:" : "Wind:"}</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {current.wind}
                </span>
              </div>
              <div className="text-slate-600">
                <span>{isUr ? "حدِ نگاہ:" : "Visibility:"} </span>
                <span className="font-medium text-slate-900 tabular-nums">
                  10 km
                </span>
              </div>
            </div>
          </section>

          {/* 5-Day Forecast */}
          <aside className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              {isUr ? "5 روزہ پیشگوئی" : "5-Day Outlook"}
            </h2>
            <div className="divide-y divide-slate-100">
              {FIVE_DAY.map((d) => (
                <div
                  key={d.day}
                  className="py-3 flex items-center justify-between text-sm"
                >
                  <span className="font-medium text-slate-800 w-16">
                    {isUr ? d.dayUr : d.day}
                  </span>
                  <span className="text-slate-500">
                    {isUr ? d.labelUr : d.label}
                  </span>
                  <span className="font-mono tabular-nums text-slate-800">
                    {d.high}° / {d.low}°
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>

        {/* Discreet Entry Points hidden inside normal weather advisory footer */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900">
              {isUr
                ? "موسمیاتی اور فضائی صحت کا خلاصہ"
                : "Daily Air Quality & UV Index"}
            </h2>
            <p className="text-sm text-slate-600">
              {isUr
                ? "آج UV انڈیکس معتدل (4) ہے۔ صبح اور شام کے اوقات میں ہلکی خنکی متوقع ہے۔"
                : "UV index is moderate (4) today. Comfortable evening conditions expected across plains."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onUnlockSafeVoice(true)}
              className="min-h-[44px] px-4 py-2 text-sm text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              {isUr ? "تفصیلی UV اور پولن ایڈوائزری" : "Extended UV & Pollen Advisory"}
            </button>
            <button
              type="button"
              onClick={() => onUnlockSafeVoice(false)}
              className="min-h-[44px] px-4 py-2 text-sm text-slate-500 hover:text-slate-800 underline underline-offset-4 whitespace-nowrap"
            >
              {isUr ? "موسم موڈ بند کریں" : "Return to standard view"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
