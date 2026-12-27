import type { Prisma } from "@/generated/prisma/client";

/** Added once to an empty database. After that, edit everything in the dashboard. */
export const settings: Omit<Prisma.SettingsCreateInput, "id"> = {
  headlineAr: "مطوّر ويب، Laravel وNode.js",
  phrasesAr: "أبني أنظمة نقل وتذاكر\nأبني أنظمة كاشير وفوترة",
  introAr: "أبني أنظمة أعمال تعمل فعلًا: تذاكر النقل البري، ونقاط البيع، وورش الصيانة، وأرشفة مشاريع التخرج.",
  bioAr: "خريج علوم حاسوب، أبني تطبيقات الويب وأنشرها باستخدام Laravel وNode.js، وأهتم بتصميم قواعد البيانات التي تجعل النظام واضحًا وموثوقًا.\nعملت على نظام لإدارة النقل والتذاكر، ونظام لإدارة مشاريع التخرج وأرشفتها، ونظام لإدارة المخزون. وأتعلم حاليًا تطوير ‎.NET وتحليل البيانات.",
  educationAr: "بكالوريوس علوم الحاسوب، جامعة الزعيم الأزهري، 2025",
  locationAr: "الدمام، السعودية",
  languagesAr: "العربية (الأم)، الإنجليزية (متوسط)",
  headlineEn: "Web developer, Laravel and Node.js",
  phrasesEn: "I build ticketing systems\nI build cashier systems",
  introEn: "I build business systems people work in: bus ticketing, points of sale, repair workshops and graduation project archives.",
  bioEn: "I am a computer science graduate who builds and deploys web applications with Laravel and Node.js, with a close eye on database design that keeps a system clear and reliable.\nI have worked on a transport and ticketing system, a system for managing and archiving graduation projects, and an inventory system. I am currently learning .NET and data analysis.",
  educationEn: "BSc Computer Science, Al-Zaeem Al-Azhari University, 2025",
  locationEn: "Dammam, Saudi Arabia",
  languagesEn: "Arabic (native), English (intermediate)",
  portraitUrl: "/images/portrait.jpg"
};

