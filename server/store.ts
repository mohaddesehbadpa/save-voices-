import crypto from "node:crypto";
import type {
  CaseStatus,
  Organization,
  OrgStats,
  ReportCategory,
  ReportRecord,
  StaffUser,
  UrgencyLevel,
} from "../src/types/safeVoice.ts";

const IS_PROD = process.env.NODE_ENV === "production";

// Demo accounts / shared passcode exist ONLY for local development.
// They can never be enabled in production.
export const DEMO_ENABLED = !IS_PROD && process.env.ENABLE_DEMO === "true";

// In production a fixed SESSION_SECRET (32+ chars) is mandatory.
if (IS_PROD && (process.env.SESSION_SECRET?.trim().length ?? 0) < 32) {
  throw new Error("SESSION_SECRET (32+ characters) is required in production.");
}
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString("hex");

export const SAMPLE_ORGANIZATIONS: Organization[] = [
  {
    id: "org-child-lahore",
    name: "Sahil Child Protection Hub",
    nameUr: "ساحل چائلڈ پروٹیکشن ہب",
    type: "child_protection",
    description:
      "Dedicated child safeguarding team providing emergency rescue coordination, trauma counseling, and family safety planning across Punjab.",
    descriptionUr:
      "پنجاب بھر میں بچوں کے تحفظ، ہنگامی مدد، نفسیاتی مشاورت اور خاندانی تحفظ کی منصوبہ بندی فراہم کرنے والا مرکز۔",
    categories: ["child_abuse"],
    cities: ["Lahore", "Multan", "Rawalpindi", "Faisalabad"],
    languages: ["English", "Urdu", "Punjabi"],
    helpline: "1121 / 042-111-724-455",
    hours: "24/7 Emergency Response",
    hoursUr: "24 گھنٹے ہنگامی مدد",
    services: [
      "Child rescue & protective custody referral",
      "Child-friendly psychosocial support",
      "School & community safeguarding liaison",
    ],
    servicesUr: [
      "بچوں کا فوری تحفظ اور محفوظ رہائش کا انتظام",
      "بچوں کے لیے نفسیاتی و جذباتی مدد",
      "اسکول اور کمیونٹی کی سطح پر تحفظ کی ہم آہنگی",
    ],
  },
  {
    id: "org-shelter-karachi",
    name: "Panah Women's Shelter & Crisis Aid",
    nameUr: "پناہ ویمنز شیلٹر اور بحران امداد",
    type: "womens_shelter",
    description:
      "Confidential safe housing, medical referral, and crisis intervention for women and children experiencing domestic violence in Sindh.",
    descriptionUr:
      "سندھ میں گھریلو تشدد کا شکار خواتین اور بچوں کے لیے خفیہ محفوظ پناہ گاہ، طبی امداد اور فوری بحرانی معاونت۔",
    categories: ["domestic_violence"],
    cities: ["Karachi", "Hyderabad", "Sukkur"],
    languages: ["English", "Urdu", "Sindhi"],
    helpline: "1094 / 021-111-726-244",
    hours: "24/7 Intake & Shelter Access",
    hoursUr: "24 گھنٹے پناہ گاہ اور فوری رابطہ",
    services: [
      "Confidential emergency shelter",
      "Medical & trauma stabilization referrals",
      "Safety planning for mothers & children",
    ],
    servicesUr: [
      "خفیہ ہنگامی پناہ گاہ",
      "طبی اور صدمے سے بحالی کے لیے رہنمائی",
      "ماؤں اور بچوں کے لیے حفاظتی منصوبہ بندی",
    ],
  },
  {
    id: "org-legal-islamabad",
    name: "Haqooq Legal Aid Foundation",
    nameUr: "حقوق لیگل ایڈ فاؤنڈیشن",
    type: "legal_aid",
    description:
      "Pro-bono family lawyers assisting survivors with protection orders, maintenance, khula, guardianship, and FIR registration.",
    descriptionUr:
      "متاثرہ افراد کو حفاظتی احکامات، نان نفقہ، خلع، سرپرستی اور ایف آئی آر کے اندراج میں مفت قانونی مدد فراہم کرنے والا ادارہ۔",
    categories: ["legal_question", "domestic_violence"],
    cities: ["Islamabad", "Rawalpindi", "Peshawar", "Quetta", "Lahore"],
    languages: ["English", "Urdu", "Pashto"],
    helpline: "1099 / 051-111-427-667",
    hours: "Mon–Sat, 9:00 AM – 8:00 PM",
    hoursUr: "پیر تا ہفتہ، صبح 9 تا رات 8 بجے",
    services: [
      "Free legal representation & protection orders",
      "Domestic Violence Act petitions",
      "Nikahnama, custody & maintenance counsel",
    ],
    servicesUr: [
      "مفت قانونی نمائندگی اور حفاظتی احکامات",
      "انسدادِ گھریلو تشدد قانون کے تحت درخواستیں",
      "نکاح نامہ، حضانت اور نان نفقہ کا مشورہ",
    ],
  },
  {
    id: "org-general-queue",
    name: "Save Voices General Review Queue",
    nameUr: "سیو وائسز جنرل ریویو ٹیم",
    type: "general_queue",
    description:
      "Central multi-disciplinary intake coordinators who review cross-regional or unclassified reports and connect survivors to local partners.",
    descriptionUr:
      "مرکزی کوآرڈینیشن ٹیم جو دیگر شہروں یا مختلف نوعیت کی رپورٹس کا جائزہ لے کر مقامی مددگار اداروں سے جوڑتی ہے۔",
    categories: ["domestic_violence", "child_abuse", "legal_question", "other"],
    cities: ["All"],
    languages: ["All"],
    helpline: "1099 (National Helpline)",
    hours: "24/7 Triage Monitoring",
    hoursUr: "24 گھنٹے نگرانی اور رہنمائی",
    services: [
      "National partner referral coordination",
      "Multi-language case triage",
      "Emergency escalation to local authorities",
    ],
    servicesUr: [
      "ملک گیر شراکت دار اداروں سے رابطہ کاری",
      "متعدد زبانوں میں کیس کا جائزہ",
      "مقامی ہنگامی اداروں تک فوری رسائی",
    ],
  },
];

