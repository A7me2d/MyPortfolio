import { LanguageText, Project } from './project.model';

export const PROJECTS: readonly Project[] = [
    {
      title: { en: 'Openzero', ar: 'Openzero' },
      summary: {
        en: 'A development product Ahmed designed and built to bring file editing, terminals, CLI integrations, planning, implementation, and review into one workspace.',
        ar: 'منتج تطوير صممه أحمد وبناه ليجمع تحرير الملفات والطرفيات وتكاملات CLI وتخطيط المهام وتنفيذها ومراجعتها في مساحة واحدة.'
      },
      context: {
        en: 'Development tasks span planning, coding, and review, while project decisions need context across work sessions.',
        ar: 'تمتد مهام التطوير بين التخطيط والبرمجة والمراجعة، مع الحاجة إلى الحفاظ على سياق قرارات المشروع عبر جلسات العمل.'
      },
      role: {
        en: 'Personal product designed and developed by Ahmed.',
        ar: 'منتج شخصي صممه أحمد وطوره.'
      },
      work: {
        en: 'Designed and built a workspace that brings together file editing, terminals, CLI integrations, and an orchestration approach for planning, implementation, and review. Persistent project context is a design priority.',
        ar: 'صمم وبنى مساحة تجمع تحرير الملفات والطرفيات وتكاملات CLI ونهجًا لتنسيق التخطيط والتنفيذ والمراجعة. والاحتفاظ بسياق المشروع أولوية تصميم.'
      },
      outcome: {
        en: 'A personal development product that brings these parts of the workflow together and has been shared with colleagues for practical use.',
        ar: 'منتج تطوير شخصي يجمع هذه الأجزاء من سير العمل، وشاركه أحمد مع زملائه للاستخدام العملي.'
      },
      icon: 'fa-solid fa-brain',
      image: '/assets/openzero/office-desks.webp',
      gallery: [
        '/assets/openzero/office-desks.webp',
        '/assets/openzero/editor.webp',
        '/assets/openzero/welcome.webp',
        '/assets/openzero/core-brain.webp'
      ],
      category: 'personal',
      ownership: 'personal',
      caseStudy: true,
      technologies: [],
      github: 'https://github.com/A7me2d/Openzero-Releases',
      linkLabel: { en: 'Releases', ar: 'الإصدارات' },
      featured: true
    },
    {
      title: { en: 'Digital library interfaces', ar: 'واجهات المكتبات الرقمية' },
      summary: {
        en: 'Frontend contributions to public library experiences and the interfaces used to manage their content.',
        ar: 'مساهمات في واجهات المكتبات العامة وشاشات إدارة محتواها.'
      },
      context: {
        en: 'Library portals need clear public browsing alongside practical administration of books and related content.',
        ar: 'تحتاج بوابات المكتبات إلى تصفح واضح للزوار وإدارة عملية للكتب والمحتوى المرتبط بها.'
      },
      role: {
        en: 'Frontend implementation across digital library work.',
        ar: 'تنفيذ واجهات أمامية ضمن أعمال المكتبات الرقمية.'
      },
      work: {
        en: 'Contributed to responsive public pages and administrative flows for library content, authors, translators, ordering, covers, document counts, and permission-aware interface controls.',
        ar: 'ساهم في صفحات عامة متجاوبة وتدفقات إدارية للمحتوى والمؤلفين والمترجمين والترتيب والأغلفة وأعداد المستندات، مع عناصر واجهة تراعي الصلاحيات.'
      },
      outcome: {
        en: 'Supported clearer content discovery and more consistent day-to-day library administration.',
        ar: 'ساعد ذلك على وضوح استكشاف المحتوى واتساق إدارة المكتبة اليومية.'
      },
      icon: 'fa-solid fa-book-open',
      category: 'work',
      ownership: 'professional',
      caseStudy: true,
      technologies: [{ name: 'Angular', icon: 'fa-brands fa-angular' }]
    },
    {
      title: { en: 'Training reports and workflows', ar: 'تقارير وتدفقات التدريب' },
      summary: {
        en: 'Frontend reporting for course registration, attendance, learner progress, and assessment results.',
        ar: 'واجهات تقارير للتسجيل في الدورات والحضور وتقدم المتدربين ونتائج التقييم.'
      },
      context: {
        en: 'Training administrators need to review participation and learning activity across courses and reports.',
        ar: 'يحتاج مسؤولو التدريب إلى متابعة المشاركة والأنشطة التعليمية عبر الدورات والتقارير.'
      },
      role: {
        en: 'Frontend feature development and review support for training workflows.',
        ar: 'تطوير واجهات تدفقات التدريب والمساهمة في مراجعتها.'
      },
      work: {
        en: 'Built report views with shared and report-specific filters, filter application, and export-related interactions, alongside assessment and course announcement interfaces.',
        ar: 'نفذ شاشات تقارير بفلاتر مشتركة وأخرى خاصة بكل تقرير، وتطبيق للفلاتر وتفاعلات مرتبطة بالتصدير، إلى جانب واجهات التقييمات وإعلانات الدورات.'
      },
      outcome: {
        en: 'Gave administrators clearer views of registrations, attendance, and learner progress.',
        ar: 'وفرت للمسؤولين عرضًا أوضح للتسجيلات والحضور وتقدم المتدربين.'
      },
      icon: 'fa-solid fa-chart-column',
      category: 'work',
      ownership: 'professional',
      caseStudy: true,
      technologies: [{ name: 'Angular', icon: 'fa-brands fa-angular' }]
    },
    {
      title: { en: 'Administrative service interfaces', ar: 'واجهات الخدمات الإدارية' },
      summary: {
        en: 'Frontend screens for administrative records, service requests, and research-related workflows.',
        ar: 'شاشات أمامية للسجلات الإدارية وطلبات الخدمات وتدفقات الأبحاث.'
      },
      context: {
        en: 'Administrative teams work with connected records, requests, and review steps that need clear, structured screens.',
        ar: 'تتعامل الفرق الإدارية مع سجلات وطلبات وخطوات مراجعة مترابطة تحتاج إلى شاشات واضحة ومنظمة.'
      },
      role: {
        en: 'Frontend contributions to administrative service areas.',
        ar: 'مساهمات في واجهات أقسام الخدمات الإدارية.'
      },
      work: {
        en: 'Implemented and refined interfaces for user and role management, professional grades, branch-related requests, news, and research competition submissions and filtering.',
        ar: 'نفذ وحسّن واجهات لإدارة المستخدمين والأدوار والدرجات المهنية وطلبات الفروع والأخبار وتقديمات مسابقات الأبحاث وتصفيتها.'
      },
      outcome: {
        en: 'Made administrative tasks and review flows easier to follow through focused frontend screens.',
        ar: 'أصبحت المهام الإدارية وتدفقات المراجعة أوضح من خلال شاشات أمامية مخصصة.'
      },
      icon: 'fa-solid fa-list-check',
      category: 'work',
      ownership: 'professional',
      caseStudy: true,
      technologies: [{ name: 'Angular', icon: 'fa-brands fa-angular' }]
    },
    {
      title: { en: 'Attendance workflows and shared UI', ar: 'تدفقات الحضور ومكونات واجهة مشتركة' },
      summary: {
        en: 'Frontend work across staff attendance workflows and reusable interface components.',
        ar: 'عمل على واجهات حضور العاملين ومكونات قابلة لإعادة الاستخدام.'
      },
      context: {
        en: 'Operational workflows and repeated interface patterns benefit from consistent controls and clear confirmation steps.',
        ar: 'تستفيد التدفقات التشغيلية والأنماط المتكررة من عناصر متسقة وخطوات تأكيد واضحة.'
      },
      role: {
        en: 'Frontend contributions to attendance flows and a shared UI component library.',
        ar: 'مساهمات في واجهات الحضور ومكتبة مكونات واجهة مشتركة.'
      },
      work: {
        en: 'Worked on teacher attendance and penalty flows, room settings, and archived-user actions. Also contributed reusable date selection, chips, menus, drawers, and rich-text editing components.',
        ar: 'ساهم في تدفقات حضور المعلمين والجزاءات وإعدادات القاعات وإجراءات المستخدمين المؤرشفين، كما عمل على مكونات اختيار التاريخ والشرائح والقوائم واللوحات ومحرر النصوص الغنية.'
      },
      outcome: {
        en: 'Supported more consistent interaction patterns across operational screens and reusable UI components.',
        ar: 'دعم اتساق أنماط التفاعل بين الشاشات التشغيلية ومكونات الواجهة القابلة لإعادة الاستخدام.'
      },
      icon: 'fa-solid fa-layer-group',
      category: 'work',
      ownership: 'professional',
      caseStudy: true,
      technologies: [{ name: 'Angular', icon: 'fa-brands fa-angular' }]
    },
    {
      titleKey: 'projects.project1.title',
      descriptionKey: 'projects.project1.description',
      image: '/assets/image/11.webp',
      category: 'projects.ecommerce',
      ownership: 'personal',
      technologies: [
        { name: 'Angular', icon: 'fa-brands fa-angular' },
        { name: 'TypeScript', icon: 'fa-brands fa-js' },
        { name: 'Bootstrap', icon: 'fa-brands fa-bootstrap' },
        { name: 'API', icon: 'fa-solid fa-plug' }
      ],
      github: 'https://github.com/A7me2d/MyPop-upSale',
      live: 'https://my-pop-up-sale.vercel.app/',
      gallery: ['/assets/image/11.webp']
    },
    {
      titleKey: 'projects.project2.title',
      descriptionKey: 'projects.project2.description',
      image: '/assets/image/QNB.webp',
      category: 'projects.tools',
      ownership: 'personal',
      technologies: [
        { name: 'HTML', icon: 'fa-brands fa-html5' },
        { name: 'CSS', icon: 'fa-brands fa-css3-alt' },
        { name: 'JavaScript', icon: 'fa-brands fa-js' },
        { name: 'API', icon: 'fa-solid fa-plug' }
      ],
      gallery: ['/assets/image/QNB.webp']
    },
    {
      titleKey: 'projects.project3.title',
      descriptionKey: 'projects.project3.description',
      image: '/assets/image/QR.webp',
      category: 'projects.webapps',
      ownership: 'personal',
      technologies: [
        { name: 'Angular', icon: 'fa-brands fa-angular' },
        { name: 'TypeScript', icon: 'fa-brands fa-js' },
        { name: 'JWT', icon: 'fa-solid fa-key' },
        { name: 'Database', icon: 'fa-solid fa-database' }
      ],
      gallery: ['/assets/image/QR.webp']
    },
    {
      titleKey: 'projects.project4.title',
      descriptionKey: 'projects.project4.description',
      image: '/assets/image/Yummy.webp',
      category: 'projects.webapps',
      ownership: 'personal',
      technologies: [
        { name: 'HTML', icon: 'fa-brands fa-html5' },
        { name: 'CSS', icon: 'fa-brands fa-css3-alt' },
        { name: 'JavaScript', icon: 'fa-brands fa-js' }
      ],
      github: 'https://github.com/A7me2d/Yummy-Best',
      live: 'https://yummy-best.vercel.app/',
      gallery: ['/assets/image/Yummy.webp']
    },
    {
      titleKey: 'projects.project5.title',
      descriptionKey: 'projects.project5.description',
      image: '/assets/image/Table.png',
      category: 'projects.webapps',
      ownership: 'personal',
      technologies: [
        { name: 'Angular', icon: 'fa-brands fa-angular' },
        { name: 'TypeScript', icon: 'fa-brands fa-js' },
        { name: 'API', icon: 'fa-solid fa-plug' },
        { name: 'Database', icon: 'fa-solid fa-database' }
      ],
      github: 'https://github.com/A7me2d/TEAM',
      gallery: ['/assets/image/Table.png']
    },
    {
      titleKey: 'projects.project6.title',
      descriptionKey: 'projects.project6.description',
      image: '/assets/image/Weather.webp',
      category: 'projects.webapps',
      ownership: 'personal',
      technologies: [
        { name: 'HTML', icon: 'fa-brands fa-html5' },
        { name: 'CSS', icon: 'fa-brands fa-css3-alt' },
        { name: 'JavaScript', icon: 'fa-brands fa-js' },
        { name: 'API', icon: 'fa-solid fa-plug' }
      ],
      github: 'https://github.com/A7me2d/Weather-Website',
      live: 'https://weather-website-roan-theta.vercel.app/',
      gallery: ['/assets/image/Weather.webp']
    }
  ];

export const PROJECT_FILTERS: readonly string[] = [
  'all',
  'professional',
  'personal',
  'ecommerce',
  'tools',
  'webapps'
];

export const CASE_STUDY_LABELS: Readonly<Record<string, LanguageText>> = {
  context: { en: 'Context', ar: 'السياق' },
  role: { en: 'My role', ar: 'دوري' },
  work: { en: 'Frontend work', ar: 'مساهمة الواجهة الأمامية' },
  outcome: { en: 'Outcome', ar: 'النتيجة' },
  personal: { en: 'Personal project', ar: 'مشروع شخصي' },
  professional: { en: 'Professional contribution', ar: 'مساهمة مهنية' }
};
