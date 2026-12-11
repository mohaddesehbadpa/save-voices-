import crypto from "node:crypto";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import express, { type NextFunction, type Request, type Response } from "express";
import type {
  CaseStatus,
  ReportCategory,
  ReportRecord,
  StaffUser,
  UrgencyLevel,
} from "../src/types/safeVoice.ts";
import {
  addNoteForOrganization,
  addReport,
  claimStaffPasscode,
  DEMO_ENABLED,
  findReportById,
  findReportByTrackingCode,
  generateTrackingCode,
  getOrganizationById,
  getPasscodeStatus,
  getReportsForOrganization,
  getStatsForOrganization,
  hashTrackingCode,
  listOrganizations,
  routeReportToOrganization,
  SAMPLE_STAFF_USERS,
  verifyStaffLogin,
  signStaffToken,
  updateReportForOrganization,
  verifyStaffToken,
} from "./store.ts";
import {
  higherUrgency,
  runAITriage,
  transcribeVoiceNote,
} from "./triage.ts";

interface AuthenticatedRequest extends Request {
  staff?: StaffUser;
}

const VALID_CATEGORIES: ReportCategory[] = [
  "domestic_violence",
  "child_abuse",
  "legal_question",
  "other",
];

const VALID_STATUSES: CaseStatus[] = [
  "new",
  "under_review",
  "in_contact",
  "referred",
  "closed",
];

const VALID_URGENCIES: UrgencyLevel[] = ["emergency", "urgent", "support"];

function sanitizeCaseForStaff(report: ReportRecord) {
  const { trackingCodeHash: _omitted, ...safeReport } = report;
  return safeReport;
}

function requireStaffAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const staff = verifyStaffToken(token);
  if (!staff) {
    res.status(401).json({ error: "Session expired or invalid." });
    return;
  }
  req.staff = staff;
  next();
}

// Wraps async route handlers so a database/network error becomes a clean 500
// instead of an unhandled rejection (Express 4 does not catch these itself).
const ah =
  (fn: (req: any, res: Response, next: NextFunction) => Promise<void> | void) =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);

