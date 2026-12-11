import { BookOpen, Phone } from "lucide-react";
import { RIGHTS_ARTICLES, UI_COPY } from "../i18n/translations.ts";
import type { Language } from "../types/safeVoice.ts";

interface RightsGuideProps {
  lang: Language;
}

export function RightsGuide({ lang }: RightsGuideProps) {
  const t = UI_COPY[lang];
  const articles = RIGHTS_ARTICLES[lang];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-2">
        <div className="flex items-center gap-2.5 text-[#2e6f5e]">
          <BookOpen className="w-5 h-5" aria-hidden="true" />
          <span className="text-sm font-medium">{t.nav.rights}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {t.rights.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
          {t.rights.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {articles.map((article, index) => (
          <article
            key={article.id}
            className={`bg-white border border-slate-200 rounded-2xl p-6 space-y-4 flex flex-col justify-between ${
              index === articles.length - 1 ? "md:col-span-2" : ""
            }`}
          >
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#1e5f74]">
                0{index + 1}. {article.lawName}
              </p>
              <h2 className="text-xl font-semibold text-slate-900 leading-snug">
                {article.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {article.summary}
              </p>

              <ul className="space-y-2 pt-1 text-sm text-slate-700">
                {article.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="text-[#2e6f5e] font-bold leading-5"
                    >
                      •
                    </span>
                    <span className="leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-800">
              <Phone className="w-4 h-4 text-[#1e5f74] shrink-0" aria-hidden="true" />
              <span>{article.helplineNote}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