export const SAMPLE_STAFF_USERS: StaffUser[] = [
  {
    id: "staff-sahil-1",
    name: "Ayesha Malik",
    role: "Senior Child Case Coordinator",
    email: "ayesha@sahil-demo.org.pk",
    organizationId: "org-child-lahore",
    organizationName: "Sahil Child Protection Hub",
    organizationType: "child_protection",
  },
  {
    id: "staff-panah-1",
    name: "Sana Memon",
    role: "Shelter Intake Lead",
    email: "sana@panah-demo.org.pk",
    organizationId: "org-shelter-karachi",
    organizationName: "Panah Women's Shelter & Crisis Aid",
    organizationType: "womens_shelter",
  },
  {
    id: "staff-haqooq-1",
    name: "Adv. Tariq Mehmood",
    role: "Lead Legal Counsel",
    email: "tariq@haqooq-demo.org.pk",
    organizationId: "org-legal-islamabad",
    organizationName: "Haqooq Legal Aid Foundation",
    organizationType: "legal_aid",
  },
  {
    id: "staff-general-1",
    name: "Hina Qureshi",
    role: "National Intake Supervisor",
    email: "hina@safevoice-demo.org.pk",
    organizationId: "org-general-queue",
    organizationName: "Save Voices General Review Queue",
    organizationType: "general_queue",
  },
];

// ---- Staff accounts -------------------------------------------------------
// Production staff come from the STAFF_USERS_JSON secret:
// [{"id","name","role","email","organizationId","passwordHash":"salt:hex"}]
// Create passwordHash with: npx tsx scripts/hash-password.ts "<password>"
type EnvStaff = StaffUser & { passwordHash: string };

function loadEnvStaff(): EnvStaff[] {
  const raw = process.env.STAFF_USERS_JSON?.trim();
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as EnvStaff[];
    return list.flatMap((u) => {
      const org = SAMPLE_ORGANIZATIONS.find((o) => o.id === u.organizationId);
      if (!org || !u.email || !u.passwordHash?.includes(":")) return [];
      return [
        {
          ...u,
          email: u.email.toLowerCase(),
          organizationName: org.name,
          organizationType: org.type,
        },
      ];
    });
  } catch {
    console.error("STAFF_USERS_JSON is not valid JSON; no staff loaded.");
    return [];
  }
}
const ENV_STAFF = loadEnvStaff();

export function getStaffDirectory(): StaffUser[] {
  const envUsers = ENV_STAFF.map(({ passwordHash: _h, ...u }) => u);
  return DEMO_ENABLED ? [...SAMPLE_STAFF_USERS, ...envUsers] : envUsers;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}

