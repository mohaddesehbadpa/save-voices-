import type {
  CaseStatus,
  Language,
  ReportCategory,
  UrgencyLevel,
} from "../types/safeVoice.ts";

export const PAKISTAN_CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Multan",
  "Faisalabad",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Sukkur",
  "Bahawalpur",
  "Other City / Town",
];

export const PREFERRED_LANGUAGES = [
  "Urdu",
  "English",
  "Punjabi",
  "Sindhi",
  "Pashto",
];

export const CATEGORY_LABELS: Record<
  Language,
  Record<ReportCategory, string>
> = {
  en: {
    domestic_violence: "Domestic Violence",
    child_abuse: "Child Abuse",
    legal_question: "Legal Question",
    other: "Other",
  },
  ur: {
    domestic_violence: "گھریلو تشدد",
    child_abuse: "بچوں سے بدسلوکی / تشدد",
    legal_question: "قانونی سوال",
    other: "دیگر",
  },
};

export const URGENCY_LABELS: Record<Language, Record<UrgencyLevel, string>> = {
  en: {
    emergency: "Emergency",
    urgent: "Urgent",
    support: "Support",
  },
  ur: {
    emergency: "ہنگامی (فوری خطرہ)",
    urgent: "فوری توجہ درکار",
    support: "معاونت و رہنمائی",
  },
};

export const STATUS_LABELS: Record<Language, Record<CaseStatus, string>> = {
  en: {
    new: "New",
    under_review: "Under Review",
    in_contact: "In Contact",
    referred: "Referred",
    closed: "Closed",
  },
  ur: {
    new: "نئی رپورٹ",
    under_review: "جائزہ جاری ہے",
    in_contact: "رابطے میں",
    referred: "متعلقہ ادارے کو منتقل",
    closed: "مکمل / بند",
  },
};

export interface RightsArticle {
  id: string;
  title: string;
  lawName: string;
  summary: string;
  keyPoints: string[];
  helplineNote: string;
}