export const projects: Omit<Prisma.ProjectCreateManyInput, "position">[] = [
  {
    slug: "bawabat-al-khat",
    nameAr: "بوابة الخط",
    nameEn: "Bawabat Al-Khat",
    descAr: "نظام لإدارة شركات النقل البري: الرحلات والتذاكر والحجوزات والشحنات.",
    descEn: "A system for road transport companies: trips, tickets, bookings and shipments.",
    featuresAr: "جدولة الرحلات وربطها بالمسار والحافلة والسائق\nإصدار التذاكر ومتابعة حالتها، مع خريطة مقاعد تمنع الحجز المزدوج\nتسجيل الشحنات ومتابعتها من الاستلام حتى التسليم\nسندات قبض وصرف وتقارير مالية وتشغيلية\nواجهة بالعربية والإنجليزية",
    featuresEn: "Schedule trips and link each to a route, bus and driver\nIssue and track tickets, with a seat map that prevents double booking\nTrack shipments from pickup to delivery\nReceipt and expense vouchers, financial and operational reports\nArabic and English interface",
    tech: "Laravel, PHP, MySQL, Livewire",
    url: "https://darkslategrey-tarsier-904043.hostingersite.com/welcome",
    repoUrl: "",
    imageUrl: "/images/transport.webp"
  },
  {
    slug: "rahmapoint",
    nameAr: "رحمة Point",
    nameEn: "RahmaPoint",
    descAr: "نظام كاشير وفوترة إلكترونية يجمع المبيعات والمشتريات والمخزون.",
    descEn: "A cashier and e-invoicing system covering sales, purchases and inventory.",
    featuresAr: "شاشة بيع تدعم الباركود وتعليق الفواتير\nورديات للكاشير مع مطابقة النقد عند الإغلاق\nالمشتريات والمخزون والمرتجعات\nطباعة حرارية ورمز QR يفتح الفاتورة على جوال العميل\nواجهة بالعربية والإنجليزية ووضع داكن",
    featuresEn: "Sales screen with barcode entry and held invoices\nCashier shifts with cash reconciliation at closing\nPurchases, inventory and returns\nThermal printing and a QR code that opens the invoice on the customer’s phone\nArabic and English interface, with dark mode",
    tech: "React, Node.js, MySQL",
    url: "https://papayawhip-nightingale-210516.hostingersite.com/",
    repoUrl: "",
    imageUrl: "/images/pos.webp"
  },
  {
    slug: "al-ghaleb",
    nameAr: "الغالب",
    nameEn: "Al-Ghaleb",
    descAr: "نظام لإدارة طلبات ورشة ميكانيكية، من استلام المركبة حتى تقرير الصيانة.",
    descEn: "Repair order management for a mechanical workshop, from vehicle intake to the maintenance report.",
    featuresAr: "طلبات إصلاح ببيانات المركبة والمالك\nبنود الصيانة وحالة التنفيذ لكل طلب\nتقرير فحص وصيانة باسم الورشة\nحسابات للموظفين بأدوار مختلفة\nواجهة بالعربية والإنجليزية",
    featuresEn: "Repair orders with vehicle and owner details\nMaintenance items and progress for each order\nInspection and maintenance report under the workshop’s name\nStaff accounts with different roles\nArabic and English interface",
    tech: "React, Node.js, MySQL",
    url: "https://giddy-yellow-newt-97.hostingersite.com/login",
    repoUrl: "",
    imageUrl: "/images/workshop.webp"
  },
  {
    slug: "archigrad",
    nameAr: "ArchiGrad",
    nameEn: "ArchiGrad",
    descAr: "نظام لإدارة مشاريع التخرج وأرشفتها، والبحث فيها حسب السنة والتخصص والمشرف.",
    descEn: "Manages and archives graduation projects, searchable by year, department and supervisor.",
    featuresAr: "إدارة المشاريع والطلاب والمشرفين والأقسام\nبحث وتصفية بالسنة والتخصص والمشرف\nأرشفة ملفات المشاريع واسترجاعها\nصلاحيات حسب دور المستخدم",
    featuresEn: "Manage projects, students, supervisors and departments\nSearch and filter by year, department and supervisor\nArchive and retrieve project documents\nRole-based access",
    tech: "Laravel, Livewire, PHP, SQL, Tailwind CSS",
    url: "",
    repoUrl: "https://github.com/mozamil41e/ArchiGrad",
    imageUrl: "/images/archigrad.webp"
  }
];

export const skills: Omit<Prisma.SkillCreateManyInput, "position">[] = [
  { group: "backend", nameAr: "PHP", nameEn: "" },
  { group: "backend", nameAr: "Laravel", nameEn: "" },
  { group: "backend", nameAr: "Node.js", nameEn: "" },
  { group: "backend", nameAr: "RESTful API", nameEn: "RESTful APIs" },
  { group: "backend", nameAr: "Eloquent ORM", nameEn: "" },
  { group: "backend", nameAr: "المصادقة والصلاحيات", nameEn: "authentication and authorization" },
  { group: "databases", nameAr: "MySQL", nameEn: "" },
  { group: "databases", nameAr: "PostgreSQL", nameEn: "" },
  { group: "databases", nameAr: "SQL", nameEn: "" },
  { group: "databases", nameAr: "تصميم الجداول والعلاقات", nameEn: "relational design" },
  { group: "frontend", nameAr: "HTML", nameEn: "" },
  { group: "frontend", nameAr: "CSS", nameEn: "" },
  { group: "frontend", nameAr: "JavaScript", nameEn: "" },
  { group: "frontend", nameAr: "React", nameEn: "" },
  { group: "frontend", nameAr: "Tailwind CSS", nameEn: "" },
  { group: "frontend", nameAr: "Livewire", nameEn: "" },
  { group: "tools", nameAr: "Git", nameEn: "" },
  { group: "tools", nameAr: "GitHub", nameEn: "" },
  { group: "tools", nameAr: "Composer", nameEn: "" },
  { group: "tools", nameAr: "البرمجة الكائنية", nameEn: "OOP" },
  { group: "tools", nameAr: "مبادئ SOLID", nameEn: "SOLID principles" },
  { group: "tools", nameAr: "أنماط التصميم", nameEn: "design patterns" },
];