function checkPassword(password: string, stored: string): boolean {
  const [salt, hashHex] = stored.split(":");
  const a = crypto.scryptSync(password, salt, 64);
  const b = Buffer.from(hashHex, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Always does one scrypt so unknown emails and wrong passwords take similar time.
export function verifyStaffLogin(
  email: string,
  password: string
): StaffUser | null {
  const user = ENV_STAFF.find((u) => u.email === email.toLowerCase());
  const dummy = "00000000000000000000000000000000:" + "00".repeat(64);
  const ok = checkPassword(password, user?.passwordHash ?? dummy);
  if (user && ok) {
    const { passwordHash: _h, ...staff } = user;
    return staff;
  }
  if (DEMO_ENABLED) {
    const demo = SAMPLE_STAFF_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (demo && verifyStaffPasscode(password)) return demo;
  }
  return null;
}

const TRACKING_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function normalizeTrackingCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function generateTrackingCode(): string {
  const bytes = crypto.randomBytes(10);
  let chars = "";
  for (let i = 0; i < 10; i++) {
    chars += TRACKING_ALPHABET[bytes[i] % TRACKING_ALPHABET.length];
  }
  return `SV-${chars.slice(0, 5)}-${chars.slice(5, 10)}`;
}

export function hashTrackingCode(code: string): string {
  const normalized = normalizeTrackingCode(code);
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

export function signStaffToken(staff: StaffUser): string {
  const payload = {
    sub: staff.id,
    orgId: staff.organizationId,
    exp: Date.now() + 1000 * 60 * 60 * 8, // 8 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyStaffToken(token: string): StaffUser | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");

  const sigBufA = Buffer.from(providedSig);
  const sigBufB = Buffer.from(expectedSig);
  if (
    sigBufA.length !== sigBufB.length ||
    !crypto.timingSafeEqual(sigBufA, sigBufB)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { sub: string; orgId: string; exp: number };
    if (!payload.exp || payload.exp < Date.now()) {
      return null;
    }
    const staff = getStaffDirectory().find(
      (u) => u.id === payload.sub && u.organizationId === payload.orgId
    );
    return staff ?? null;
  } catch {
    return null;
  }
}

export function routeReportToOrganization(params: {
  category: ReportCategory;
  city: string;
  language: string;
}): Organization {
  const normalizedCity = params.city.trim().toLowerCase();
  const normalizedLang = params.language.trim().toLowerCase();

  // Prefer specialized organizations (exclude general_queue in first pass)
  const specialized = SAMPLE_ORGANIZATIONS.filter(
    (org) => org.type !== "general_queue"
  );

  const exactMatch = specialized.find((org) => {
    const matchesCategory = org.categories.includes(params.category);
    const matchesCity = org.cities.some(
      (c) => c.toLowerCase() === normalizedCity
    );
    const matchesLang = org.languages.some(
      (l) => l.toLowerCase() === normalizedLang
    );
    return matchesCategory && matchesCity && matchesLang;
  });

  if (exactMatch) {
    return exactMatch;
  }

  // Fallback to General Review Queue when no org matches category + city + language
  return SAMPLE_ORGANIZATIONS.find((org) => org.type === "general_queue")!;
}

// 10 clearly fake SAMPLE reports spanning mild to severe across all organizations
const INITIAL_SAMPLE_REPORTS: ReportRecord[] = [
  {
    id: "CASE-1001",
    // Sample tracking code SV-DEMO-2026 hashed (never stored in plaintext)
    trackingCodeHash: hashTrackingCode("SV-DEMO-2026"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "domestic_violence",
    finalCategory: "domestic_violence",
    city: "Karachi",
    areaTown: "Korangi Sector 33 (Sample)",
    preferredLanguage: "Urdu",
    description:
      "[SAMPLE DATA] My husband has been threatening me with a kitchen knife since last night and locked the main door so I cannot leave with my two children. There is bleeding on my arm from trying to block him.",
    status: "new",
    urgency: "emergency",
    assignedOrgId: "org-shelter-karachi",
    aiTriage: {
      category: "domestic_violence",
      urgency: "emergency",
      summary:
        "The reporter describes immediate physical danger involving a weapon, active bleeding, and restricted exit with two children present. Immediate emergency intervention and safe shelter coordination are required.",
      needs_human_now: true,
      confidence: 0.98,
      aiStatus: "verified",
      ruleMatchedKeywords: ["weapon", "bleeding"],
      ruleUrgency: "emergency",
      finalUrgency: "emergency",
    },
    publicUpdateMessage:
      "Urgent safety alert received. Our 24/7 crisis team is ready to coordinate safe shelter intake whenever you can safely reach 1094.",
    notes: [
      {
        id: "note-1001-1",
        authorName: "Sana Memon",
        createdAt: "2026-11-24T08:15:00.000Z",
        content:
          "[SAMPLE] Flagged as priority emergency. Standby ambulance & female shelter liaison alerted.",
      },
    ],
    createdAt: "2026-11-24T08:10:00.000Z",
    updatedAt: "2026-11-24T08:15:00.000Z",
  },
  {
    id: "CASE-1002",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1002"),
    isSample: true,
    submittedViaChildMode: true,
    reportedCategory: "child_abuse",
    finalCategory: "child_abuse",
    city: "Lahore",
    areaTown: "Model Town Link Road (Sample)",
    preferredLanguage: "Urdu",
    description:
      "[SAMPLE DATA] Submitted via Child Mode: A 9-year-old neighbor child is alone with an abusive relative every afternoon and has visible bruises and cries loudly behind a locked gate.",
    status: "under_review",
    urgency: "emergency",
    assignedOrgId: "org-child-lahore",
    aiTriage: {
      category: "child_abuse",
      urgency: "emergency",
      summary:
        "A young child is reportedly left alone with an abusive adult daily and shows signs of physical injury behind a locked gate. Immediate child protection assessment is needed.",
      needs_human_now: true,
      confidence: 0.95,
      aiStatus: "verified",
      ruleMatchedKeywords: ["child alone with abuser"],
      ruleUrgency: "emergency",
      finalUrgency: "emergency",
    },
    publicUpdateMessage:
      "Thank you for reporting. Our child protection field team is reviewing this report immediately.",
    notes: [
      {
        id: "note-1002-1",
        authorName: "Ayesha Malik",
        createdAt: "2026-11-24T07:40:00.000Z",
        content:
          "[SAMPLE] Coordinating with Child Protection & Welfare Bureau Lahore field unit.",
      },
    ],
    createdAt: "2026-11-24T07:20:00.000Z",
    updatedAt: "2026-11-24T07:40:00.000Z",
  },
  {
    id: "CASE-1003",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1003"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "domestic_violence",
    finalCategory: "domestic_violence",
    city: "Islamabad",
    areaTown: "G-9 Markaz (Sample)",
    preferredLanguage: "Urdu",
    description:
      "[SAMPLE DATA] My brother-in-law threatened to kill me if I ask for my share of rent or try to go to my parents' home. I am safe in a separate room right now but very scared.",
    status: "in_contact",
    urgency: "emergency",
    assignedOrgId: "org-legal-islamabad",
    aiTriage: {
      category: "domestic_violence",
      urgency: "emergency",
      summary:
        "The reporter states they received a death threat from a family member over financial and mobility rights. Although currently in a separate room, rapid safety planning and legal protection are urgent.",
      needs_human_now: true,
      confidence: 0.91,
      aiStatus: "verified",
      ruleMatchedKeywords: ["kill"],
      ruleUrgency: "emergency",
      finalUrgency: "emergency",
    },
    publicUpdateMessage:
      "A legal advocate has prepared protection order guidance. Please contact 1099 when you are in a private space.",
    notes: [
      {
        id: "note-1003-1",
        authorName: "Adv. Tariq Mehmood",
        createdAt: "2026-11-23T18:30:00.000Z",
        content:
          "[SAMPLE] Drafted emergency protection petition under Islamabad Domestic Violence framework.",
      },
    ],
    createdAt: "2026-11-23T16:45:00.000Z",
    updatedAt: "2026-11-23T18:30:00.000Z",
  },
  {
    id: "CASE-1004",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1004"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "child_abuse",
    finalCategory: "child_abuse",
    city: "Multan",
    areaTown: "Shah Rukn-e-Alam Colony (Sample)",
    preferredLanguage: "Punjabi",
    description:
      "[SAMPLE DATA] A workshop owner near our street beats a 12-year-old boy working there and refuses to let him eat lunch or go home until midnight.",
    status: "new",
    urgency: "urgent",
    assignedOrgId: "org-child-lahore",
    aiTriage: {
      category: "child_abuse",
      urgency: "urgent",
      summary:
        "Report indicates physical abuse, food deprivation, and forced late-night labor involving a 12-year-old minor at a local workshop. Urgent inspection and child welfare outreach are warranted.",
      needs_human_now: true,
      confidence: 0.92,
      aiStatus: "verified",
      ruleMatchedKeywords: ["physical violence or threat"],
      ruleUrgency: "urgent",
      finalUrgency: "urgent",
    },
    publicUpdateMessage:
      "Report received by Punjab Child Protection desk. Case assigned for rapid verification.",
    notes: [],
    createdAt: "2026-11-24T06:00:00.000Z",
    updatedAt: "2026-11-24T06:00:00.000Z",
  },
  {
    id: "CASE-1005",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1005"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "domestic_violence",
    finalCategory: "domestic_violence",
    city: "Hyderabad",
    areaTown: "Latifabad Unit 7 (Sample)",
    preferredLanguage: "Sindhi",
    description:
      "[SAMPLE DATA] Recurring verbal intimidation and confiscation of my CNIC and mobile phone whenever I try to visit a doctor. No physical wounds today, but I need an exit plan.",
    status: "under_review",
    urgency: "urgent",
    assignedOrgId: "org-shelter-karachi",
    aiTriage: {
      category: "domestic_violence",
      urgency: "urgent",
      summary:
        "The reporter experiences coercive control, including confiscation of identity documents and phone access alongside intimidation. Urgent safety planning and shelter options should be offered.",
      needs_human_now: false,
      confidence: 0.89,
      aiStatus: "verified",
      ruleMatchedKeywords: [],
      ruleUrgency: "support",
      finalUrgency: "urgent",
    },
    publicUpdateMessage:
      "Under review by our Sindhi-speaking case counselor. Safe exit checklist is available in the Rights Guide.",
    notes: [
      {
        id: "note-1005-1",
        authorName: "Sana Memon",
        createdAt: "2026-11-23T14:20:00.000Z",
        content:
          "[SAMPLE] Assigned to Sindhi-speaking counselor for Hyderabad outreach.",
      },
    ],
    createdAt: "2026-11-23T11:00:00.000Z",
    updatedAt: "2026-11-23T14:20:00.000Z",
  },
  {
    id: "CASE-1006",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1006"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "legal_question",
    finalCategory: "legal_question",
    city: "Peshawar",
    areaTown: "University Town (Sample)",
    preferredLanguage: "Pashto",
    description:
      "[SAMPLE DATA] Can a woman file for maintenance (kharcha) for her children in family court without losing custody, and where can I get free representation in Peshawar?",
    status: "referred",
    urgency: "support",
    assignedOrgId: "org-legal-islamabad",
    aiTriage: {
      category: "legal_question",
      urgency: "support",
      summary:
        "The reporter asks about child maintenance and custody rights in family court, seeking free legal representation. No immediate physical danger is described.",
      needs_human_now: false,
      confidence: 0.96,
      aiStatus: "verified",
      ruleMatchedKeywords: [],
      ruleUrgency: "support",
      finalUrgency: "support",
    },
    publicUpdateMessage:
      "Referred to our Peshawar Pashto-speaking legal aid panel. You may call 1099 Mon–Sat for a free consultation.",
    notes: [
      {
        id: "note-1006-1",
        authorName: "Adv. Tariq Mehmood",
        createdAt: "2026-11-22T12:10:00.000Z",
        content:
          "[SAMPLE] Shared child maintenance & custody brief with Peshawar partner advocate.",
      },
    ],
    createdAt: "2026-11-22T09:15:00.000Z",
    updatedAt: "2026-11-22T12:10:00.000Z",
  },
  {
    id: "CASE-1007",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1007"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "other",
    finalCategory: "other",
    city: "Quetta",
    areaTown: "Satellite Town (Sample)",
    preferredLanguage: "Urdu",
    description:
      "[SAMPLE DATA] An online acquaintance is threatening to share edited photos of my younger sister unless our family pays money. We need advice on FIA cybercrime reporting.",
    status: "in_contact",
    urgency: "urgent",
    assignedOrgId: "org-general-queue",
    aiTriage: {
      category: "other",
      urgency: "urgent",
      summary:
        "Report describes online extortion and image-based harassment targeting a minor sibling. Needs urgent coordination with cybercrime and child safeguarding resources.",
      needs_human_now: true,
      confidence: 0.9,
      aiStatus: "verified",
      ruleMatchedKeywords: ["physical violence or threat"],
      ruleUrgency: "urgent",
      finalUrgency: "urgent",
    },
    publicUpdateMessage:
      "Case coordinator has prepared FIA NR3C cybercrime complaint steps. Do not pay or engage further; preserve screenshots safely.",
    notes: [
      {
        id: "note-1007-1",
        authorName: "Hina Qureshi",
        createdAt: "2026-11-23T19:00:00.000Z",
        content:
          "[SAMPLE] Routed to General Queue (category: other). Escalated with FIA Cybercrime 1991 guidance.",
      },
    ],
    createdAt: "2026-11-23T15:30:00.000Z",
    updatedAt: "2026-11-23T19:00:00.000Z",
  },
  {
    id: "CASE-1008",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1008"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "legal_question",
    finalCategory: "legal_question",
    city: "Lahore",
    areaTown: "Johar Town (Sample)",
    preferredLanguage: "English",
    description:
      "[SAMPLE DATA] How do I check whether my Nikahnama clauses giving me delegated right of divorce (Talaq-e-Tafweez) were properly registered?",
    status: "closed",
    urgency: "support",
    assignedOrgId: "org-legal-islamabad",
    aiTriage: {
      category: "legal_question",
      urgency: "support",
      summary:
        "The reporter is requesting procedural information on verifying Nikahnama registration and delegated divorce clauses. Standard legal guidance applies.",
      needs_human_now: false,
      confidence: 0.97,
      aiStatus: "verified",
      ruleMatchedKeywords: [],
      ruleUrgency: "support",
      finalUrgency: "support",
    },
    publicUpdateMessage:
      "Guidance posted: You can request a certified copy from your local Union Council Nikah Registrar using the marriage date and union council number.",
    notes: [
      {
        id: "note-1008-1",
        authorName: "Adv. Tariq Mehmood",
        createdAt: "2026-11-21T10:00:00.000Z",
        content:
          "[SAMPLE] Provided Union Council verification instructions via public update note. Closed.",
      },
    ],
    createdAt: "2026-11-20T14:00:00.000Z",
    updatedAt: "2026-11-21T10:00:00.000Z",
  },
  {
    id: "CASE-1009",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1009"),
    isSample: true,
    submittedViaChildMode: true,
    reportedCategory: "child_abuse",
    finalCategory: "child_abuse",
    city: "Faisalabad",
    areaTown: "Peoples Colony (Sample)",
    preferredLanguage: "Urdu",
    description:
      "[SAMPLE DATA] Submitted via Child Mode: A student in our school seems very afraid to go home on Fridays and says someone shouts and hits him with a stick.",
    status: "new",
    urgency: "urgent",
    assignedOrgId: "org-child-lahore",
    aiTriage: {
      category: "child_abuse",
      urgency: "urgent",
      summary:
        "A school-aged child is showing fear of returning home and reportedly experiencing physical punishment with an object. Urgent safeguarding outreach is recommended.",
      needs_human_now: true,
      confidence: 0.88,
      aiStatus: "verified",
      ruleMatchedKeywords: ["physical violence or threat"],
      ruleUrgency: "urgent",
      finalUrgency: "urgent",
    },
    publicUpdateMessage:
      "Received by Child Protection Hub. Our counselor is reviewing safe school liaison steps.",
    notes: [],
    createdAt: "2026-11-24T05:30:00.000Z",
    updatedAt: "2026-11-24T05:30:00.000Z",
  },
  {
    id: "CASE-1010",
    trackingCodeHash: hashTrackingCode("SV-SMPL-1010"),
    isSample: true,
    submittedViaChildMode: false,
    reportedCategory: "domestic_violence",
    finalCategory: "domestic_violence",
    city: "Bahawalpur",
    areaTown: "Model Town A (Sample)",
    preferredLanguage: "Urdu",
    description:
      "[SAMPLE DATA] In-laws are pressuring me to leave the house and threatening not to return my personal belongings if I do not sign blank papers. Looking for safe shelter and legal options nearby.",
    status: "under_review",
    urgency: "urgent",
    assignedOrgId: "org-general-queue",
    aiTriage: {
      category: "domestic_violence",
      urgency: "urgent",
      summary:
        "The reporter faces housing coercion and pressure to sign blank legal documents by extended family. Routed to general review queue to connect with Bahawalpur Dar-ul-Aman and legal aid.",
      needs_human_now: false,
      confidence: 0.87,
      aiStatus: "verified",
      ruleMatchedKeywords: ["physical violence or threat"],
      ruleUrgency: "urgent",
      finalUrgency: "urgent",
    },
    publicUpdateMessage:
      "Reviewed by central team. Coordinating referral with Bahawalpur Dar-ul-Aman and district legal aid.",
    notes: [
      {
        id: "note-1010-1",
        authorName: "Hina Qureshi",
        createdAt: "2026-11-23T21:10:00.000Z",
        content:
          "[SAMPLE] Bahawalpur not covered by specialized org list -> landed in General Review Queue as designed.",
      },
    ],
    createdAt: "2026-11-23T20:00:00.000Z",
    updatedAt: "2026-11-23T21:10:00.000Z",
  },
];

// ---- Report storage -------------------------------------------------------
// Production: Supabase (Postgres) through its REST API, using the SERVER-ONLY
// service-role key. Netlify functions are stateless, so nothing may live in memory.
// Local development without Supabase variables falls back to an in-memory store.
const SUPABASE_URL = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "") ?? "";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
const USE_DB = Boolean(SUPABASE_URL && SUPABASE_KEY);
// Seed the 10 clearly-labelled sample cases so the staff dashboard is not empty.
const SEED_SAMPLES = process.env.SEED_SAMPLES?.trim() === "true";

if (!USE_DB && IS_PROD) {
  console.error(
    "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are missing: reports cannot be saved."
  );
}

const memoryStore: ReportRecord[] = structuredClone(INITIAL_SAMPLE_REPORTS);

async function db(
  query: string,
  init: RequestInit & { prefer?: string } = {}
): Promise<Response> {
  const { prefer, ...rest } = init;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/reports${query}`, {
    ...rest,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
  });
  if (!res.ok) {
    // Log the status only; never log report content.
    throw new Error(`Database request failed (${res.status}).`);
  }
  return res;
}

function toRow(r: ReportRecord) {
  return {
    id: r.id,
    tracking_code_hash: r.trackingCodeHash,
    assigned_org_id: r.assignedOrgId,
    is_sample: r.isSample,
    data: r,
    created_at: r.createdAt,
    updated_at: r.updatedAt,
  };
}

async function rows(query: string): Promise<ReportRecord[]> {
  const res = await db(query);
  const list = (await res.json()) as { data: ReportRecord }[];
  return list.map((x) => x.data);
}

let seeded: Promise<void> | null = null;
function ensureSeeded(): Promise<void> {
  if (!USE_DB || !SEED_SAMPLES) return Promise.resolve();
  if (!seeded) {
    seeded = db("?on_conflict=id", {
      method: "POST",
      prefer: "resolution=ignore-duplicates,return=minimal",
      body: JSON.stringify(INITIAL_SAMPLE_REPORTS.map(toRow)),
    })
      .then(() => undefined)
      .catch((err) => {
        seeded = null; // retry on the next request
        console.error("Sample seeding failed:", err);
      });
  }
  return seeded;
}

async function saveReport(report: ReportRecord): Promise<void> {
  await db(`?id=eq.${encodeURIComponent(report.id)}`, {
    method: "PATCH",
    prefer: "return=minimal",
    body: JSON.stringify({ data: report, updated_at: report.updatedAt }),
  });
}

export function listOrganizations(): Organization[] {
  return SAMPLE_ORGANIZATIONS;
}

export function getOrganizationById(id: string): Organization | undefined {
  return SAMPLE_ORGANIZATIONS.find((o) => o.id === id);
}

export async function addReport(report: ReportRecord): Promise<void> {
  if (!USE_DB) {
    if (IS_PROD) throw new Error("Database is not configured.");
    memoryStore.unshift(report);
    return;
  }
  await db("", {
    method: "POST",
    prefer: "return=minimal",
    body: JSON.stringify(toRow(report)),
  });
}

export async function findReportByTrackingCode(
  code: string
): Promise<ReportRecord | undefined> {
  const hash = hashTrackingCode(code);
  if (!USE_DB) return memoryStore.find((r) => r.trackingCodeHash === hash);
  await ensureSeeded();
  const found = await rows(
    `?tracking_code_hash=eq.${encodeURIComponent(hash)}&select=data&limit=1`
  );
  return found[0];
}

export async function getReportsForOrganization(
  orgId: string
): Promise<ReportRecord[]> {
  if (!USE_DB) return memoryStore.filter((r) => r.assignedOrgId === orgId);
  await ensureSeeded();
  return rows(
    `?assigned_org_id=eq.${encodeURIComponent(
      orgId
    )}&select=data&order=created_at.desc&limit=500`
  );
}

export async function findReportById(
  id: string
): Promise<ReportRecord | undefined> {
  if (!USE_DB) return memoryStore.find((r) => r.id === id);
  await ensureSeeded();
  const found = await rows(
    `?id=eq.${encodeURIComponent(id)}&select=data&limit=1`
  );
  return found[0];
}

export async function updateReportForOrganization(
  id: string,
  orgId: string,
  updates: {
    status?: CaseStatus;
    urgency?: UrgencyLevel;
    publicUpdateMessage?: string;
  }
): Promise<ReportRecord | null> {
  const report = await findReportById(id);
  if (!report || report.assignedOrgId !== orgId) {
    return null;
  }
  if (updates.status) {
    report.status = updates.status;
  }
  if (updates.urgency) {
    report.urgency = updates.urgency;
  }
  if (typeof updates.publicUpdateMessage === "string") {
    report.publicUpdateMessage = updates.publicUpdateMessage.trim().slice(0, 500);
  }
  report.updatedAt = new Date().toISOString();
  if (USE_DB) await saveReport(report);
  return report;
}

export async function addNoteForOrganization(
  id: string,
  orgId: string,
  authorName: string,
  content: string
): Promise<ReportRecord | null> {
  const report = await findReportById(id);
  if (!report || report.assignedOrgId !== orgId) {
    return null;
  }
  report.notes.unshift({
    id: `note-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
    authorName,
    createdAt: new Date().toISOString(),
    content: content.trim().slice(0, 1000),
  });
  report.updatedAt = new Date().toISOString();
  if (USE_DB) await saveReport(report);
  return report;
}

export async function getStatsForOrganization(orgId: string): Promise<OrgStats> {
  const org = getOrganizationById(orgId);
  const cases = await getReportsForOrganization(orgId);

  const byUrgency: Record<UrgencyLevel, number> = {
    emergency: 0,
    urgent: 0,
    support: 0,
  };
  const byStatus: Record<CaseStatus, number> = {
    new: 0,
    under_review: 0,
    in_contact: 0,
    referred: 0,
    closed: 0,
  };
  const byCategory: Record<ReportCategory, number> = {
    domestic_violence: 0,
    child_abuse: 0,
    legal_question: 0,
    other: 0,
  };

  let needsHumanReviewCount = 0;

  for (const item of cases) {
    byUrgency[item.urgency]++;
    byStatus[item.status]++;
    byCategory[item.finalCategory]++;
    if (
      item.aiTriage.needs_human_now ||
      item.aiTriage.aiStatus === "fallback_human_review"
    ) {
      needsHumanReviewCount++;
    }
  }

  return {
    organizationId: orgId,
    organizationName: org?.name ?? "Organization",
    totalCases: cases.length,
    needsHumanReviewCount,
    byUrgency,
    byStatus,
    byCategory,
  };
}

// Server-side staff access passcode state (env STAFF_ACCESS_PASSCODE takes precedence)
let claimedPasscodeHash: { salt: string; hashHex: string } | null = null;

// (demo-only) shared passcode helpers below
export function getPasscodeStatus(): {
  envConfigured: boolean;
  passcodeClaimed: boolean;
} {
  // Outside demo mode, report "configured" so the setup UI never appears.
  if (!DEMO_ENABLED) return { envConfigured: true, passcodeClaimed: false };
  const envConfigured = Boolean(process.env.STAFF_ACCESS_PASSCODE?.trim());
  return {
    envConfigured,
    passcodeClaimed: claimedPasscodeHash !== null,
  };
}

export function claimStaffPasscode(passcode: string): boolean {
  if (!DEMO_ENABLED) return false;
  if (process.env.STAFF_ACCESS_PASSCODE?.trim() || claimedPasscodeHash !== null) {
    return false;
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hashHex = crypto.scryptSync(passcode, salt, 64).toString("hex");
  claimedPasscodeHash = { salt, hashHex };
  return true;
}

export function verifyStaffPasscode(provided: string): boolean {
  if (!DEMO_ENABLED) return false;
  const envPasscode = process.env.STAFF_ACCESS_PASSCODE?.trim();
  if (envPasscode) {
    const bufA = Buffer.from(provided);
    const bufB = Buffer.from(envPasscode);
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  }
  if (!claimedPasscodeHash) {
    return false;
  }
  const derivedHex = crypto
    .scryptSync(provided, claimedPasscodeHash.salt, 64)
    .toString("hex");
  const bufA = Buffer.from(derivedHex, "hex");
  const bufB = Buffer.from(claimedPasscodeHash.hashHex, "hex");
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}
