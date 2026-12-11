import { CheckCircle2, Clock, Search } from "lucide-react";
import { useState } from "react";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  UI_COPY,
  URGENCY_LABELS,
} from "../i18n/translations.ts";
import type {
  CaseStatus,
  Language,
  TrackCaseResponse,
} from "../types/safeVoice.ts";

interface TrackCaseProps {
  lang: Language;
}

const ORDERED_STATUSES: CaseStatus[] = [
  "new",
  "under_review",
  "in_contact",
  "referred",
  "closed",
];

export function TrackCase({ lang }: TrackCaseProps) {
  const t = UI_COPY[lang];
  const isUr = lang === "ur";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackCaseResponse | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      const res = await fetch("/api/reports/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = (await res.json()) as TrackCaseResponse;
      setResult(data);
    } catch {
      setResult({ found: false });
    } finally {
      setLoading(false);
    }
  }

  const currentIdx = result?.caseSummary
    ? ORDERED_STATUSES.indexOf(result.caseSummary.status)
    : -1;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.track.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            {t.track.subtitle}
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="flex flex-col sm:flex-row gap-3 items-stretch"
        >
          <div className="flex-1">
            <label htmlFor="tracking-code-input" className="sr-only">
              {t.track.inputLabel}
            </label>
            <input
              id="tracking-code-input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={t.track.inputPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="w-full min-h-[52px] px-4 py-3 bg-white border border-slate-300 rounded-2xl font-mono text-base tracking-wide text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="min-h-[52px] px-6 py-3 bg-[#1e5f74] hover:bg-[#174c5d] disabled:opacity-50 text-white font-semibold text-base rounded-2xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{loading ? t.track.checkingBtn : t.track.checkBtn}</span>
          </button>
        </form>

        <p className="text-xs text-slate-500">{t.track.sampleHint}</p>

        {/* Wrong code shows nothing except neutral notice */}
        {result && !result.found && (
          <div className="border-t border-slate-100 pt-5 text-sm text-slate-600">
            {t.track.notFound}
          </div>
        )}

        {/* Matched Case Status View */}
        {result?.found && result.caseSummary && (
          <div className="border-t border-slate-100 pt-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {t.track.statusHeading}
                </p>
                <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                  {STATUS_LABELS[lang][result.caseSummary.status]}
                </h2>
              </div>
              <div className="text-sm text-slate-600">
                <span>{URGENCY_LABELS[lang][result.caseSummary.urgency]}</span>
              </div>
            </div>

            {/* 5-Stage Progress Steps */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {ORDERED_STATUSES.map((st, idx) => {
                const completedOrCurrent = idx <= currentIdx;
                const isCurrent = idx === currentIdx;
                return (
                  <div
                    key={st}
                    className={`p-3 rounded-xl border text-xs sm:text-sm flex items-center gap-2 ${
                      isCurrent
                        ? "bg-[#edf4f7] border-[#1e5f74] text-[#143d4b] font-semibold"
                        : completedOrCurrent
                        ? "bg-[#eef4f3] border-[#cde0db] text-[#1e4d43]"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    {completedOrCurrent ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="leading-tight">
                      {STATUS_LABELS[lang][st]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Safe Update Message */}
            {result.caseSummary.publicUpdateMessage && (
              <div className="bg-[#f4f8f8] border border-slate-200 rounded-2xl p-5 space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">
                  {t.track.messageFromOrg}
                </p>
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                  {result.caseSummary.publicUpdateMessage}
                </p>
              </div>
            )}

            {/* Metadata (Clean Unboxed Text) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm pt-2">
              <div>
                <p className="text-xs text-slate-500">{t.track.assignedTo}</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {isUr
                    ? result.caseSummary.assignedOrgNameUr
                    : result.caseSummary.assignedOrgName}
                </p>
                <p className="font-mono text-xs text-slate-600 mt-0.5">
                  {result.caseSummary.assignedOrgHelpline}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.track.updatedLabel}</p>
                <p className="font-medium text-slate-900 tabular-nums mt-0.5">
                  {new Date(result.caseSummary.updatedAt).toLocaleDateString(
                    isUr ? "ur-PK" : "en-PK",
                    {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
