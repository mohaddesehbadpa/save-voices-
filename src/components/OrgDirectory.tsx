import { Building2, Clock, Globe, MapPin, PhoneCall } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { UI_COPY } from "../i18n/translations.ts";
import type {
  Language,
  Organization,
  OrganizationType,
} from "../types/safeVoice.ts";

interface OrgDirectoryProps {
  lang: Language;
}

const ORG_TYPE_LABELS: Record<Language, Record<OrganizationType, string>> = {
  en: {
    child_protection: "Child Protection",
    womens_shelter: "Women's Shelter",
    legal_aid: "Legal Aid",
    general_queue: "General Support & Routing",
  },
  ur: {
    child_protection: "بچوں کا تحفظ",
    womens_shelter: "خواتین کی پناہ گاہ",
    legal_aid: "مفت قانونی امداد",
    general_queue: "قومی رابطہ و رہنمائی",
  },
};

export function OrgDirectory({ lang }: OrgDirectoryProps) {
  const t = UI_COPY[lang];
  const isUr = lang === "ur";

  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");

  useEffect(() => {
    let active = true;
    fetch("/api/organizations")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data.organizations)) {
          setOrgs(data.organizations);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allCities = useMemo(() => {
    const set = new Set<string>();
    orgs.forEach((o) =>
      o.cities.forEach((c) => {
        if (c !== "All") set.add(c);
      })
    );
    return Array.from(set).sort();
  }, [orgs]);

  const filteredOrgs = useMemo(() => {
    return orgs.filter((o) => {
      if (typeFilter !== "all" && o.type !== typeFilter) return false;
      if (
        cityFilter !== "all" &&
        !o.cities.includes(cityFilter) &&
        !o.cities.includes("All")
      ) {
        return false;
      }
      return true;
    });
  }, [orgs, typeFilter, cityFilter]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#1e5f74]">
            <Building2 className="w-5 h-5" aria-hidden="true" />
            <span className="text-sm font-medium">{t.nav.directory}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.directory.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            {t.directory.subtitle}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="flex flex-wrap gap-2">
            {(
              [
                "all",
                "child_protection",
                "womens_shelter",
                "legal_aid",
                "general_queue",
              ] as const
            ).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === type
                    ? "bg-[#1e5f74] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {type === "all"
                  ? t.directory.allTypes
                  : ORG_TYPE_LABELS[lang][type]}
              </button>
            ))}
          </div>

          <select
            aria-label={t.directory.citiesCovered}
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="min-h-[42px] px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 sm:ms-auto"
          >
            <option value="all">{t.directory.allCities}</option>
            {allCities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-56 bg-white border border-slate-200 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredOrgs.map((org) => (
            <article
              key={org.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#2e6f5e]">
                  {ORG_TYPE_LABELS[lang][org.type]}
                </p>
                <h2 className="text-xl font-semibold text-slate-900">
                  {isUr ? org.nameUr : org.name}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isUr ? org.descriptionUr : org.description}
                </p>

                <ul className="space-y-1.5 text-sm text-slate-700 pt-1">
                  {(isUr ? org.servicesUr : org.services).map((svc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#1e5f74]">
                        •
                      </span>
                      <span>{svc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-slate-600">
                <div className="flex items-center gap-2 text-slate-900 font-medium">
                  <PhoneCall className="w-4 h-4 text-[#1e5f74] shrink-0" aria-hidden="true" />
                  <span>{t.directory.helpline}: </span>
                  <span className="font-mono">{org.helpline}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>{isUr ? org.hoursUr : org.hours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>
                    {org.cities.includes("All")
                      ? isUr
                        ? "پاکستان بھر میں"
                        : "Nationwide"
                      : org.cities.join(" · ")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>
                    {org.languages.includes("All")
                      ? isUr
                        ? "تمام مقامی زبانیں"
                        : "All major languages"
                      : org.languages.join(" · ")}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
