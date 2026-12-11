export type Language = 'en' | 'ur';

export type ReportCategory =
  | 'domestic_violence'
  | 'child_abuse'
  | 'legal_question'
  | 'other';

export type UrgencyLevel = 'emergency' | 'urgent' | 'support';

export type CaseStatus =
  | 'new'
  | 'under_review'
  | 'in_contact'
  | 'referred'
  | 'closed';

export type OrganizationType =
  | 'child_protection'
  | 'womens_shelter'
  | 'legal_aid'
  | 'general_queue';

export interface Organization {
  id: string;
  name: string;
  nameUr: string;
  type: OrganizationType;
  description: string;
  descriptionUr: string;
  categories: ReportCategory[];
  cities: string[];
  languages: string[];
  helpline: string;
  hours: string;
  hoursUr: string;
  services: string[];
  servicesUr: string[];
}

export interface AITriageResult {
  category: ReportCategory;
  urgency: UrgencyLevel;
  summary: string;
  needs_human_now: boolean;
  confidence: number;
  aiStatus: 'verified' | 'fallback_human_review';
  ruleMatchedKeywords: string[];
  ruleUrgency: UrgencyLevel;
  finalUrgency: UrgencyLevel;
}

export interface CaseNote {
  id: string;
  authorName: string;
  createdAt: string;
  content: string;
}

export interface VoiceNoteData {
  mimeType: string;
  dataBase64: string;
  durationSec: number;
  transcript?: string;
}

export interface ReportRecord {
  id: string;
  trackingCodeHash: string;
  isSample: boolean;
  submittedViaChildMode: boolean;
  reportedCategory: ReportCategory;
  finalCategory: ReportCategory;
  city: string;
  areaTown: string;
  preferredLanguage: string;
  description: string;
  voiceNote?: VoiceNoteData;
  status: CaseStatus;
  urgency: UrgencyLevel;
  assignedOrgId: string;
  aiTriage: AITriageResult;
  publicUpdateMessage: string;
  notes: CaseNote[];
  createdAt: string;
  updatedAt: string;
}

export interface StaffUser {
  id: string;
  name: string;
  role: string;
  email: string;
  organizationId: string;
  organizationName: string;
  organizationType: OrganizationType;
}

export interface TrackCaseResponse {
  found: boolean;
  caseSummary?: {
    status: CaseStatus;
    category: ReportCategory;
    city: string;
    areaTown: string;
    urgency: UrgencyLevel;
    assignedOrgName: string;
    assignedOrgNameUr: string;
    assignedOrgHelpline: string;
    publicUpdateMessage: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface OrgStats {
  organizationId: string;
  organizationName: string;
  totalCases: number;
  needsHumanReviewCount: number;
  byUrgency: Record<UrgencyLevel, number>;
  byStatus: Record<CaseStatus, number>;
  byCategory: Record<ReportCategory, number>;
}
