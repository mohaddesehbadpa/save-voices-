import {
  AlertTriangle,
  Check,
  Copy,
  HeartHandshake,
  HelpCircle,
  Home as HomeIcon,
  Mic,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CATEGORY_LABELS,
  PAKISTAN_CITIES,
  PREFERRED_LANGUAGES,
  UI_COPY,
} from "../i18n/translations.ts";
import type { Language, ReportCategory, UrgencyLevel } from "../types/safeVoice.ts";
import type { AppRoute } from "./PublicHome.tsx";

interface ReportFormProps {
  lang: Language;
  initialChildMode?: boolean;
  onNavigate: (route: AppRoute) => void;
}

interface SubmitSuccessState {
  trackingCode: string;
  urgency: UrgencyLevel;
  assignedOrg: {
    id: string;
    name: string;
    nameUr: string;
    type: string;
    helpline: string;
  };
}

export function ReportForm({
  lang,
  initialChildMode = false,
  onNavigate,
}: ReportFormProps) {
  const t = UI_COPY[lang];
  const isUr = lang === "ur";

  const [childMode, setChildMode] = useState(initialChildMode);
  const [category, setCategory] = useState<ReportCategory>("domestic_violence");
  const [childDangerNow, setChildDangerNow] = useState<boolean>(false);
  const [city, setCity] = useState("Lahore");
  const [areaTown, setAreaTown] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState(
    isUr ? "Urdu" : "English"
  );
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successData, setSuccessData] = useState<SubmitSuccessState | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  // Voice note recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [audioMimeType, setAudioMimeType] = useState<string>("audio/webm");
  const [micError, setMicError] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  function clearVoiceNote() {
    if (audioPreviewUrl) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    setAudioPreviewUrl(null);
    setAudioBase64(null);
    setRecordingSec(0);
    setMicError("");
  }

  function stopVoiceRecording() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  async function startVoiceRecording() {
    setMicError("");
    setErrorMsg("");
    clearVoiceNote();

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(t.report.voiceMicDenied);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      setRecordingSec(0);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || preferredMime || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        const url = URL.createObjectURL(blob);
        setAudioMimeType(mime);
        setAudioPreviewUrl(url);

        const reader = new FileReader();
        reader.onloadend = () => {
          const result = typeof reader.result === "string" ? reader.result : "";
          const base64Part = result.includes(",")
            ? result.split(",")[1] ?? ""
            : result;
          setAudioBase64(base64Part || null);
        };
        reader.readAsDataURL(blob);

        stream.getTracks().forEach((tr) => tr.stop());
        mediaStreamRef.current = null;
      };

      recorder.start(250);
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        setRecordingSec((prev) => {
          if (prev + 1 >= 90) {
            stopVoiceRecording();
            return 90;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setMicError(t.report.voiceMicDenied);
      setIsRecording(false);
    }
  }

  const categoryOptions: {
    value: ReportCategory;
    label: string;
    childLabel: string;
    icon: typeof HomeIcon;
  }[] = [
    {
      value: "domestic_violence",
      label: CATEGORY_LABELS[lang].domestic_violence,
      childLabel: isUr
        ? "گھر میں کوئی تکلیف دے رہا ہے یا ڈرا رہا ہے"
        : "Someone at home is hurting or scaring me",
      icon: HomeIcon,
    },
    {
      value: "child_abuse",
      label: CATEGORY_LABELS[lang].child_abuse,
      childLabel: isUr
        ? "کوئی بڑا بچے کو نقصان پہنچا رہا ہے"
        : "An adult is hurting or scaring a child",
      icon: ShieldAlert,
    },
    {
      value: "legal_question",
      label: CATEGORY_LABELS[lang].legal_question,
      childLabel: isUr
        ? "مجھے محفوظ مشورہ یا سوال پوچھنا ہے"
        : "I have a question and need safe advice",
      icon: Scale,
    },
    {
      value: "other",
      label: CATEGORY_LABELS[lang].other,
      childLabel: isUr
        ? "کچھ اور بات مجھے غیر محفوظ محسوس کرا رہی ہے"
        : "Something else makes me feel unsafe",
      icon: HelpCircle,
    },
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (isRecording) {
      stopVoiceRecording();
      return;
    }

    if (description.trim().length < 10 && !audioBase64) {
      setErrorMsg(
        isUr
          ? "براہِ کرم کم از کم چند الفاظ لکھیں یا آواز کا پیغام (وائس نوٹ) ریکارڈ کریں۔"
          : "Please share a few words (10+ characters) or record a voice note so a coordinator can understand how to help."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          city,
          areaTown: areaTown.trim(),
          preferredLanguage,
          description: description.trim(),
          audioBase64: audioBase64 ?? undefined,
          audioMimeType: audioBase64 ? audioMimeType : undefined,
          audioDurationSec: audioBase64 ? recordingSec : undefined,
          submittedViaChildMode: childMode,
          childDangerNow: childMode ? childDangerNow : false,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit report.");
        return;
      }

      setSuccessData(data as SubmitSuccessState);
      setDescription("");
      setAreaTown("");
      clearVoiceNote();
    } catch {
      setErrorMsg(
        isUr
          ? "نیٹ ورک کا مسئلہ ہے۔ براہِ کرم دوبارہ کوشش کریں یا 1099 پر کال کریں۔"
          : "Network issue. Please try again or call 1099 if urgent."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyCode() {
    if (!successData) return;
    try {
      await navigator.clipboard.writeText(successData.trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  if (successData) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3 text-[#2e6f5e]">
          <ShieldCheck className="w-7 h-7 shrink-0" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-slate-900">
            {t.report.successTitle}
          </h1>
        </div>

        {/* One-time Tracking Code Display */}
        <div className="bg-[#f4f8f8] border border-slate-200 rounded-2xl p-6 text-center space-y-4">
          <p className="text-xs font-medium text-slate-600">
            {isUr ? "آپ کا خفیہ ٹریکنگ کوڈ" : "Your One-Time Tracking Code"}
          </p>
          <div className="text-2xl sm:text-3xl font-mono font-semibold tracking-wider text-slate-900 select-all">
            {successData.trackingCode}
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="min-h-[44px] px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl text-sm font-medium text-slate-800 inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#2e6f5e]" aria-hidden="true" />
                <span>{t.report.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{t.report.copyCode}</span>
              </>
            )}
          </button>
        </div>

        {/* Save Warning */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-sm text-amber-950">
          <AlertTriangle
            className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="leading-relaxed font-medium">{t.report.saveCodeWarning}</p>
        </div>

        {/* Routing Summary */}
        <div className="border-t border-slate-100 pt-5 space-y-2 text-sm text-slate-700">
          <p>
            <span className="text-slate-500">{t.report.routedTo}: </span>
            <span className="font-semibold text-slate-900">
              {isUr
                ? successData.assignedOrg.nameUr
                : successData.assignedOrg.name}
            </span>
          </p>
          <p>
            <span className="text-slate-500">{t.report.helplineLabel}: </span>
            <span className="font-mono font-medium text-slate-900">
              {successData.assignedOrg.helpline}
            </span>
          </p>
          {successData.urgency === "emergency" && (
            <p className="text-[#9a3412] font-medium pt-1">
              {isUr
                ? "فوری خطرہ محسوس ہونے کی وجہ سے اس رپورٹ کو ہنگامی ترجیح دی گئی ہے۔ اگر ابھی خطرہ ہے تو براہِ کرم 15 یا 1122 پر کال کریں۔"
                : "Your report has been prioritized as Emergency. If someone is in immediate physical danger right now, please also call 15 or 1122."}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setSuccessData(null);
              onNavigate("track");
            }}
            className="min-h-[48px] px-5 py-3 bg-[#1e5f74] hover:bg-[#174c5d] text-white font-medium rounded-xl transition-colors cursor-pointer"
          >
            {t.report.trackNowBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              setSuccessData(null);
              onNavigate("home");
            }}
            className="min-h-[48px] px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-xl transition-colors cursor-pointer"
          >
            {t.report.clearBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header + Mode Switcher */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {t.report.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              {t.report.subtitle}
            </p>
          </div>

          {/* Standard vs Child-Friendly Toggle */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl shrink-0 self-start">
            <button
              type="button"
              onClick={() => setChildMode(false)}
              className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                !childMode
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.report.standardMode}
            </button>
            <button
              type="button"
              onClick={() => setChildMode(true)}
              className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                childMode
                  ? "bg-[#2e6f5e] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Smile className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.report.childMode}</span>
            </button>
          </div>
        </div>

        {childMode && (
          <div className="bg-[#eef4f3] border border-[#cde0db] rounded-2xl p-4 flex items-center gap-3 text-[#1e4d43]">
            <HeartHandshake className="w-6 h-6 shrink-0" aria-hidden="true" />
            <p className="text-base font-medium">{t.report.childGreeting}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Selection */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-slate-900">
              {t.report.typeLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categoryOptions.map((opt) => {
                const Icon = opt.icon;
                const active = category === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCategory(opt.value)}
                    className={`min-h-[56px] p-4 rounded-2xl border text-start transition-colors flex items-center gap-3.5 cursor-pointer ${
                      active
                        ? "bg-[#edf4f7] border-[#1e5f74] text-[#143d4b]"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? "bg-[#1e5f74] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-medium text-sm sm:text-base leading-snug">
                      {childMode ? opt.childLabel : opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Child-Friendly Immediate Danger Check */}
          {childMode && (
            <div className="space-y-2.5">
              <label className="block text-sm font-semibold text-slate-900">
                {t.report.childDangerQ}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setChildDangerNow(true)}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    childDangerNow
                      ? "bg-[#fdf6f3] border-[#9a3412] text-[#9a3412]"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {t.report.childDangerYes}
                </button>
                <button
                  type="button"
                  onClick={() => setChildDangerNow(false)}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    !childDangerNow
                      ? "bg-[#eef4f3] border-[#2e6f5e] text-[#1e4d43]"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {t.report.childDangerNo}
                </button>
                <button
                  type="button"
                  onClick={() => setChildDangerNow(false)}
                  className="min-h-[48px] px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer"
                >
                  {t.report.childDangerUnsure}
                </button>
              </div>
            </div>
          )}

          {/* Location (City + Area/Town only) & Preferred Language */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="report-city"
                className="block text-sm font-semibold text-slate-900"
              >
                {t.report.cityLabel}
              </label>
              <select
                id="report-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="report-area"
                className="block text-sm font-semibold text-slate-900"
              >
                {t.report.areaLabel}
              </label>
              <input
                id="report-area"
                type="text"
                value={areaTown}
                onChange={(e) => setAreaTown(e.target.value)}
                placeholder={t.report.areaPlaceholder}
                maxLength={120}
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="report-lang"
                className="block text-sm font-semibold text-slate-900"
              >
                {t.report.langLabel}
              </label>
              <select
                id="report-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full min-h-[48px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900"
              >
                {PREFERRED_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label
              htmlFor="report-description"
              className="block text-sm font-semibold text-slate-900"
            >
              {childMode ? t.report.childDescLabel : t.report.descLabel}
            </label>
            <textarea
              id="report-description"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                childMode
                  ? t.report.childDescPlaceholder
                  : t.report.descPlaceholder
              }
              maxLength={4000}
              required={!audioBase64}
              className="w-full p-4 bg-white border border-slate-300 rounded-2xl text-base text-slate-900 placeholder:text-slate-400 leading-relaxed"
            />
          </div>

          {/* Voice Note Recorder (Accessible for non-typists & children) */}
          <div className="bg-[#f4f8f8] border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Volume2 className="w-4 h-4 text-[#1e5f74]" aria-hidden="true" />
                <span>{t.report.voiceTitle}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t.report.voiceHint}
              </p>
            </div>

            {!isRecording && !audioPreviewUrl && (
              <button
                type="button"
                onClick={startVoiceRecording}
                className="min-h-[52px] px-5 py-3 bg-white border border-[#1e5f74] hover:bg-[#edf4f7] text-[#143d4b] font-semibold text-sm sm:text-base rounded-2xl inline-flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Mic className="w-5 h-5 text-[#1e5f74]" aria-hidden="true" />
                <span>{t.report.voiceRecordBtn}</span>
              </button>
            )}

            {isRecording && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={stopVoiceRecording}
                  className="min-h-[52px] px-5 py-3 bg-[#9a3412] hover:bg-[#7c2d12] text-white font-semibold text-sm sm:text-base rounded-2xl inline-flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>{t.report.voiceStopBtn}</span>
                </button>
                <span className="text-sm font-mono font-semibold tabular-nums text-[#9a3412]">
                  {t.report.voiceRecordingActive} {Math.floor(recordingSec / 60)}:
                  {String(recordingSec % 60).padStart(2, "0")} / 1:30
                </span>
              </div>
            )}

            {audioPreviewUrl && !isRecording && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#2e6f5e]">
                  <span>{t.report.voiceRecordedReady}</span>
                  <span className="font-mono tabular-nums">
                    {Math.floor(recordingSec / 60)}:
                    {String(recordingSec % 60).padStart(2, "0")}
                  </span>
                </div>
                <audio controls src={audioPreviewUrl} className="w-full h-11" />
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={startVoiceRecording}
                    className="min-h-[42px] px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-medium rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>{t.report.voiceReRecordBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearVoiceNote}
                    className="min-h-[42px] px-4 py-2 bg-white border border-slate-300 hover:bg-red-50 text-red-700 text-xs sm:text-sm font-medium rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>{t.report.voiceRemoveBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {micError && (
              <p className="text-xs text-[#9a3412] font-medium">{micError}</p>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <p className="text-xs text-slate-500 max-w-md leading-relaxed">
              {t.report.privacyNote}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[54px] px-8 py-3.5 bg-[#1e5f74] hover:bg-[#174c5d] disabled:opacity-60 text-white font-semibold text-base rounded-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {submitting ? t.report.submittingBtn : t.report.submitBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