export const RIGHTS_ARTICLES: Record<Language, RightsArticle[]> = {
  en: [
    {
      id: "dv-protection",
      title: "Protection Against Domestic Violence",
      lawName: "Provincial Domestic Violence (Prevention & Protection) Acts",
      summary:
        "Physical, emotional, psychological, and economic abuse inside the home is against the law across Pakistan's provinces. Survivors have the right to seek immediate court protection.",
      keyPoints: [
        "Courts can issue Protection Orders stopping an abuser from coming near you or contacting you.",
        "Residence Orders protect your right to stay safely in your home or receive alternative shelter.",
        "Economic relief can require financial maintenance and return of personal documents like CNIC.",
      ],
      helplineNote: "Ministry of Human Rights Helpline: 1099 · Police: 15",
    },
    {
      id: "child-protection",
      title: "Child Safety & Immediate Rescue Rights",
      lawName: "Zainab Alert, Response & Recovery Act & Child Protection Laws",
      summary:
        "Every child has the right to safety from physical harm, neglect, labor exploitation, and abuse. Police and child protection bureaus must act without delay.",
      keyPoints: [
        "Police must register a missing or endangered child report immediately—there is NO 24-hour waiting rule.",
        "Child Protection & Welfare Bureaus provide emergency shelter, medical care, and counseling.",
        "Anyone—a child, relative, teacher, or neighbor—can report suspected child harm confidentially.",
      ],
      helplineNote: "Madadgar Child Helpline: 1098 · Punjab CPWB: 1121",
    },
    {
      id: "workplace-harassment",
      title: "Protection Against Harassment at Work & Public Spaces",
      lawName: "Protection Against Harassment of Women at the Workplace Act",
      summary:
        "Unwelcome sexual advances, intimidation, or blackmail at workplaces, universities, or via digital messages are punishable offenses.",
      keyPoints: [
        "Every organization is legally required to have an internal Inquiry Committee.",
        "You can also complain directly to the Federal or Provincial Ombudsperson for Workplace Harassment.",
        "Online threats, blackmail, or non-consensual photo sharing can be reported to FIA Cybercrime (1991).",
      ],
      helplineNote: "FIA Cybercrime Helpline: 1991",
    },
    {
      id: "legal-aid-shelters",
      title: "Free Legal Aid & Women's Crisis Centres",
      lawName: "District Legal Empowerment Committees & Dar-ul-Aman Network",
      summary:
        "You do not need money to seek safety or legal advice. Government and partner centers offer confidential support across districts.",
      keyPoints: [
        "Dar-ul-Aman shelters provide safe temporary housing, food, and medical referrals for women and children.",
        "District Legal Empowerment Committees and Bar Councils can assign free lawyers to eligible survivors.",
        "You can ask questions about Nikahnama rights, Khula, maintenance, or child custody anonymously here.",
      ],
      helplineNote: "National Helpline: 1099 · Punjab Women Helpline: 1043",
    },
    {
      id: "digital-safety",
      title: "Staying Safe While Using a Shared Phone or Computer",
      lawName: "Practical Device & Privacy Guidance",
      summary:
        "If someone monitors your phone or browser, small precautions can help protect your privacy when looking for support.",
      keyPoints: [
        "Use the Quick Exit button at the top of any screen—or press the Esc key twice—to leave immediately.",
        "Turn on Weather Mode on the home screen if someone might glance at your screen.",
        "Save Voices never asks for your name or phone number and never stores your IP address.",
      ],
      helplineNote: "Save your tracking code on paper or in a safe place.",
    },
  ],
  ur: [
    {
      id: "dv-protection",
      title: "گھریلو تشدد سے قانونی تحفظ",
      lawName: "صوبائی انسدادِ گھریلو تشدد قوانین",
      summary:
        "گھر کے اندر جسمانی، جذباتی، نفسیاتی یا معاشی تشدد قانوناً جرم ہے۔ متاثرہ خواتین اور افراد عدالت سے فوری تحفظ حاصل کر سکتے ہیں۔",
      keyPoints: [
        "عدالت حفاظتی حکم (Protection Order) جاری کر سکتی ہے تاکہ تشدد کرنے والا شخص قریب نہ آ سکے۔",
        "رہائشی حکم کے تحت آپ کو گھر میں محفوظ رہنے یا متبادل پناہ گاہ کا حق حاصل ہے۔",
        "شناختی کارڈ، ذاتی دستاویزات کی واپسی اور مالی نان نفقہ کا حکم بھی دیا جا سکتا ہے۔",
      ],
      helplineNote: "وزارتِ انسانی حقوق ہیلپ لائن: 1099 · پولیس: 15",
    },
    {
      id: "child-protection",
      title: "بچوں کا تحفظ اور فوری امداد کے حقوق",
      lawName: "زینب الرٹ ایکٹ اور چائلڈ پروٹیکشن قوانین",
      summary:
        "ہر بچے کو جسمانی تشدد، نظر اندازی، جبری مشقت اور ہر قسم کے استحصال سے محفوظ رہنے کا بنیادی حق حاصل ہے۔",
      keyPoints: [
        "گمشدہ یا خطرے سے دوچار بچے کی رپورٹ پر پولیس فوری کارروائی کی پابند ہے—24 گھنٹے انتظار کی کوئی شرط نہیں۔",
        "چائلڈ پروٹیکشن بیورو فوری حفاظتی رہائش، علاج اور نفسیاتی مدد فراہم کرتے ہیں۔",
        "بچہ خود، رشتہ دار، استاد یا ہمسایہ خفیہ طور پر مدد کے لیے اطلاع دے سکتا ہے۔",
      ],
      helplineNote: "مددگار چائلڈ ہیلپ لائن: 1098 · پنجاب چائلڈ بیورو: 1121",
    },
    {
      id: "workplace-harassment",
      title: "کام کی جگہ اور آن لائن ہراسانی سے تحفظ",
      lawName: "تحفظِ خواتین بمقامِ کار ایکٹ",
      summary:
        "دفاتر، تعلیمی اداروں یا ڈیجیٹل ذرائع سے ہراسانی، دھمکیاں یا بلیک میلنگ قابلِ سزا جرائم ہیں۔",
      keyPoints: [
        "ہر ادارے میں ہراسانی کی تحقیقات کے لیے انکوائری کمیٹی کا ہونا قانونی طور پر لازم ہے۔",
        "آپ براہِ راست وفاقی یا صوبائی محتسب (Ombudsperson) کو بھی شکایت کر سکتی ہیں۔",
        "آن لائن دھمکیوں یا تصاویر کے غلط استعمال کی اطلاع ایف آئی اے سائبر کرائم (1991) کو دی جا سکتی ہے۔",
      ],
      helplineNote: "ایف آئی اے سائبر کرائم ہیلپ لائن: 1991",
    },
    {
      id: "legal-aid-shelters",
      title: "مفت قانونی امداد اور خواتین کے بحران مراکز",
      lawName: "ڈسٹرکٹ لیگل ایمپاورمنٹ کمیٹیاں اور دارالامان",
      summary:
        "مدد یا قانونی مشورہ حاصل کرنے کے لیے پیسوں کی ضرورت نہیں۔ سرکاری اور شراکت دار مراکز خفیہ مدد فراہم کرتے ہیں۔",
      keyPoints: [
        "دارالامان مراکز خواتین اور بچوں کو محفوظ عارضی رہائش، خوراک اور طبی سہولت فراہم کرتے ہیں۔",
        "مستحق افراد کو ضلعی قانونی کمیٹیوں کے ذریعے مفت وکیل فراہم کیا جا سکتا ہے۔",
        "آپ یہاں نکاح نامہ، خلع، نان نفقہ یا بچوں کی حضانت سے متعلق گمنام سوال پوچھ سکتی ہیں۔",
      ],
      helplineNote: "قومی ہیلپ لائن: 1099 · پنجاب ویمن ہیلپ لائن: 1043",
    },
    {
      id: "digital-safety",
      title: "مشترکہ فون یا کمپیوٹر استعمال کرتے وقت احتیاط",
      lawName: "عملی ڈیجیٹل تحفظ کی رہنمائی",
      summary:
        "اگر کوئی آپ کے فون یا براؤزر پر نظر رکھتا ہے تو چند آسان اقدامات سے آپ اپنی رازداری محفوظ رکھ سکتی ہیں۔",
      keyPoints: [
        "فوری باہر نکلنے کے لیے اوپر موجود 'فوری اخراج' بٹن دبائیں یا کی بورڈ پر Esc دو بار دبائیں۔",
        "اگر کوئی قریب ہو تو ہوم پیج پر 'موسم کی صورتحال' (خفیہ موڈ) آن کر لیں۔",
        "سیو وائسز آپ سے نام یا فون نمبر نہیں مانگتا اور نہ ہی آپ کا آئی پی ایڈریس محفوظ کرتا ہے۔",
      ],
      helplineNote: "اپنا ٹریکنگ کوڈ کاغذ پر یا کسی محفوظ جگہ لکھ کر رکھیں۔",
    },
  ],
};

