import {
  AlertCircle,
  BarChart3,
  Bot,
  FileText,
  Lock,
  LogOut,
  MessageSquarePlus,
  Shield,
  Volume2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
} from "../i18n/translations.ts";
import type {
  CaseStatus,
  Language,
  OrgStats,
  ReportCategory,
  ReportRecord,
  StaffUser,
  UrgencyLevel,
} from "../types/safeVoice.ts";

type StaffReportItem = Omit<ReportRecord, "trackingCodeHash">;

interface StaffDashboardProps {
  lang: Language;
}

const URGENCY_STYLES: Record<UrgencyLevel, string> = {
  emergency: "text-[#9a3412] bg-[#fdf6f3] border-[#f2d6c9]",
  urgent: "text-amber-900 bg-amber-50 border-amber-200",
  support: "text-[#1e4d43] bg-[#eef4f3] border-[#cde0db]",
};

export function StaffDashboard({ lang }: StaffDashboardProps) {
  const [token, setToken] = useState<string | null>(null);
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);
  const [demoAccounts, setDemoAccounts] = useState<StaffUser[]>([]);

  // Login & Passcode status state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [passcodeStatus, setPasscodeStatus] = useState<{
    envConfigured: boolean;
    passcodeClaimed: boolean;
  }>({ envConfigured: false, passcodeClaimed: false });
  const [setupPasscode, setSetupPasscode] = useState("");
  const [setupSuccessMsg, setSetupSuccessMsg] = useState("");

  // Dashboard tabs & data
  const [activeTab, setActiveTab] = useState<"cases" | "stats">("cases");
  const [cases, setCases] = useState<StaffReportItem[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [stats, setStats] = useState<OrgStats | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Filters
  const [urgencyFilter, setUrgencyFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Case Detail edits
  const [noteInput, setNoteInput] = useState("");
  const [publicMsgInput, setPublicMsgInput] = useState("");
  const [savingAction, setSavingAction] = useState(false);
  const [actionFeedback, setActionFeedback] = useState("");

  useEffect(() => {
    fetch("/api/auth/demo-accounts")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.accounts)) {
          setDemoAccounts(data.accounts);
          if (data.accounts[0]?.email) {
            setEmail((prev) => prev || data.accounts[0].email);
          }
        }
      })
      .catch(() => {});

    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((st) => {
        if (typeof st.envConfigured === "boolean") {
          setPasscodeStatus(st);
        }
      })
      .catch(() => {});
  }, []);

  const loadOrgData = useCallback(
    async (authToken: string) => {
      setLoadingData(true);
      try {
        const params = new URLSearchParams();
        if (urgencyFilter !== "all") params.set("urgency", urgencyFilter);
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (categoryFilter !== "all") params.set("category", categoryFilter);

        const [casesRes, statsRes] = await Promise.all([
          fetch(`/api/org/cases?${params.toString()}`, {
            headers: { Authorization: `Bearer ${authToken}` },
          }),
          fetch("/api/org/stats", {
            headers: { Authorization: `Bearer ${authToken}` },
          }),
        ]);

        if (casesRes.status === 401 || statsRes.status === 401) {
          setToken(null);
          setStaffUser(null);
          return;
        }

        const casesJson = await casesRes.json();
        const statsJson = await statsRes.json();

        const loadedCases = (casesJson.cases ?? []) as StaffReportItem[];
        setCases(loadedCases);
        setStats((statsJson.stats ?? null) as OrgStats | null);

        setSelectedCaseId((prev) => {
          if (prev && loadedCases.some((c) => c.id === prev)) return prev;
          return loadedCases[0]?.id ?? null;
        });
      } catch {
        // Keep current view
      } finally {
        setLoadingData(false);
      }
    },
    [urgencyFilter, statusFilter, categoryFilter]
  );

  useEffect(() => {
    if (token) {
      loadOrgData(token);
    }
  }, [token, loadOrgData]);

  const selectedCase = cases.find((c) => c.id === selectedCaseId) ?? null;

  useEffect(() => {
    setPublicMsgInput(selectedCase?.publicUpdateMessage ?? "");
    setActionFeedback("");
  }, [selectedCase?.id, selectedCase?.publicUpdateMessage]);

  async function handleDemoLogin(organizationId: string) {
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/demo-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Sign-in failed.");
        return;
      }
      setToken(data.token);
      setStaffUser(data.user);
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid credentials.");
        return;
      }
      setToken(data.token);
      setStaffUser(data.user);
      setPassword("");
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSetupPasscode(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setSetupSuccessMsg("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/setup-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: setupPasscode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Could not set passcode.");
        return;
      }
      setPasscodeStatus((prev) => ({ ...prev, passcodeClaimed: true }));
      setPassword(setupPasscode.trim());
      setSetupPasscode("");
      setSetupSuccessMsg(
        "Staff passcode saved on server. You can now sign in below."
      );
    } catch {
      setAuthError("Network error while setting passcode.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleUpdateCase(updates: {
    status?: CaseStatus;
    urgency?: UrgencyLevel;
    publicUpdateMessage?: string;
  }) {
    if (!token || !selectedCase) return;
    setSavingAction(true);
    setActionFeedback("");
    try {
      const res = await fetch(`/api/org/cases/${selectedCase.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (res.ok && data.caseRecord) {
        setCases((prev) =>
          prev.map((c) => (c.id === selectedCase.id ? data.caseRecord : c))
        );
        setActionFeedback("Saved.");
        // Refresh counts
        fetch("/api/org/stats", {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((r) => r.json())
          .then((s) => {
            if (s.stats) setStats(s.stats);
          })
          .catch(() => {});
      } else {
        setActionFeedback(data.error || "Could not update case.");
      }
    } catch {
      setActionFeedback("Network error while saving.");
    } finally {
      setSavingAction(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !selectedCase || !noteInput.trim()) return;
    setSavingAction(true);
    try {
      const res = await fetch(`/api/org/cases/${selectedCase.id}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: noteInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.caseRecord) {
        setCases((prev) =>
          prev.map((c) => (c.id === selectedCase.id ? data.caseRecord : c))
        );
        setNoteInput("");
      }
    } finally {
      setSavingAction(false);
    }
  }

  function handleSignOut() {
    setToken(null);
    setStaffUser(null);
    setCases([]);
    setStats(null);
    setSelectedCaseId(null);
  }

  // Unauthenticated Login View
  if (!token || !staffUser) {
    return (
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#1e5f74]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span className="text-sm font-medium">
                Partner Organization Portal
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Sample Organization Sign-In
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Each organization staff member only sees cases routed to their
              organization (server-enforced row-level access). Select a sample
              organization below to explore the demo immediately.
            </p>
          </div>

          <div className="space-y-3">
            {demoAccounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                disabled={authLoading}
                onClick={() => handleDemoLogin(acc.organizationId)}
                className="w-full min-h-[64px] p-4 bg-[#f7f9fa] hover:bg-[#edf4f7] border border-slate-200 hover:border-[#1e5f74] rounded-2xl text-start transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <p className="font-semibold text-slate-900 text-sm sm:text-base">
                    {acc.organizationName}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {acc.name} · {acc.role}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#1e5f74] whitespace-nowrap shrink-0">
                  Sign in →
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
          {!passcodeStatus.envConfigured && !passcodeStatus.passcodeClaimed && (
            <form
              onSubmit={handleSetupPasscode}
              className="p-4 bg-[#f4f8f8] border border-slate-200 rounded-2xl space-y-3"
            >
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-slate-900">
                  Set Initial Staff Passcode
                </h2>
                <p className="text-xs text-slate-600">
                  STAFF_ACCESS_PASSCODE is not set in Settings &gt; Secrets yet.
                  Set a staff passcode here for this session (or add{" "}
                  <span className="font-mono">STAFF_ACCESS_PASSCODE</span> in
                  Secrets).
                </p>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={setupPasscode}
                  onChange={(e) => setSetupPasscode(e.target.value)}
                  placeholder="Enter new passcode (6+ chars)"
                  minLength={6}
                  required
                  className="flex-1 min-h-[40px] px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="min-h-[40px] px-3.5 py-1.5 bg-[#1e5f74] hover:bg-[#174c5d] text-white text-xs font-medium rounded-xl whitespace-nowrap cursor-pointer"
                >
                  Save passcode
                </button>
              </div>
            </form>
          )}

          {setupSuccessMsg && (
            <p className="text-xs font-medium text-[#2e6f5e]">
              {setupSuccessMsg}
            </p>
          )}

          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              Staff Email Login
            </h2>
            <p className="text-xs text-slate-500">
              Sign in with a staff email and your configured{" "}
              <span className="font-mono">STAFF_ACCESS_PASSCODE</span>.
            </p>
          </div>

          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="staff-email"
                className="block text-xs font-medium text-slate-700"
              >
                Staff Email
              </label>
              <select
                id="staff-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white"
              >
                {demoAccounts.map((acc) => (
                  <option key={acc.id} value={acc.email}>
                    {acc.email} ({acc.organizationName})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="staff-passcode"
                className="block text-xs font-medium text-slate-700"
              >
                Access Passcode
              </label>
              <input
                id="staff-passcode"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[46px] px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-xl transition-colors cursor-pointer"
            >
              Sign in with Passcode
            </button>
          </form>
        </section>
      </div>
    );
  }

  // Authenticated Organization Workspace
  return (
    <div className="space-y-5" dir="ltr">
      {/* Organization Header Bar */}
      <header className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#2e6f5e]">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Row-Level Access Active · Scoped to Organization</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            {staffUser.organizationName}
          </h1>
          <p className="text-xs text-slate-500">
            Signed in as {staffUser.name} ({staffUser.role})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab("cases")}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === "cases"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cases ({stats?.totalCases ?? cases.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("stats")}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === "stats"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Stats</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[40px] px-3.5 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Switch Org / Sign Out</span>
          </button>
        </div>
      </header>

      {activeTab === "stats" ? (
        /* Counts-Only Stats View */
        <section className="space-y-5">
          {!stats ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              Loading organization counts...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Total Assigned Cases</p>
                  <p className="text-3xl font-bold tabular-nums text-slate-900 mt-1">
                    {stats.totalCases}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Needs Human Review</p>
                  <p className="text-3xl font-bold tabular-nums text-[#9a3412] mt-1">
                    {stats.needsHumanReviewCount}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Emergency Urgency</p>
                  <p className="text-3xl font-bold tabular-nums text-[#9a3412] mt-1">
                    {stats.byUrgency.emergency}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Open (Non-Closed)</p>
                  <p className="text-3xl font-bold tabular-nums text-[#1e5f74] mt-1">
                    {stats.totalCases - stats.byStatus.closed}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Counts by Urgency
                  </h2>
                  <div className="divide-y divide-slate-100 text-sm">
                    {(["emergency", "urgent", "support"] as UrgencyLevel[]).map(
                      (u) => (
                        <div
                          key={u}
                          className="py-2.5 flex items-center justify-between"
                        >
                          <span className="text-slate-600">
                            {URGENCY_LABELS.en[u]}
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-slate-900">
                            {stats.byUrgency[u]}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Counts by Status
                  </h2>
                  <div className="divide-y divide-slate-100 text-sm">
                    {(
                      [
                        "new",
                        "under_review",
                        "in_contact",
                        "referred",
                        "closed",
                      ] as CaseStatus[]
                    ).map((st) => (
                      <div
                        key={st}
                        className="py-2.5 flex items-center justify-between"
                      >
                        <span className="text-slate-600">
                          {STATUS_LABELS.en[st]}
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-slate-900">
                          {stats.byStatus[st]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Counts by Category
                  </h2>
                  <div className="divide-y divide-slate-100 text-sm">
                    {(
                      [
                        "domestic_violence",
                        "child_abuse",
                        "legal_question",
                        "other",
                      ] as ReportCategory[]
                    ).map((cat) => (
                      <div
                        key={cat}
                        className="py-2.5 flex items-center justify-between"
                      >
                        <span className="text-slate-600">
                          {CATEGORY_LABELS.en[cat]}
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-slate-900">
                          {stats.byCategory[cat]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      ) : (
        /* Case List & Detail Split Workspace */
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by urgency"
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white"
            >
              <option value="all">All Urgencies</option>
              <option value="emergency">Emergency</option>
              <option value="urgent">Urgent</option>
              <option value="support">Support</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="under_review">Under Review</option>
              <option value="in_contact">In Contact</option>
              <option value="referred">Referred</option>
              <option value="closed">Closed</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white"
            >
              <option value="all">All Categories</option>
              <option value="domestic_violence">Domestic Violence</option>
              <option value="child_abuse">Child Abuse</option>
              <option value="legal_question">Legal Question</option>
              <option value="other">Other</option>
            </select>

            {(urgencyFilter !== "all" ||
              statusFilter !== "all" ||
              categoryFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setUrgencyFilter("all");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                }}
                className="min-h-[40px] px-3 text-xs font-medium text-[#1e5f74] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Master-Detail Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Case List */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
              {loadingData ? (
                <div className="p-6 text-sm text-slate-500">
                  Loading assigned cases...
                </div>
              ) : cases.length === 0 ? (
                <div className="p-6 text-sm text-slate-500">
                  No cases match the current filters for this organization.
                </div>
              ) : (
                cases.map((item) => {
                  const selected = item.id === selectedCaseId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedCaseId(item.id)}
                      className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1.5 ${
                        selected ? "bg-[#edf4f7]" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {item.id}
                          {item.isSample ? " · SAMPLE" : ""}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                            URGENCY_STYLES[item.urgency]
                          }`}
                        >
                          {URGENCY_LABELS.en[item.urgency]}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-slate-900 line-clamp-2">
                        {item.aiTriage.summary}
                      </p>

                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                        <span>{CATEGORY_LABELS.en[item.finalCategory]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.city}</span>
                        <span aria-hidden="true">·</span>
                        <span>{STATUS_LABELS.en[item.status]}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Case Detail */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              {!selectedCase ? (
                <p className="text-sm text-slate-500">
                  Select a case from the list to inspect details and update its
                  status.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                        <span>{selectedCase.id}</span>
                        {selectedCase.isSample && <span>· SAMPLE REPORT</span>}
                        {selectedCase.submittedViaChildMode && (
                          <span>· CHILD MODE</span>
                        )}
                      </div>
                      <h2 className="text-xl font-bold text-slate-900 mt-1">
                        {CATEGORY_LABELS[lang === "ur" ? "en" : "en"][
                          selectedCase.finalCategory
                        ]}{" "}
                        — {selectedCase.city}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Area: {selectedCase.areaTown} · Preferred language:{" "}
                        {selectedCase.preferredLanguage} · Submitted{" "}
                        <span className="tabular-nums">
                          {new Date(selectedCase.createdAt).toLocaleString()}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* AI Triage Summary (AI Suggests, Human Decides) */}
                  <div className="bg-[#f4f8f8] border border-slate-200 rounded-2xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1e5f74]">
                        <Bot className="w-4 h-4" aria-hidden="true" />
                        <span>
                          AI Triage Suggestion (Human staff always decides)
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-600">
                        Confidence:{" "}
                        {Math.round(selectedCase.aiTriage.confidence * 100)}%
                      </span>
                    </div>

                    <p className="text-sm text-slate-800 leading-relaxed">
                      {selectedCase.aiTriage.summary}
                    </p>

                    <div className="text-xs text-slate-600 flex flex-wrap gap-3 pt-1">
                      <span>
                        AI urgency:{" "}
                        <strong className="text-slate-900">
                          {selectedCase.aiTriage.urgency}
                        </strong>
                      </span>
                      <span>
                        Keyword rule:{" "}
                        <strong className="text-slate-900">
                          {selectedCase.aiTriage.ruleUrgency}
                        </strong>
                      </span>
                      <span>
                        Needs human now:{" "}
                        <strong className="text-slate-900">
                          {selectedCase.aiTriage.needs_human_now ? "Yes" : "No"}
                        </strong>
                      </span>
                    </div>

                    {selectedCase.aiTriage.ruleMatchedKeywords.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-[#9a3412] pt-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Rule escalation triggers:{" "}
                          {selectedCase.aiTriage.ruleMatchedKeywords.join(", ")}
                        </span>
                      </div>
                    )}

                    {selectedCase.aiTriage.aiStatus ===
                      "fallback_human_review" && (
                      <p className="text-xs font-medium text-amber-900">
                        AI unavailable — automatically flagged as Urgent for
                        human review.
                      </p>
                    )}
                  </div>

                  {/* Full Anonymized Report Description */}
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-slate-500">
                      Anonymized Report Description
                    </h3>
                    <p className="text-sm text-slate-800 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-4">
                      {selectedCase.description}
                    </p>
                  </div>

                  {/* Voice Note Playback & AI Transcript */}
                  {selectedCase.voiceNote && (
                    <div className="bg-[#f4f8f8] border border-slate-200 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#1e5f74]">
                        <span className="inline-flex items-center gap-1.5">
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          <span>Attached Voice Note</span>
                        </span>
                        <span className="font-mono tabular-nums text-slate-600">
                          {Math.floor(selectedCase.voiceNote.durationSec / 60)}:
                          {String(
                            selectedCase.voiceNote.durationSec % 60
                          ).padStart(2, "0")}
                        </span>
                      </div>
                      <audio
                        controls
                        className="w-full h-11"
                        src={`data:${selectedCase.voiceNote.mimeType};base64,${selectedCase.voiceNote.dataBase64}`}
                      />
                      {selectedCase.voiceNote.transcript ? (
                        <div className="text-xs text-slate-700 bg-white border border-slate-200 rounded-xl p-3 space-y-1">
                          <span className="font-semibold text-slate-500 block">
                            Automatic Voice Transcript:
                          </span>
                          <p className="leading-relaxed text-sm text-slate-800">
                            {selectedCase.voiceNote.transcript}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-amber-900">
                          Transcript unavailable — please listen to the audio
                          recording directly.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Editable Urgency & Status Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-slate-600">
                        Case Urgency (Editable)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(
                          ["emergency", "urgent", "support"] as UrgencyLevel[]
                        ).map((u) => (
                          <button
                            key={u}
                            type="button"
                            disabled={savingAction}
                            onClick={() => handleUpdateCase({ urgency: u })}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                              selectedCase.urgency === u
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            {URGENCY_LABELS.en[u]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-slate-600">
                        Case Status
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            "new",
                            "under_review",
                            "in_contact",
                            "referred",
                            "closed",
                          ] as CaseStatus[]
                        ).map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={savingAction}
                            onClick={() => handleUpdateCase({ status: st })}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                              selectedCase.status === st
                                ? "bg-[#1e5f74] text-white border-[#1e5f74]"
                                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                            }`}
                          >
                            {STATUS_LABELS.en[st]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Public Update Message for Tracking Code View */}
                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    <label
                      htmlFor="public-update-msg"
                      className="block text-xs font-semibold text-slate-600"
                    >
                      Safe Public Status Note (Visible via Reporter Tracking
                      Code)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id="public-update-msg"
                        type="text"
                        value={publicMsgInput}
                        onChange={(e) => setPublicMsgInput(e.target.value)}
                        className="flex-1 min-h-[42px] px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                      />
                      <button
                        type="button"
                        disabled={savingAction}
                        onClick={() =>
                          handleUpdateCase({
                            publicUpdateMessage: publicMsgInput,
                          })
                        }
                        className="min-h-[42px] px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-xl whitespace-nowrap cursor-pointer"
                      >
                        Update message
                      </button>
                    </div>
                    {actionFeedback && (
                      <p className="text-xs text-[#2e6f5e]">{actionFeedback}</p>
                    )}
                  </div>

                  {/* Internal Staff Notes */}
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <h3 className="text-xs font-semibold text-slate-600">
                      Internal Staff Notes ({selectedCase.notes.length})
                    </h3>

                    <form onSubmit={handleAddNote} className="flex gap-2">
                      <input
                        type="text"
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder="Add an internal case coordination note..."
                        className="flex-1 min-h-[42px] px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                      />
                      <button
                        type="submit"
                        disabled={savingAction || !noteInput.trim()}
                        className="min-h-[42px] px-4 py-2 bg-[#2e6f5e] hover:bg-[#24594b] disabled:opacity-50 text-white text-xs font-medium rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add note</span>
                      </button>
                    </form>

                    {selectedCase.notes.length > 0 && (
                      <div className="space-y-2">
                        {selectedCase.notes.map((n) => (
                          <div
                            key={n.id}
                            className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between text-slate-500">
                              <span className="font-semibold text-slate-700">
                                {n.authorName}
                              </span>
                              <span className="tabular-nums">
                                {new Date(n.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-slate-800 leading-relaxed">
                              {n.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