export function createApiApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // needed so rate limits see the real client behind a proxy
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com"],
          imgSrc: ["'self'", "data:"],
          mediaSrc: ["'self'", "blob:", "data:"],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
        },
      },
      referrerPolicy: { policy: "no-referrer" },
    })
  );
  app.use(express.json({ limit: "4mb" }));

  // Rate limits (counters live in memory only and expire; nothing is written to disk).
  const limiter = (windowMin: number, max: number) =>
    rateLimit({
      windowMs: windowMin * 60_000,
      max,
      standardHeaders: true,
      legacyHeaders: false,
      // Behind Netlify the real client IP is in these headers; req.ip can be
      // undefined inside the serverless wrapper.
      keyGenerator: (req) =>
        (req.headers["x-nf-client-connection-ip"] as string | undefined) ||
        (req.headers["x-forwarded-for"] as string | undefined)
          ?.split(",")[0]
          ?.trim() ||
        req.ip ||
        "unknown",
      validate: false,
      message: { error: "Too many requests. Please wait and try again." },
    });
  app.use("/api/reports/track", limiter(15, 30));
  app.use("/api/auth/login", limiter(15, 8));
  const submitLimiter = limiter(60, 10); // new reports per hour per client
  app.use("/api/reports", (req, res, next) =>
    req.method === "POST" && req.path === "/" ? submitLimiter(req, res, next) : next()
  );
  app.use("/api", limiter(1, 120));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Public Organization Directory
  app.get("/api/organizations", (_req, res) => {
    res.json({ organizations: listOrganizations() });
  });

  // Public Anonymous Report Submission
  app.post("/api/reports", async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;

      const category = VALID_CATEGORIES.includes(body.category as ReportCategory)
        ? (body.category as ReportCategory)
        : "other";
      const city =
        typeof body.city === "string" ? body.city.trim().slice(0, 80) : "";
      const areaTown =
        typeof body.areaTown === "string"
          ? body.areaTown.trim().slice(0, 120)
          : "";
      const preferredLanguage =
        typeof body.preferredLanguage === "string" &&
        body.preferredLanguage.trim()
          ? body.preferredLanguage.trim().slice(0, 40)
          : "Urdu";
      const description =
        typeof body.description === "string"
          ? body.description.trim().slice(0, 4000)
          : "";
      const submittedViaChildMode = Boolean(body.submittedViaChildMode);
      const childDangerNow = Boolean(body.childDangerNow);

      const rawAudioBase64 =
        typeof body.audioBase64 === "string" ? body.audioBase64.trim() : "";
      const rawAudioMime =
        typeof body.audioMimeType === "string"
          ? body.audioMimeType.trim().slice(0, 80)
          : "audio/webm";
      const audioDurationSec = Math.max(
        0,
        Math.min(180, Math.round(Number(body.audioDurationSec) || 0))
      );

      const hasVoiceNote =
        rawAudioBase64.length > 0 &&
        rawAudioBase64.length <= 2_500_000 &&
        rawAudioMime.toLowerCase().startsWith("audio/");

      if (!city) {
        res.status(400).json({ error: "Please select a city or region." });
        return;
      }

      if (description.length < 10 && !hasVoiceNote) {
        res.status(400).json({
          error:
            "Please share a few words (at least 10 characters) or record a voice note.",
        });
        return;
      }

      // 1. If voice note attached, transcribe server-side with Gemini
      let voiceTranscript: string | null = null;
      if (hasVoiceNote) {
        voiceTranscript = await transcribeVoiceNote(
          rawAudioBase64,
          rawAudioMime
        );
      }

      // 2. Run server-side AI triage + rule-based emergency keyword check
      const triage = await runAITriage({
        reportedCategory: category,
        city,
        areaTown,
        preferredLanguage,
        description,
        voiceTranscript,
        hasVoiceNote,
        childDangerNow,
      });

      // If voice note could not be transcribed, ensure human review as urgent+
      if (hasVoiceNote && !voiceTranscript) {
        triage.finalUrgency = higherUrgency(triage.finalUrgency, "urgent");
        triage.needs_human_now = true;
      }

      // 3. Route to matching partner organization or General Review Queue
      const assignedOrg = routeReportToOrganization({
        category: triage.category,
        city,
        language: preferredLanguage,
      });

      // 4. Generate random tracking code & store ONLY its SHA-256 hash
      const trackingCode = generateTrackingCode();
      const trackingCodeHash = hashTrackingCode(trackingCode);
      const now = new Date().toISOString();
      const caseId = `CASE-${crypto.randomInt(1000, 10000)}-${crypto
        .randomBytes(2)
        .toString("hex")
        .toUpperCase()}`;

      const record: ReportRecord = {
        id: caseId,
        trackingCodeHash,
        isSample: false,
        submittedViaChildMode,
        reportedCategory: category,
        finalCategory: triage.category,
        city,
        areaTown: areaTown || "Area not specified",
        preferredLanguage,
        description:
          description ||
          "[Voice note submitted — listen to audio recording below]",
        ...(hasVoiceNote
          ? {
              voiceNote: {
                mimeType: rawAudioMime,
                dataBase64: rawAudioBase64,
                durationSec: audioDurationSec,
                ...(voiceTranscript ? { transcript: voiceTranscript } : {}),
              },
            }
          : {}),
        status: "new",
        urgency: triage.finalUrgency,
        assignedOrgId: assignedOrg.id,
        aiTriage: triage,
        publicUpdateMessage:
          triage.finalUrgency === "emergency"
            ? "Marked high priority. If you are in immediate physical danger, please call 15 or 1122 right away."
            : "Your report has been received safely and assigned for confidential review.",
        notes: [],
        createdAt: now,
        updatedAt: now,
      };

      await addReport(record);

      // Return plaintext trackingCode ONCE; never stored on server
      res.status(201).json({
        trackingCode,
        urgency: record.urgency,
        assignedOrg: {
          id: assignedOrg.id,
          name: assignedOrg.name,
          nameUr: assignedOrg.nameUr,
          type: assignedOrg.type,
          helpline: assignedOrg.helpline,
        },
      });
    } catch (err) {
      console.error("Error submitting report:", err);
      res.status(500).json({
        error: "Unable to save report right now. Please try again or call 1099.",
      });
    }
  });

  // Public Case Status Tracking (wrong code shows nothing)
  app.post("/api/reports/track", ah(async (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (code.length < 6) {
      res.json({ found: false });
      return;
    }

    const match = await findReportByTrackingCode(code);
    if (!match) {
      res.json({ found: false });
      return;
    }

    const org = getOrganizationById(match.assignedOrgId);

    res.json({
      found: true,
      caseSummary: {
        status: match.status,
        urgency: match.urgency,
        assignedOrgName: org?.name ?? "Save Voices Review Team",
        assignedOrgNameUr: org?.nameUr ?? "سیو وائسز ریویو ٹیم",
        assignedOrgHelpline: org?.helpline ?? "1099",
        publicUpdateMessage: match.publicUpdateMessage,
        createdAt: match.createdAt,
        updatedAt: match.updatedAt,
      },
    });
  }));

  // Staff Authentication (Demo Sample Orgs + Env/Claimed Passcode)
  app.get("/api/auth/demo-accounts", (_req, res) => {
    if (!DEMO_ENABLED) {
      res.status(404).json({ error: "Not found." });
      return;
    }
    res.json({ accounts: SAMPLE_STAFF_USERS });
  });

  app.get("/api/auth/status", (_req, res) => {
    res.json(getPasscodeStatus());
  });

  app.post("/api/auth/setup-passcode", (req, res) => {
    if (!DEMO_ENABLED) {
      res.status(404).json({ error: "Not found." });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const passcode =
      typeof body.passcode === "string" ? body.passcode.trim() : "";
    if (passcode.length < 6) {
      res
        .status(400)
        .json({ error: "Passcode must be at least 6 characters long." });
      return;
    }
    const ok = claimStaffPasscode(passcode);
    if (!ok) {
      res.status(409).json({
        error:
          "Staff passcode is already configured via Secrets or initial setup.",
      });
      return;
    }
    res.json({ ok: true });
  });

  app.post("/api/auth/demo-session", (req, res) => {
    if (!DEMO_ENABLED) {
      res.status(404).json({ error: "Not found." });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const organizationId =
      typeof body.organizationId === "string" ? body.organizationId.trim() : "";
    const staff = SAMPLE_STAFF_USERS.find(
      (u) => u.organizationId === organizationId
    );
    if (!staff) {
      res.status(404).json({ error: "Sample organization account not found." });
      return;
    }
    const token = signStaffToken(staff);
    res.json({ token, user: staff });
  });

  app.post("/api/auth/login", (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password =
      typeof body.password === "string" ? body.password.trim() : "";

    const staff = verifyStaffLogin(email, password);
    if (!staff) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const token = signStaffToken(staff);
    res.json({ token, user: staff });
  });

  // Protected Organization Dashboard Routes (Row-Level Security Enforced)
  app.get(
    "/api/org/cases",
    requireStaffAuth,
    ah(async (req: AuthenticatedRequest, res) => {
      const staff = req.staff!;
      let cases = await getReportsForOrganization(staff.organizationId);

      const urgencyFilter = req.query.urgency as string | undefined;
      const statusFilter = req.query.status as string | undefined;
      const categoryFilter = req.query.category as string | undefined;

      if (
        urgencyFilter &&
        VALID_URGENCIES.includes(urgencyFilter as UrgencyLevel)
      ) {
        cases = cases.filter((c) => c.urgency === urgencyFilter);
      }
      if (statusFilter && VALID_STATUSES.includes(statusFilter as CaseStatus)) {
        cases = cases.filter((c) => c.status === statusFilter);
      }
      if (
        categoryFilter &&
        VALID_CATEGORIES.includes(categoryFilter as ReportCategory)
      ) {
        cases = cases.filter((c) => c.finalCategory === categoryFilter);
      }

      res.json({
        cases: cases.map(sanitizeCaseForStaff),
        organizationId: staff.organizationId,
      });
    })
  );

  app.get(
    "/api/org/cases/:id",
    requireStaffAuth,
    ah(async (req: AuthenticatedRequest, res) => {
      const staff = req.staff!;
      const id = String(req.params.id ?? "");
      const report = await findReportById(id);
      if (!report) {
        res.status(404).json({ error: "Case not found." });
        return;
      }
      if (report.assignedOrgId !== staff.organizationId) {
        res.status(403).json({
          error: "Access denied. This case belongs to another organization.",
        });
        return;
      }
      res.json({ caseRecord: sanitizeCaseForStaff(report) });
    })
  );

  app.patch(
    "/api/org/cases/:id",
    requireStaffAuth,
    ah(async (req: AuthenticatedRequest, res) => {
      const staff = req.staff!;
      const id = String(req.params.id ?? "");
      const body = (req.body ?? {}) as Record<string, unknown>;

      const existing = await findReportById(id);
      if (!existing) {
        res.status(404).json({ error: "Case not found." });
        return;
      }
      if (existing.assignedOrgId !== staff.organizationId) {
        res.status(403).json({
          error: "Access denied. Cannot modify cases outside your organization.",
        });
        return;
      }

      const status =
        typeof body.status === "string" &&
        VALID_STATUSES.includes(body.status as CaseStatus)
          ? (body.status as CaseStatus)
          : undefined;
      const urgency =
        typeof body.urgency === "string" &&
        VALID_URGENCIES.includes(body.urgency as UrgencyLevel)
          ? (body.urgency as UrgencyLevel)
          : undefined;
      const publicUpdateMessage =
        typeof body.publicUpdateMessage === "string"
          ? body.publicUpdateMessage
          : undefined;

      const updated = await updateReportForOrganization(id, staff.organizationId, {
        status,
        urgency,
        publicUpdateMessage,
      });

      if (!updated) {
        res.status(403).json({ error: "Unable to update case." });
        return;
      }

      res.json({ caseRecord: sanitizeCaseForStaff(updated) });
    })
  );

  app.post(
    "/api/org/cases/:id/notes",
    requireStaffAuth,
    ah(async (req: AuthenticatedRequest, res) => {
      const staff = req.staff!;
      const id = String(req.params.id ?? "");
      const body = (req.body ?? {}) as Record<string, unknown>;
      const content =
        typeof body.content === "string" ? body.content.trim() : "";

      if (content.length < 2) {
        res.status(400).json({ error: "Note cannot be empty." });
        return;
      }

      const existing = await findReportById(id);
      if (!existing) {
        res.status(404).json({ error: "Case not found." });
        return;
      }
      if (existing.assignedOrgId !== staff.organizationId) {
        res.status(403).json({
          error: "Access denied. Cannot add notes to another organization's case.",
        });
        return;
      }

      const updated = await addNoteForOrganization(
        id,
        staff.organizationId,
        staff.name,
        content
      );

      if (!updated) {
        res.status(403).json({ error: "Unable to save note." });
        return;
      }

      res.json({ caseRecord: sanitizeCaseForStaff(updated) });
    })
  );

  app.get(
    "/api/org/stats",
    requireStaffAuth,
    ah(async (req: AuthenticatedRequest, res) => {
      const staff = req.staff!;
      const stats = await getStatsForOrganization(staff.organizationId);
      res.json({ stats });
    })
  );

  // Last-resort error handler: never leak internals to the client.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Unhandled API error:", err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  });

  return app;
}