export const UI_COPY = {
  en: {
    brand: "Save Voices",
    nav: {
      home: "Home",
      report: "Report",
      track: "Track",
      rights: "Rights",
      directory: "Directory",
      staff: "Staff Portal",
    },
    quickExit: "Quick Exit",
    quickExitHint: "Esc ×2",
    languageToggle: "اردو",
    disguiseOn: "Weather Mode",
    disguiseOff: "Exit Weather Mode",
    emergencyBannerTitle: "Immediate Danger?",
    emergencyBannerText:
      "If someone is in immediate danger, contact emergency services right away:",
    emergencyServices: [
      { label: "Police", number: "15" },
      { label: "Rescue", number: "1122" },
      { label: "Child Help", number: "1098" },
      { label: "Human Rights", number: "1099" },
    ],
    home: {
      eyebrow: "Confidential Support · Pakistan",
      headline: "You are not alone. Speak safely and stay anonymous.",
      subtext:
        "Report domestic violence, child abuse, or ask a legal question without giving your name or phone number. Verified local organizations review every report.",
      primaryCta: "Report safely",
      childCta: "Child-friendly form",
      trustLine:
        "No login required · No name or phone asked · No IP address stored",
      cards: {
        trackTitle: "Track a case",
        trackDesc:
          "Use the secret code you saved after reporting to check progress.",
        rightsTitle: "Know your rights",
        rightsDesc:
          "Simple guides on Pakistani protection laws for women and children.",
        dirTitle: "Partner organizations",
        dirDesc:
          "Find shelters, child protection hubs, and free legal aid near you.",
      },
    },
    report: {
      title: "Submit an Anonymous Report",
      subtitle:
        "Share only what feels safe. Never enter your full name, CNIC, or phone number.",
      standardMode: "Standard Form",
      childMode: "Simple Mode for Kids",
      childGreeting: "You are safe here. Tell us what is happening.",
      childDangerQ: "Is anyone hurt or in danger right now?",
      childDangerYes: "Yes, someone needs help right now",
      childDangerUnsure: "I am not sure",
      childDangerNo: "No, not right this moment",
      typeLabel: "What would you like to report?",
      cityLabel: "City or region",
      areaLabel: "Neighborhood / town only (no house number)",
      areaPlaceholder: "e.g. Gulberg, Korangi, G-9, Satellite Town",
      langLabel: "Preferred language for support",
      descLabel: "Describe what happened or record a voice note",
      descPlaceholder:
        "Write in English, Urdu, or Roman Urdu—or use the voice note button below if typing is difficult. Do not share your name or phone number.",
      childDescLabel: "Tell us in your own words or record your voice",
      childDescPlaceholder:
        "You can write short sentences or record a voice message below. Do not say or write your name or phone number.",
      voiceTitle: "Voice Note (Optional — Helpful if you cannot type)",
      voiceHint:
        "You can speak in Urdu, English, Punjabi, Sindhi, or Pashto (up to 90 seconds). Please do not say your full name or phone number.",
      voiceRecordBtn: "Record voice note",
      voiceStopBtn: "Stop recording",
      voiceReRecordBtn: "Record again",
      voiceRemoveBtn: "Remove voice note",
      voiceRecordingActive: "Recording...",
      voiceRecordedReady: "Voice note ready to send",
      voiceMicDenied:
        "Microphone access was blocked or unavailable. You can still type your report or call 1099 / 15.",
      submitBtn: "Send report safely",
      submittingBtn: "Sending safely...",
      privacyNote:
        "No IP address or device tracker is saved. Your report is routed privately to a matching support organization.",
      successTitle: "Your report has been received safely",
      saveCodeWarning:
        "Save this code now. We show it ONLY ONCE and store only an encrypted hash—if you lose it, nobody can recover it for you.",
      copyCode: "Copy code",
      copied: "Copied",
      routedTo: "Confidentially routed to",
      helplineLabel: "Organization helpline",
      trackNowBtn: "Go to Track a Case",
      clearBtn: "Clear screen & return home",
    },
    track: {
      title: "Track a Case",
      subtitle:
        "Enter the tracking code shown once after your submission. No login is needed.",
      inputLabel: "Tracking code",
      inputPlaceholder: "e.g. SV-XXXXX-XXXXX",
      checkBtn: "Check status",
      checkingBtn: "Checking...",
      notFound:
        "No matching report found for this code. Please verify the exact code you saved.",
      sampleHint: "Testing the demo? Try sample code SV-DEMO-2026.",
      statusHeading: "Current Status",
      assignedTo: "Assigned Organization",
      areaLabel: "City / Area",
      updatedLabel: "Last Updated",
      messageFromOrg: "Message from Support Team",
    },
    rights: {
      title: "Legal Rights & Safety Guide",
      subtitle:
        "Clear, simple information about legal protections for women and children in Pakistan.",
    },
    directory: {
      title: "Partner Organization Directory",
      subtitle:
        "Sample verified shelters, child protection hubs, and legal aid partners across Pakistan.",
      allCities: "All Cities",
      allTypes: "All Focus Areas",
      helpline: "Helpline",
      languages: "Languages",
      citiesCovered: "Cities",
    },
  },
  ur: {
    brand: "سیو وائسز",
    nav: {
      home: "ہوم",
      report: "رپورٹ کریں",
      track: "حالت جانیں",
      rights: "قانونی حقوق",
      directory: "ادارے",
      staff: "اسٹاف پورٹل",
    },
    quickExit: "فوری اخراج",
    quickExitHint: "Esc دو بار",
    languageToggle: "English",
    disguiseOn: "موسم موڈ",
    disguiseOff: "موسم موڈ بند کریں",
    emergencyBannerTitle: "فوری خطرہ ہے؟",
    emergencyBannerText:
      "اگر کسی کی جان کو فوری خطرہ ہو تو فوراً ہنگامی خدمات سے رابطہ کریں:",
    emergencyServices: [
      { label: "پولیس", number: "15" },
      { label: "ریسکیو", number: "1122" },
      { label: "چائلڈ ہیلپ", number: "1098" },
      { label: "انسانی حقوق", number: "1099" },
    ],
    home: {
      eyebrow: "خفیہ اور محفوظ تعاون · پاکستان",
      headline: "آپ اکیلے نہیں ہیں۔ محفوظ رہ کر اپنی بات کہیں۔",
      subtext:
        "اپنا نام یا فون نمبر دیے بغیر گھریلو تشدد، بچوں پر تشدد کی اطلاع دیں یا قانونی سوال پوچھیں۔ مستند مقامی ادارے ہر رپورٹ کا جائزہ لیتے ہیں۔",
      primaryCta: "محفوظ طریقے سے رپورٹ کریں",
      childCta: "بچوں کے لیے آسان فارم",
      trustLine:
        "لاگ ان کی ضرورت نہیں · نام یا فون نمبر نہیں مانگا جاتا · کوئی آئی پی محفوظ نہیں ہوتا",
      cards: {
        trackTitle: "کیس کی صورتحال جانیں",
        trackDesc:
          "رپورٹ بھیجنے کے بعد ملنے والا خفیہ کوڈ درج کر کے پیش رفت دیکھیں۔",
        rightsTitle: "اپنے قانونی حقوق جانیں",
        rightsDesc:
          "پاکستان میں خواتین اور بچوں کے تحفظ کے قوانین کی آسان رہنمائی۔",
        dirTitle: "معاون اداروں کی فہرست",
        dirDesc:
          "اپنے شہر میں محفوظ پناہ گاہیں، چائلڈ پروٹیکشن اور مفت قانونی امداد تلاش کریں۔",
      },
    },
    report: {
      title: "گمنام رپورٹ درج کریں",
      subtitle:
        "صرف وہی تفصیل لکھیں جو آپ کے لیے محفوظ ہو۔ اپنا پورا نام، شناختی کارڈ یا فون نمبر ہرگز نہ لکھیں۔",
      standardMode: "عام فارم",
      childMode: "بچوں کے لیے آسان فارم",
      childGreeting: "آپ یہاں محفوظ ہیں۔ ہمیں بتائیں کیا ہو رہا ہے۔",
      childDangerQ: "کیا ابھی کسی کو چوٹ لگی ہے یا فوری خطرہ ہے؟",
      childDangerYes: "جی ہاں، ابھی فوری مدد چاہیے",
      childDangerUnsure: "مجھے یقین نہیں ہے",
      childDangerNo: "نہیں، ابھی فوری خطرہ نہیں ہے",
      typeLabel: "آپ کس بارے میں بتانا چاہتے ہیں؟",
      cityLabel: "شہر یا علاقہ",
      areaLabel: "صرف علاقے یا محلے کا نام (گھر کا نمبر نہ لکھیں)",
      areaPlaceholder: "مثلاً گلبرگ، کورنگی، جی نائن، سیٹلائٹ ٹاؤن",
      langLabel: "مدد کے لیے ترجیحی زبان",
      descLabel: "صورتحال لکھیں یا آواز میں پیغام (وائس نوٹ) ریکارڈ کریں",
      descPlaceholder:
        "اردو، انگریزی یا رومن اردو میں لکھیں — یا اگر لکھنا مشکل ہو تو نیچے وائس نوٹ ریکارڈ کریں۔ اپنا نام یا فون نمبر نہ لکھیں۔",
      childDescLabel: "اپنے الفاظ میں لکھیں یا آواز ریکارڈ کریں",
      childDescPlaceholder:
        "آپ آسان جملے لکھ سکتے ہیں یا نیچے آواز میں بتا سکتے ہیں۔ اپنا نام یا فون نمبر نہ بتائیں۔",
      voiceTitle: "آواز کا پیغام / وائس نوٹ (اختیاری — اگر لکھنا مشکل ہو)",
      voiceHint:
        "آپ اردو، انگریزی، پنجابی، سندھی یا پشتو میں بول کر بتا سکتی ہیں (زیادہ سے زیادہ 90 سیکنڈ)۔ براہِ کرم اپنا پورا نام یا فون نمبر نہ بولیں۔",
      voiceRecordBtn: "وائس نوٹ ریکارڈ کریں",
      voiceStopBtn: "ریکارڈنگ بند کریں",
      voiceReRecordBtn: "دوبارہ ریکارڈ کریں",
      voiceRemoveBtn: "وائس نوٹ حذف کریں",
      voiceRecordingActive: "ریکارڈنگ جاری ہے...",
      voiceRecordedReady: "وائس نوٹ بھیجنے کے لیے تیار ہے",
      voiceMicDenied:
        "مائیکروفون تک رسائی دستیاب نہیں ہے۔ آپ لکھ کر رپورٹ بھیج سکتی ہیں یا 1099 / 15 پر کال کر سکتی ہیں۔",
      submitBtn: "رپورٹ محفوظ طریقے سے بھیجیں",
      submittingBtn: "محفوظ طریقے سے بھیجا جا رہا ہے...",
      privacyNote:
        "کوئی آئی پی ایڈریس یا ٹریکر محفوظ نہیں کیا جاتا۔ آپ کی رپورٹ خفیہ طور پر متعلقہ معاون ادارے کو بھیجی جاتی ہے۔",
      successTitle: "آپ کی رپورٹ محفوظ طریقے سے موصول ہو گئی ہے",
      saveCodeWarning:
        "یہ کوڈ ابھی محفوظ کر لیں۔ یہ صرف ایک بار دکھایا جاتا ہے اور سرور پر صرف اس کا خفیہ ہیش محفوظ ہوتا ہے۔ اگر یہ گم ہو گیا تو کوئی اسے واپس نہیں لا سکے گا۔",
      copyCode: "کوڈ کاپی کریں",
      copied: "کاپی ہو گیا",
      routedTo: "خفیہ طور پر منتقل کیا گیا",
      helplineLabel: "ادارے کی ہیلپ لائن",
      trackNowBtn: "کیس ٹریک کریں",
      clearBtn: "اسکرین صاف کریں اور ہوم پر جائیں",
    },
    track: {
      title: "کیس کی صورتحال دیکھیں",
      subtitle:
        "رپورٹ جمع کرانے کے بعد ملنے والا خفیہ ٹریکنگ کوڈ درج کریں۔ کسی لاگ ان کی ضرورت نہیں۔",
      inputLabel: "ٹریکنگ کوڈ",
      inputPlaceholder: "مثلاً SV-XXXXX-XXXXX",
      checkBtn: "صورتحال دیکھیں",
      checkingBtn: "تلاش جاری ہے...",
      notFound:
        "اس کوڈ سے کوئی رپورٹ نہیں ملی۔ براہِ کرم اپنا محفوظ کردہ کوڈ دوبارہ چیک کریں۔",
      sampleHint: "ڈیمو دیکھنے کے لیے نمونہ کوڈ SV-DEMO-2026 آزمائیں۔",
      statusHeading: "موجودہ صورتحال",
      assignedTo: "متعلقہ ادارہ",
      areaLabel: "شہر / علاقہ",
      updatedLabel: "آخری اپڈیٹ",
      messageFromOrg: "معاون ٹیم کا پیغام",
    },
    rights: {
      title: "قانونی حقوق اور حفاظتی رہنمائی",
      subtitle:
        "پاکستان میں خواتین اور بچوں کے قانونی تحفظ کے بارے میں سادہ اور واضح معلومات۔",
    },
    directory: {
      title: "شراکت دار اداروں کی ڈائریکٹری",
      subtitle:
        "پاکستان بھر میں بچوں کے تحفظ، خواتین کی پناہ گاہوں اور مفت قانونی امداد کے نمونہ مراکز۔",
      allCities: "تمام شہری علاقے",
      allTypes: "تمام شعبے",
      helpline: "ہیلپ لائن",
      languages: "زبانیں",
      citiesCovered: "شہر",
    },
  },
} as const;
