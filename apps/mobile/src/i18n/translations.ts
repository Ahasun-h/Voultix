export type LanguageCode = "en" | "bn" | "hi" | "es" | "ar" | "fr" | "de";

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  locale: string;
  dir: "ltr" | "rtl";
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: "en",
    name: "English",
    nativeName: "English (US)",
    flag: "🇺🇸",
    locale: "en-US",
    dir: "ltr",
  },
  {
    code: "bn",
    name: "Bengali",
    nativeName: "বাংলা (বাংলাদেশ)",
    flag: "🇧🇩",
    locale: "bn-BD",
    dir: "ltr",
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिन्दी (भारत)",
    flag: "🇮🇳",
    locale: "hi-IN",
    dir: "ltr",
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    flag: "🇪🇸",
    locale: "es-ES",
    dir: "ltr",
  },
  {
    code: "ar",
    name: "Arabic",
    nativeName: "العربية",
    flag: "🇦🇪",
    locale: "ar-AE",
    dir: "rtl",
  },
  {
    code: "fr",
    name: "French",
    nativeName: "Français",
    flag: "🇫🇷",
    locale: "fr-FR",
    dir: "ltr",
  },
  {
    code: "de",
    name: "German",
    nativeName: "Deutsch",
    flag: "🇩🇪",
    locale: "de-DE",
    dir: "ltr",
  },
];

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    // Navigation
    "nav.overview": "Overview",
    "nav.expenses": "Expenses",
    "nav.budgets": "Budgets",
    "nav.accounts": "Accounts",
    "nav.all_hubs": "All Hubs",
    "nav.scanner": "Receipt Scanner",
    "nav.advisor": "AI Advisor",
    "nav.loans": "Loans & Debt",
    "nav.vaults": "Financial Vaults",
    "nav.recurring": "Recurring Rules",
    "nav.analytics": "Analytics",
    "nav.investment": "Investments",
    "nav.income": "Income Streams",
    "nav.ai_guide": "AI Financial Guide",

    // Header & Meta
    "header.wealth_hub": "Personal Wealth Hub",
    "header.suite": "Executive Financial Suite",
    "header.sync": "Live Bidirectional Sync",
    "header.cloud_connected": "Cloud Synced",
    "header.locked": "Vault Locked",
    "header.unlocked": "Vault Unlocked",
    "header.search_placeholder": "Search ledger, cards, receipts...",

    // Quick Stats
    "overview.net_liquid": "Net Liquid Worth",
    "overview.monthly_inflow": "Monthly Inflow",
    "overview.monthly_outflow": "Monthly Outflow",
    "overview.runway": "Financial Runway",
    "overview.health_score": "Health Score",
    "overview.months": "months",
    "overview.burn_rate": "burn rate",

    // Actions
    "action.record_expense": "Record Expense",
    "action.record_income": "Record Income",
    "action.scan_receipt": "Scan Bill / OCR",
    "action.manage_budgets": "Manage Budgets",
    "action.rebalance": "AI Rebalance",
    "action.sweep": "Month-End Sweep",
    "action.add_account": "Add Bank Account",
    "action.add_card": "Add Payment Card",
    "action.add_loan": "Add Bank Loan",
    "action.add_stream": "Add Income Stream",
    "action.confirm": "Confirm",
    "action.cancel": "Cancel",
    "action.save": "Save Changes",
    "action.delete": "Delete",
    "action.view_all": "View All",

    // Sections
    "section.quick_actions": "Autonomous AI Quick Actions",
    "section.budget_status": "Monthly Budget Status",
    "section.recent_activity": "Recent Ledger Activity",
    "section.financial_runway": "Real-Time Cash Runway",
    "section.core_ledger": "Core Financial Ledger",
    "section.smart_planning": "Smart AI Planning",
    "section.assets_liabilities": "Assets & Liabilities",
    "section.workspace_controls": "Workspace Controls",

    // Expenses Tab
    "expenses.title": "Daily Expenses",
    "expenses.search_placeholder": "Search transactions, merchants...",
    "expenses.filter_all": "ALL",
    "expenses.filter_needs": "NEEDS",
    "expenses.filter_wants": "WANTS",
    "expenses.filter_savings": "SAVINGS",
    "expenses.showing": "Showing {count} records",
    "expenses.total": "Total",
    "expenses.empty_title": "No Transactions Found",
    "expenses.empty_sub": "No records in Firestore. Tap + to log one.",
    "expenses.delete_title": "Delete Expense",
    "expenses.delete_msg": "Remove {name} ({amount})?",

    // Budget Tab
    "budget.active_monthly": "Active Monthly Budget",
    "budget.spent_badge": "{percent}% Spent",
    "budget.warning_limit": "Approaching limit ({percent}%). AI rebalancing recommended.",
    "budget.rebalance_btn": "AI Rebalance",
    "budget.sweep_btn": "Month-End Sweep",
    "budget.allocated": "Allocated",
    "budget.spent": "Spent",
    "budget.remaining": "Remaining",

    // Accounts Tab
    "accounts.capital_header": "Capital & Liquid Accounts",
    "accounts.total_bank": "Total Bank & Cash Balances",
    "accounts.credit_owed": "Credit Owed",
    "accounts.available_credit": "Available Credit",
    "accounts.net_liquid": "Net Liquid",
    "accounts.tab_all": "All",
    "accounts.tab_banks": "Bank Accounts",
    "accounts.tab_cards": "Credit Cards",
    "accounts.tab_cash": "Cash & Wallets",
    "accounts.add_btn": "+ Add Account / Card",

    // Subscriptions
    "sub.title": "Voultix Membership Plans",
    "sub.subtitle": "Autonomous financial intelligence & ad-free experience",
    "sub.pro_title": "Voultix Pro VIP",
    "sub.pro_sub": "Complete Autonomous Financial Armor",
    "sub.free_title": "Free Starter",
    "sub.free_sub": "Manual Tracking with AdMob Sponsorship",
    "sub.active_plan": "Current Active Plan",
    "sub.upgrade_pro": "Upgrade to Pro VIP (Ad-Free)",
    "sub.downgrade_free": "Downgrade to Free",
    "sub.ad_free_guarantee": "Zero Ads Guarantee: Automatically removes all AdMob ads",

    // AdMob
    "admob.sponsored": "Sponsored",
    "admob.partner": "Google AdMob Partner",
    "admob.test_mode": "TEST AD",
    "admob.remove_ads": "👑 Remove Ads with Pro VIP",

    // Language Modal
    "lang.modal_title": "Select Language & Locale",
    "lang.modal_subtitle": "Real-time interface translation and local currency & number formatting.",
    "lang.active": "Active",
    "lang.preview": "Locale Format Preview",
    "lang.switch_success": "Interface language updated successfully.",
  },

  bn: {
    // Navigation
    "nav.overview": "ওভারভিউ",
    "nav.expenses": "দৈনিক খরচ",
    "nav.budgets": "বাজেট প্ল্যানার",
    "nav.accounts": "অ্যাকাউন্ট ও কার্ড",
    "nav.all_hubs": "সমস্ত হাব",
    "nav.scanner": "রসিদ স্ক্যানার",
    "nav.advisor": "এআই উপদেষ্টা",
    "nav.loans": "ঋণ ও দেনা",
    "nav.vaults": "আর্থিক ভল্ট",
    "nav.recurring": "পুনরাবৃত্ত খরচ",
    "nav.analytics": "অ্যানালিটিক্স",
    "nav.investment": "বিনিয়োগ হাব",
    "nav.income": "আয়ের উৎস",
    "nav.ai_guide": "এআই আর্থিক নির্দেশিকা",

    // Header & Meta
    "header.wealth_hub": "ব্যক্তিগত সম্পদ হাব",
    "header.suite": "এক্সিকিউটিভ ফিন্যান্সিয়াল স্যুট",
    "header.sync": "লাইভ ক্লাউড সিঙ্ক",
    "header.cloud_connected": "ক্লাউডে সংযুক্ত",
    "header.locked": "ভল্ট সুরক্ষিত",
    "header.unlocked": "ভল্ট উন্মুক্ত",
    "header.search_placeholder": "লেনদেন, কার্ড বা রসিদ খুঁজুন...",

    // Quick Stats
    "overview.net_liquid": "নেট নগদ তহবিল",
    "overview.monthly_inflow": "মাসিক মোট আয়",
    "overview.monthly_outflow": "মাসিক মোট খরচ",
    "overview.runway": "আর্থিক রানওয়ে",
    "overview.health_score": "আর্থিক স্বাস্থ্য",
    "overview.months": "মাস",
    "overview.burn_rate": "খরচের হার",

    // Actions
    "action.record_expense": "খরচ রেকর্ড করুন",
    "action.record_income": "আয় যোগ করুন",
    "action.scan_receipt": "রসিদ স্ক্যান করুন",
    "action.manage_budgets": "বাজেট পরিচালনা",
    "action.rebalance": "এআই ভারসাম্য",
    "action.sweep": "মাসান্তিক সঞ্চয়",
    "action.add_account": "ব্যাংক যোগ করুন",
    "action.add_card": "কার্ড যোগ করুন",
    "action.add_loan": "ঋণ যোগ করুন",
    "action.add_stream": "নতুন আয় যোগ করুন",
    "action.confirm": "নিশ্চিত করুন",
    "action.cancel": "বাতিল",
    "action.save": "সংরক্ষণ করুন",
    "action.delete": "মুছুন",
    "action.view_all": "সব দেখুন",

    // Sections
    "section.quick_actions": "স্মার্ট দ্রুত অ্যাকশন",
    "section.budget_status": "মাসিক বাজেট স্থিতি",
    "section.recent_activity": "সাম্প্রতিক লেনদেন সমূহ",
    "section.financial_runway": "রিয়েল-টাইম ক্যাশ রানওয়ে",
    "section.core_ledger": "মূল আর্থিক খাতা",
    "section.smart_planning": "স্মার্ট এআই পরিকল্পনা",
    "section.assets_liabilities": "সম্পদ ও দায়দেনা",
    "section.workspace_controls": "ওয়ার্কস্পেস সেটিংস",

    // Expenses Tab
    "expenses.title": "দৈনিক খরচ",
    "expenses.search_placeholder": "লেনদেন বা মার্চেন্ট খুঁজুন...",
    "expenses.filter_all": "সকল",
    "expenses.filter_needs": "প্রয়োজন",
    "expenses.filter_wants": "ইচ্ছা",
    "expenses.filter_savings": "সঞ্চয়",
    "expenses.showing": "{count}টি রেকর্ড দেখানো হচ্ছে",
    "expenses.total": "মোট",
    "expenses.empty_title": "কোনো লেনদেন পাওয়া যায়নি",
    "expenses.empty_sub": "এখনও কোনো খরচ নেই। + চেপে যোগ করুন।",
    "expenses.delete_title": "খরচ মুছুন",
    "expenses.delete_msg": "{name} ({amount}) মুছে ফেলবেন?",

    // Budget Tab
    "budget.active_monthly": "সক্রিয় মাসিক বাজেট",
    "budget.spent_badge": "{percent}% ব্যয়িত",
    "budget.warning_limit": "সীমার কাছাকাছি ({percent}%)। এআই পুনর্বিন্যাস সুপারিশ করা হয়েছে।",
    "budget.rebalance_btn": "এআই ভারসাম্য",
    "budget.sweep_btn": "মাসান্তিক সঞ্চয়",
    "budget.allocated": "বরাদ্দ",
    "budget.spent": "ব্যয়িত",
    "budget.remaining": "অবশিষ্ট",

    // Accounts Tab
    "accounts.capital_header": "মূলধন ও নগদ অ্যাকাউন্ট",
    "accounts.total_bank": "মোট ব্যাংক ও নগদ ব্যালেন্স",
    "accounts.credit_owed": "ক্রেডিট দেনা",
    "accounts.available_credit": "ব্যবহারযোগ্য ক্রেডিট",
    "accounts.net_liquid": "নেট নগদ তহবিল",
    "accounts.tab_all": "সকল",
    "accounts.tab_banks": "ব্যাংক অ্যাকাউন্ট",
    "accounts.tab_cards": "ক্রেডিট কার্ড",
    "accounts.tab_cash": "নগদ ও ওয়ালেট",
    "accounts.add_btn": "+ অ্যাকাউন্ট বা কার্ড যোগ করুন",

    // Subscriptions
    "sub.title": "ভলটিক্স সদস্যপদ প্ল্যান",
    "sub.subtitle": "স্বয়ংক্রিয় আর্থিক বুদ্ধিমত্তা ও অ্যাড-মুক্ত অভিজ্ঞতা",
    "sub.pro_title": "ভলটিক্স প্রো ভিআইপি",
    "sub.pro_sub": "সম্পূর্ণ স্বয়ংক্রিয় আর্থিক বর্ম",
    "sub.free_title": "ফ্রি স্টার্টার",
    "sub.free_sub": "অ্যাডমব স্পন্সরশিপ সহ সাধারণ ট্র্যাকিং",
    "sub.active_plan": "বর্তমান সক্রিয় প্ল্যান",
    "sub.upgrade_pro": "প্রো ভিআইপি-তে আপগ্রেড (বিজ্ঞাপন মুক্ত)",
    "sub.downgrade_free": "ফ্রি প্ল্যানে ফিরে যান",
    "sub.ad_free_guarantee": "১০০% বিজ্ঞাপন মুক্ত: অ্যাডমব ব্যানার ও বিজ্ঞাপন বন্ধ",

    // AdMob
    "admob.sponsored": "স্পন্সরকৃত",
    "admob.partner": "গুগল অ্যাডমব পার্টনার",
    "admob.test_mode": "টেস্ট অ্যাড",
    "admob.remove_ads": "👑 প্রো-তে আপগ্রেড করে বিজ্ঞাপন সরান",

    // Language Modal
    "lang.modal_title": "ভাষা ও অঞ্চল নির্বাচন",
    "lang.modal_subtitle": "তাৎক্ষণিক ইন্টারফেস রূপান্তর ও স্থানীয় মুদ্রা এবং সংখ্যা ফরম্যাটিং।",
    "lang.active": "সক্রিয়",
    "lang.preview": "লোকাল ফরম্যাট প্রিভিউ",
    "lang.switch_success": "ইন্টারফেস ভাষা সফলভাবে পরিবর্তন করা হয়েছে।",
  },

  hi: {
    // Navigation
    "nav.overview": "अवलोकन",
    "nav.expenses": "दैनिक खर्च",
    "nav.budgets": "बजट योजनाकार",
    "nav.accounts": "खाते और कार्ड",
    "nav.all_hubs": "सभी हब",
    "nav.scanner": "रसीद स्कैनर",
    "nav.advisor": "एआई सलाहकार",
    "nav.loans": "ऋण और देयताएं",
    "nav.vaults": "वित्तीय वॉल्ट",
    "nav.recurring": "आवर्ती नियम",
    "nav.analytics": "एनालिटिक्स",
    "nav.investment": "निवेश",
    "nav.income": "आय के स्रोत",
    "nav.ai_guide": "एआई वित्तीय गाइड",

    // Header & Meta
    "header.wealth_hub": "व्यक्तिगत वेल्थ हब",
    "header.suite": "एग्जीक्यूटिव फाइनेंशियल सुइट",
    "header.sync": "लाइव क्लाउड सिंक",
    "header.cloud_connected": "क्लाउड कनेक्टेड",
    "header.locked": "वॉल्ट लॉक है",
    "header.unlocked": "वॉल्ट अनलॉक है",
    "header.search_placeholder": "लेनदेन, कार्ड या रसीद खोजें...",

    // Quick Stats
    "overview.net_liquid": "शुद्ध तरल संपत्ति",
    "overview.monthly_inflow": "मासिक कुल आय",
    "overview.monthly_outflow": "मासिक कुल खर्च",
    "overview.runway": "वित्तीय रनवे",
    "overview.health_score": "वित्तीय स्वास्थ्य",
    "overview.months": "महीने",
    "overview.burn_rate": "खर्च दर",

    // Actions
    "action.record_expense": "खर्च दर्ज करें",
    "action.record_income": "आय दर्ज करें",
    "action.scan_receipt": "रसीद स्कैन करें",
    "action.manage_budgets": "बजट प्रबंधित करें",
    "action.rebalance": "एआई पुनर्संतुलन",
    "action.sweep": "महीने का अंत स्वीप",
    "action.add_account": "बैंक खाता जोड़ें",
    "action.add_card": "कार्ड जोड़ें",
    "action.add_loan": "ऋण जोड़ें",
    "action.add_stream": "आय स्रोत जोड़ें",
    "action.confirm": "पुष्टि करें",
    "action.cancel": "रद्द करें",
    "action.save": "सहेजें",
    "action.delete": "हटाएं",
    "action.view_all": "सभी देखें",

    // Sections
    "section.quick_actions": "त्वरित एआई क्रियाएं",
    "section.budget_status": "मासिक बजट स्थिति",
    "section.recent_activity": "हाल की गतिविधि",
    "section.financial_runway": "वास्तविक समय कैश रनवे",
    "section.core_ledger": "मुख्य वित्तीय लेज़र",
    "section.smart_planning": "स्मार्ट एआई योजना",
    "section.assets_liabilities": "संपत्ति और देनदारियां",
    "section.workspace_controls": "कार्यक्षेत्र नियंत्रण",

    // Expenses Tab
    "expenses.title": "दैनिक खर्च",
    "expenses.search_placeholder": "लेनदेन खोजें...",
    "expenses.filter_all": "सभी",
    "expenses.filter_needs": "ज़रूरतें",
    "expenses.filter_wants": "इच्छाएं",
    "expenses.filter_savings": "बचत",
    "expenses.showing": "{count} रिकॉर्ड दिखाए जा रहे हैं",
    "expenses.total": "कुल",
    "expenses.empty_title": "कोई लेन-देन नहीं मिला",
    "expenses.empty_sub": "अभी कोई रिकॉर्ड नहीं है। + दबाकर जोड़ें।",
    "expenses.delete_title": "खर्च हटाएं",
    "expenses.delete_msg": "{name} ({amount}) हटाएं?",

    // Budget Tab
    "budget.active_monthly": "सक्रिय मासिक बजट",
    "budget.spent_badge": "{percent}% खर्च",
    "budget.warning_limit": "सीमा के करीब ({percent}%)। एआई पुनर्संतुलन अनुशंसित।",
    "budget.rebalance_btn": "एआई पुनर्संतुलन",
    "budget.sweep_btn": "स्वीप करें",
    "budget.allocated": "आवंटित",
    "budget.spent": "खर्च",
    "budget.remaining": "शेष",

    // Accounts Tab
    "accounts.capital_header": "पूंजी और तरल खाते",
    "accounts.total_bank": "कुल बैंक और नकद शेष",
    "accounts.credit_owed": "क्रेडिट देनदारी",
    "accounts.available_credit": "उपलब्ध क्रेडिट",
    "accounts.net_liquid": "शुद्ध तरल संपत्ति",
    "accounts.tab_all": "सभी",
    "accounts.tab_banks": "बैंक खाते",
    "accounts.tab_cards": "क्रेडिट कार्ड",
    "accounts.tab_cash": "नकद और वॉलेट",
    "accounts.add_btn": "+ खाता या कार्ड जोड़ें",

    // Subscriptions
    "sub.title": "सदस्यता योजनाएं",
    "sub.subtitle": "वित्तीय बुद्धिमत्ता और विज्ञापन-मुक्त अनुभव",
    "sub.pro_title": "वोल्टिक्स प्रो वीआईपी",
    "sub.pro_sub": "पूर्ण वित्तीय सुरक्षा",
    "sub.free_title": "फ्री स्टार्टर",
    "sub.free_sub": "एडमॉब विज्ञापनों के साथ बुनियादी ट्रैकिंग",
    "sub.active_plan": "वर्तमान योजना",
    "sub.upgrade_pro": "प्रो वीआईपी में अपग्रेड (विज्ञापन-मुक्त)",
    "sub.downgrade_free": "फ्री योजना में वापस जाएं",
    "sub.ad_free_guarantee": "शून्य विज्ञापन गारंटी: सभी एडमॉब विज्ञापन हटाएं",

    // AdMob
    "admob.sponsored": "प्रायोजित",
    "admob.partner": "गूगल एडमॉब पार्टनर",
    "admob.test_mode": "टेस्ट एड",
    "admob.remove_ads": "👑 प्रो में अपग्रेड करके विज्ञापन हटाएं",

    // Language Modal
    "lang.modal_title": "भाषा और क्षेत्र चुनें",
    "lang.modal_subtitle": "वास्तविक समय अनुवाद और स्थानीय संख्या प्रारूप।",
    "lang.active": "सक्रिय",
    "lang.preview": "क्षेत्र प्रारूप पूर्वावलोकन",
    "lang.switch_success": "भाषा सफलतापूर्वक बदल दी गई है।",
  },

  es: {
    // Navigation
    "nav.overview": "Resumen",
    "nav.expenses": "Gastos",
    "nav.budgets": "Presupuestos",
    "nav.accounts": "Cuentas y Tarjetas",
    "nav.all_hubs": "Todos los Módulos",
    "nav.scanner": "Escanear Recibos",
    "nav.advisor": "Asesor IA",
    "nav.loans": "Préstamos y Deuda",
    "nav.vaults": "Bóvedas Financieras",
    "nav.recurring": "Gastos Recurrentes",
    "nav.analytics": "Análisis",
    "nav.investment": "Inversiones",
    "nav.income": "Ingresos",
    "nav.ai_guide": "Guía Financiera IA",

    // Header & Meta
    "header.wealth_hub": "Centro de Riqueza Personal",
    "header.suite": "Suite Financiera Ejecutiva",
    "header.sync": "Sincronización en la Nube",
    "header.cloud_connected": "Nube Conectada",
    "header.locked": "Bóveda Bloqueada",
    "header.unlocked": "Bóveda Desbloqueada",
    "header.search_placeholder": "Buscar transacciones, tarjetas...",

    // Quick Stats
    "overview.net_liquid": "Patrimonio Líquido Neto",
    "overview.monthly_inflow": "Ingresos Mensuales",
    "overview.monthly_outflow": "Gastos Mensuales",
    "overview.runway": "Pista Financiera",
    "overview.health_score": "Salud Financiera",
    "overview.months": "meses",
    "overview.burn_rate": "tasa de gasto",

    // Actions
    "action.record_expense": "Registrar Gasto",
    "action.record_income": "Registrar Ingreso",
    "action.scan_receipt": "Escanear Factura",
    "action.manage_budgets": "Gestionar Presupuestos",
    "action.rebalance": "Rebalanceo IA",
    "action.sweep": "Barrido de Fin de Mes",
    "action.add_account": "Agregar Cuenta",
    "action.add_card": "Agregar Tarjeta",
    "action.add_loan": "Agregar Préstamo",
    "action.add_stream": "Agregar Fuente de Ingreso",
    "action.confirm": "Confirmar",
    "action.cancel": "Cancelar",
    "action.save": "Guardar",
    "action.delete": "Eliminar",
    "action.view_all": "Ver Todo",

    // Sections
    "section.quick_actions": "Acciones Rápidas IA",
    "section.budget_status": "Estado del Presupuesto",
    "section.recent_activity": "Actividad Reciente",
    "section.financial_runway": "Pista de Efectivo en Vivo",
    "section.core_ledger": "Libro Mayor Principal",
    "section.smart_planning": "Planificación Inteligente",
    "section.assets_liabilities": "Activos y Pasivos",
    "section.workspace_controls": "Controles del Espacio",

    // Expenses Tab
    "expenses.title": "Gastos Diarios",
    "expenses.search_placeholder": "Buscar transacciones o comercios...",
    "expenses.filter_all": "TODOS",
    "expenses.filter_needs": "NECESIDADES",
    "expenses.filter_wants": "DESEOS",
    "expenses.filter_savings": "AHORRO",
    "expenses.showing": "Mostrando {count} registros",
    "expenses.total": "Total",
    "expenses.empty_title": "No hay transacciones",
    "expenses.empty_sub": "Sin registros en la nube. Toca + para agregar.",
    "expenses.delete_title": "Eliminar Gasto",
    "expenses.delete_msg": "¿Eliminar {name} ({amount})?",

    // Budget Tab
    "budget.active_monthly": "Presupuesto Mensual Activo",
    "budget.spent_badge": "{percent}% Gastado",
    "budget.warning_limit": "Cerca del límite ({percent}%). Rebalanceo recomendado.",
    "budget.rebalance_btn": "Rebalancear",
    "budget.sweep_btn": "Barrido Fin de Mes",
    "budget.allocated": "Asignado",
    "budget.spent": "Gastado",
    "budget.remaining": "Restante",

    // Accounts Tab
    "accounts.capital_header": "Cuentas y Capital Líquido",
    "accounts.total_bank": "Total en Bancos y Efectivo",
    "accounts.credit_owed": "Deuda de Crédito",
    "accounts.available_credit": "Crédito Disponible",
    "accounts.net_liquid": "Líquido Neto",
    "accounts.tab_all": "Todos",
    "accounts.tab_banks": "Cuentas Bancarias",
    "accounts.tab_cards": "Tarjetas",
    "accounts.tab_cash": "Efectivo y Billeteras",
    "accounts.add_btn": "+ Agregar Cuenta o Tarjeta",

    // Subscriptions
    "sub.title": "Planes de Membresía Voultix",
    "sub.subtitle": "Inteligencia financiera sin publicidad",
    "sub.pro_title": "Voultix Pro VIP",
    "sub.pro_sub": "Blindaje Financiero Autónomo",
    "sub.free_title": "Starter Gratuito",
    "sub.free_sub": "Seguimiento manual con anuncios AdMob",
    "sub.active_plan": "Plan Activo",
    "sub.upgrade_pro": "Mejorar a Pro VIP (Sin Anuncios)",
    "sub.downgrade_free": "Bajar a Gratuito",
    "sub.ad_free_guarantee": "Cero Publicidad: Elimina todos los anuncios de AdMob",

    // AdMob
    "admob.sponsored": "Patrocinado",
    "admob.partner": "Socio Google AdMob",
    "admob.test_mode": "ANUNCIO DE PRUEBA",
    "admob.remove_ads": "👑 Quitar anuncios con Pro",

    // Language Modal
    "lang.modal_title": "Seleccionar Idioma y Región",
    "lang.modal_subtitle": "Traducción inmediata de interfaz y formatos regionales.",
    "lang.active": "Activo",
    "lang.preview": "Vista Previa de Formato",
    "lang.switch_success": "Idioma actualizado correctamente.",
  },

  ar: {
    // Navigation
    "nav.overview": "نظرة عامة",
    "nav.expenses": "المصاريف",
    "nav.budgets": "الميزانية",
    "nav.accounts": "الحسابات والبطاقات",
    "nav.all_hubs": "جميع الأقسام",
    "nav.scanner": "ماسح الفواتير",
    "nav.advisor": "مستشار الذكاء الاصطناعي",
    "nav.loans": "القروض والديون",
    "nav.vaults": "الخزائن المالية",
    "nav.recurring": "المصاريف المتكررة",
    "nav.analytics": "التحليلات",
    "nav.investment": "الاستثمارات",
    "nav.income": "مصادر الدخل",
    "nav.ai_guide": "دليل مالي ذكي",

    // Header & Meta
    "header.wealth_hub": "مركز الثروة الشخصية",
    "header.suite": "الجناح المالي التنفيذي",
    "header.sync": "مزامنة سحابية حية",
    "header.cloud_connected": "متصل بالسحابة",
    "header.locked": "الخزنة مقفلة",
    "header.unlocked": "الخزنة مفتوحة",
    "header.search_placeholder": "ابحث في المعاملات والبطاقات...",

    // Quick Stats
    "overview.net_liquid": "صافي السيولة النقدية",
    "overview.monthly_inflow": "إجمالي الدخل الشهري",
    "overview.monthly_outflow": "إجمالي المصاريف الشهرية",
    "overview.runway": "مدرج الأمان المالي",
    "overview.health_score": "الصحة المالية",
    "overview.months": "أشهر",
    "overview.burn_rate": "معدل الحرق",

    // Actions
    "action.record_expense": "تسجيل مصروف",
    "action.record_income": "تسجيل دخل",
    "action.scan_receipt": "مسح الفاتورة",
    "action.manage_budgets": "إدارة الميزانية",
    "action.rebalance": "إعادة التوازن الذكي",
    "action.sweep": "تحويل فائض الشهر",
    "action.add_account": "إضافة حساب بنكي",
    "action.add_card": "إضافة بطاقة",
    "action.add_loan": "إضافة قرض",
    "action.add_stream": "إضافة مصدر دخل",
    "action.confirm": "تأكيد",
    "action.cancel": "إلغاء",
    "action.save": "حفظ",
    "action.delete": "حذف",
    "action.view_all": "عرض الكل",

    // Sections
    "section.quick_actions": "إجراءات ذكية سريعة",
    "section.budget_status": "حالة الميزانية الشهرية",
    "section.recent_activity": "أحدث المعاملات",
    "section.financial_runway": "المدرج المالي المباشر",
    "section.core_ledger": "السجل المالي الرئيسي",
    "section.smart_planning": "التخطيط المالي الذكي",
    "section.assets_liabilities": "الأصول والخصوم",
    "section.workspace_controls": "إعدادات مساحة العمل",

    // Expenses Tab
    "expenses.title": "المصاريف اليومية",
    "expenses.search_placeholder": "ابحث في المعاملات...",
    "expenses.filter_all": "الكل",
    "expenses.filter_needs": "احتياجات",
    "expenses.filter_wants": "رغبات",
    "expenses.filter_savings": "مدخرات",
    "expenses.showing": "عرض {count} سجل",
    "expenses.total": "الإجمالي",
    "expenses.empty_title": "لم يتم العثور على معاملات",
    "expenses.empty_sub": "لا توجد معاملات مسجلة. اضغط + للإضافة.",
    "expenses.delete_title": "حذف المصروف",
    "expenses.delete_msg": "حذف {name} ({amount})؟",

    // Budget Tab
    "budget.active_monthly": "الميزانية الشهرية النشطة",
    "budget.spent_badge": "{percent}% تم صرفه",
    "budget.warning_limit": "اقتربت من الحد ({percent}%). يوصى بإعادة التوازن.",
    "budget.rebalance_btn": "إعادة التوازن",
    "budget.sweep_btn": "تحويل الفائض",
    "budget.allocated": "المخصص",
    "budget.spent": "المصروف",
    "budget.remaining": "المتبقي",

    // Accounts Tab
    "accounts.capital_header": "الحسابات المالية والسيولة",
    "accounts.total_bank": "إجمالي الأرصدة البنكية والنقدية",
    "accounts.credit_owed": "ديون البطاقات",
    "accounts.available_credit": "الائتمان المتاح",
    "accounts.net_liquid": "صافي السيولة النقدية",
    "accounts.tab_all": "الكل",
    "accounts.tab_banks": "الحسابات البنكية",
    "accounts.tab_cards": "بطاقات الائتمان",
    "accounts.tab_cash": "النقد والمحافظ",
    "accounts.add_btn": "+ إضافة حساب أو بطاقة",

    // Subscriptions
    "sub.title": "خطط العضوية",
    "sub.subtitle": "ذكاء مالي فائق بدون إعلانات",
    "sub.pro_title": "فولتكس برو VIP",
    "sub.pro_sub": "الحماية المالية الشاملة",
    "sub.free_title": "الباقة المجانية",
    "sub.free_sub": "تتبع يدوي مع إعلانات AdMob",
    "sub.active_plan": "الباقة الحالية",
    "sub.upgrade_pro": "الترقية إلى برو VIP (بدون إعلانات)",
    "sub.downgrade_free": "الرجوع للباقة المجانية",
    "sub.ad_free_guarantee": "خالية تماماً من الإعلانات: إزالة كافة إعلانات AdMob",

    // AdMob
    "admob.sponsored": "إعلان مروّج",
    "admob.partner": "شريك Google AdMob",
    "admob.test_mode": "إعلان تجريبي",
    "admob.remove_ads": "👑 إزالة الإعلانات مع برو VIP",

    // Language Modal
    "lang.modal_title": "اختر اللغة والمنطقة",
    "lang.modal_subtitle": "تطبيق فوري للترجمة وتنسيقات الأرقام المحلية.",
    "lang.active": "نشط",
    "lang.preview": "معاينة التنسيق المحلي",
    "lang.switch_success": "تم تحديث لغة الواجهة بنجاح.",
  },

  fr: {
    // Navigation
    "nav.overview": "Vue d'ensemble",
    "nav.expenses": "Dépenses",
    "nav.budgets": "Budgets",
    "nav.accounts": "Comptes et Cartes",
    "nav.all_hubs": "Tous les Hubs",
    "nav.scanner": "Scanner de Reçus",
    "nav.advisor": "Conseiller IA",
    "nav.loans": "Prêts et Dettes",
    "nav.vaults": "Coffres Financiers",
    "nav.recurring": "Règles Récurrentes",
    "nav.analytics": "Analyses",
    "nav.investment": "Investissements",
    "nav.income": "Sources de Revenus",
    "nav.ai_guide": "Guide Financier IA",

    // Header & Meta
    "header.wealth_hub": "Centre de Gestion de Patrimoine",
    "header.suite": "Suite Financière Exécutive",
    "header.sync": "Synchronisation Cloud Active",
    "header.cloud_connected": "Connecté au Cloud",
    "header.locked": "Coffre Verrouillé",
    "header.unlocked": "Coffre Déverrouillé",
    "header.search_placeholder": "Rechercher transactions, cartes...",

    // Quick Stats
    "overview.net_liquid": "Liquidités Nettes",
    "overview.monthly_inflow": "Revenus Mensuels",
    "overview.monthly_outflow": "Dépenses Mensuelles",
    "overview.runway": "Piste Financière",
    "overview.health_score": "Santé Financière",
    "overview.months": "mois",
    "overview.burn_rate": "taux de dépenses",

    // Actions
    "action.record_expense": "Enregistrer Dépense",
    "action.record_income": "Enregistrer Revenu",
    "action.scan_receipt": "Scanner Reçu",
    "action.manage_budgets": "Gérer les Budgets",
    "action.rebalance": "Rééquilibrage IA",
    "action.sweep": "Balayage Fin de Mois",
    "action.add_account": "Ajouter Compte",
    "action.add_card": "Ajouter Carte",
    "action.add_loan": "Ajouter Prêt",
    "action.add_stream": "Ajouter Source de Revenu",
    "action.confirm": "Confirmer",
    "action.cancel": "Annuler",
    "action.save": "Enregistrer",
    "action.delete": "Supprimer",
    "action.view_all": "Voir Tout",

    // Sections
    "section.quick_actions": "Actions Rapides IA",
    "section.budget_status": "Statut du Budget Mensuel",
    "section.recent_activity": "Activité Récente",
    "section.financial_runway": "Piste de Trésorerie en Direct",
    "section.core_ledger": "Grand Livre Financier",
    "section.smart_planning": "Planification Intelligente IA",
    "section.assets_liabilities": "Actifs et Passifs",
    "section.workspace_controls": "Contrôles de l'Espace",

    // Expenses Tab
    "expenses.title": "Dépenses Quotidiennes",
    "expenses.search_placeholder": "Rechercher des transactions...",
    "expenses.filter_all": "TOUT",
    "expenses.filter_needs": "BESOINS",
    "expenses.filter_wants": "ENVIES",
    "expenses.filter_savings": "ÉPARGNE",
    "expenses.showing": "{count} enregistrements affichés",
    "expenses.total": "Total",
    "expenses.empty_title": "Aucune transaction",
    "expenses.empty_sub": "Aucun enregistrement cloud. Touchez + pour en ajouter.",
    "expenses.delete_title": "Supprimer la dépense",
    "expenses.delete_msg": "Supprimer {name} ({amount}) ?",

    // Budget Tab
    "budget.active_monthly": "Budget Mensuel Actif",
    "budget.spent_badge": "{percent}% Dépensé",
    "budget.warning_limit": "Limite approchée ({percent}%). Rééquilibrage conseillé.",
    "budget.rebalance_btn": "Rééquilibrer IA",
    "budget.sweep_btn": "Balayage Fin de Mois",
    "budget.allocated": "Alloué",
    "budget.spent": "Dépensé",
    "budget.remaining": "Restant",

    // Accounts Tab
    "accounts.capital_header": "Comptes de Capital et Liquidités",
    "accounts.total_bank": "Total Banque et Espèces",
    "accounts.credit_owed": "Crédit Dû",
    "accounts.available_credit": "Crédit Disponible",
    "accounts.net_liquid": "Liquidités Nettes",
    "accounts.tab_all": "Tous",
    "accounts.tab_banks": "Comptes Bancaires",
    "accounts.tab_cards": "Cartes de Crédit",
    "accounts.tab_cash": "Espèces et Portefeuilles",
    "accounts.add_btn": "+ Ajouter Compte / Carte",

    // Subscriptions
    "sub.title": "Abonnements Voultix",
    "sub.subtitle": "Intelligence financière sans publicité",
    "sub.pro_title": "Voultix Pro VIP",
    "sub.pro_sub": "Bouclier Financier Autonome",
    "sub.free_title": "Gratuit Starter",
    "sub.free_sub": "Suivi manuel avec publicités AdMob",
    "sub.active_plan": "Formule Actuelle",
    "sub.upgrade_pro": "Passer à Pro VIP (Sans Pub)",
    "sub.downgrade_free": "Revenir à la formule gratuite",
    "sub.ad_free_guarantee": "100% Sans Publicité : Supprime toutes les pubs AdMob",

    // AdMob
    "admob.sponsored": "Sponsorisé",
    "admob.partner": "Partenaire Google AdMob",
    "admob.test_mode": "PUB DE TEST",
    "admob.remove_ads": "👑 Supprimer les pubs avec Pro",

    // Language Modal
    "lang.modal_title": "Sélectionner la Langue et Région",
    "lang.modal_subtitle": "Traduction immédiate et mise en forme des nombres et dates.",
    "lang.active": "Actif",
    "lang.preview": "Aperçu du Format Local",
    "lang.switch_success": "Langue de l'interface mise à jour.",
  },

  de: {
    // Navigation
    "nav.overview": "Übersicht",
    "nav.expenses": "Ausgaben",
    "nav.budgets": "Budgets",
    "nav.accounts": "Konten & Karten",
    "nav.all_hubs": "Alle Hubs",
    "nav.scanner": "Beleg-Scanner",
    "nav.advisor": "KI-Berater",
    "nav.loans": "Kredite & Schulden",
    "nav.vaults": "Finanz-Tresore",
    "nav.recurring": "Wiederkehrende Regeln",
    "nav.analytics": "Analysen",
    "nav.investment": "Investitionen",
    "nav.income": "Einnahmequellen",
    "nav.ai_guide": "KI-Finanzleitfaden",

    // Header & Meta
    "header.wealth_hub": "Persönlicher Vermögens-Hub",
    "header.suite": "Executive Financial Suite",
    "header.sync": "Live-Cloud-Synchronisation",
    "header.cloud_connected": "Cloud verbunden",
    "header.locked": "Tresor gesperrt",
    "header.unlocked": "Tresor entsperrt",
    "header.search_placeholder": "Transaktionen, Karten suchen...",

    // Quick Stats
    "overview.net_liquid": "Netto-Liquidität",
    "overview.monthly_inflow": "Monatliche Einnahmen",
    "overview.monthly_outflow": "Monatliche Ausgaben",
    "overview.runway": "Finanzielle Reichweite",
    "overview.health_score": "Finanzielle Gesundheit",
    "overview.months": "Monate",
    "overview.burn_rate": "Burn-Rate",

    // Actions
    "action.record_expense": "Ausgabe erfassen",
    "action.record_income": "Einnahme erfassen",
    "action.scan_receipt": "Beleg scannen",
    "action.manage_budgets": "Budgets verwalten",
    "action.rebalance": "KI-Ausgleich",
    "action.sweep": "Monatsende-Übertrag",
    "action.add_account": "Konto hinzufügen",
    "action.add_card": "Karte hinzufügen",
    "action.add_loan": "Kredit hinzufügen",
    "action.add_stream": "Einnahmequelle hinzufügen",
    "action.confirm": "Bestätigen",
    "action.cancel": "Abbrechen",
    "action.save": "Speichern",
    "action.delete": "Löschen",
    "action.view_all": "Alle anzeigen",

    // Sections
    "section.quick_actions": "Autonome KI-Aktionen",
    "section.budget_status": "Monatsbudget-Status",
    "section.recent_activity": "Letzte Aktivitäten",
    "section.financial_runway": "Echtzeit-Cash-Reichweite",
    "section.core_ledger": "Hauptbuch",
    "section.smart_planning": "Smarte KI-Planung",
    "section.assets_liabilities": "Vermögen und Schulden",
    "section.workspace_controls": "Arbeitsbereich-Einstellungen",

    // Expenses Tab
    "expenses.title": "Tägliche Ausgaben",
    "expenses.search_placeholder": "Transaktionen durchsuchen...",
    "expenses.filter_all": "ALLE",
    "expenses.filter_needs": "BEDARF",
    "expenses.filter_wants": "WÜNSCHE",
    "expenses.filter_savings": "SPAREN",
    "expenses.showing": "{count} Einträge angezeigt",
    "expenses.total": "Gesamt",
    "expenses.empty_title": "Keine Transaktionen gefunden",
    "expenses.empty_sub": "Noch keine Einträge in der Cloud. Tippen Sie auf +, um hinzuzufügen.",
    "expenses.delete_title": "Ausgabe löschen",
    "expenses.delete_msg": "{name} ({amount}) wirklich löschen?",

    // Budget Tab
    "budget.active_monthly": "Aktives Monatsbudget",
    "budget.spent_badge": "{percent}% Ausgegeben",
    "budget.warning_limit": "Limit fast erreicht ({percent}%). KI-Ausgleich empfohlen.",
    "budget.rebalance_btn": "KI-Ausgleich",
    "budget.sweep_btn": "Monatsende-Übertrag",
    "budget.allocated": "Zugewiesen",
    "budget.spent": "Ausgegeben",
    "budget.remaining": "Verbleibend",

    // Accounts Tab
    "accounts.capital_header": "Kapital & liquide Konten",
    "accounts.total_bank": "Gesamtes Bank- und Barguthaben",
    "accounts.credit_owed": "Kreditschulden",
    "accounts.available_credit": "Verfügbarer Kredit",
    "accounts.net_liquid": "Netto-Liquidität",
    "accounts.tab_all": "Alle",
    "accounts.tab_banks": "Bankkonten",
    "accounts.tab_cards": "Kreditkarten",
    "accounts.tab_cash": "Bargeld & Wallets",
    "accounts.add_btn": "+ Konto oder Karte hinzufügen",

    // Subscriptions
    "sub.title": "Voultix Mitgliedschaftspläne",
    "sub.subtitle": "Finanzielle Intelligenz ohne Werbung",
    "sub.pro_title": "Voultix Pro VIP",
    "sub.pro_sub": "Kompletter autonomer Finanzschutz",
    "sub.free_title": "Kostenloser Starter",
    "sub.free_sub": "Manuelle Erfassung mit AdMob-Werbung",
    "sub.active_plan": "Aktiver Plan",
    "sub.upgrade_pro": "Auf Pro VIP upgraden (Werbefrei)",
    "sub.downgrade_free": "Auf Free herabstufen",
    "sub.ad_free_guarantee": "100% Werbefrei: Entfernt alle AdMob-Banner",

    // AdMob
    "admob.sponsored": "Gesponsert",
    "admob.partner": "Google AdMob Partner",
    "admob.test_mode": "TEST-ANZEIGE",
    "admob.remove_ads": "👑 Werbung entfernen mit Pro",

    // Language Modal
    "lang.modal_title": "Sprache & Region wählen",
    "lang.modal_subtitle": "Sofortige Oberflächenübersetzung und Zahlenformatierung.",
    "lang.active": "Aktiv",
    "lang.preview": "Lokale Formatvorschau",
    "lang.switch_success": "Sprache erfolgreich aktualisiert.",
  },
};

/**
 * Format a number using the language's locale
 */
export function formatCurrencyLocale(
  amount: number,
  currencySymbol: string,
  langCode: LanguageCode = "en"
): string {
  const lang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0];
  try {
    const formattedNum = new Intl.NumberFormat(lang.locale, {
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
    return `${currencySymbol}${formattedNum}`;
  } catch {
    return `${currencySymbol}${Math.round(amount).toLocaleString()}`;
  }
}

/**
 * Format a date string using the language's locale
 */
export function formatDateLocale(
  dateStr: string,
  langCode: LanguageCode = "en"
): string {
  const lang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0];
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat(lang.locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
}
