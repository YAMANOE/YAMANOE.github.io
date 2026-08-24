/* ==========================================================================
   Chrome and non-system prose, both languages.

   Project content lives in content.json. This file holds everything around it:
   navigation, section headings, access labels, case-study labels, and the
   prose that is not tied to a single system.

   Prose values may contain inline HTML — <span dir="ltr"> around Latin runs in
   Arabic, principally. Values that land in an attribute or a <title> never do,
   and are escaped at the point of use.
   ========================================================================== */

export const SITE = {
  origin: 'https://yamanoe.github.io',
  email: 'yamanobiedat5@gmail.com',
  linkedin: 'https://www.linkedin.com/in/yaman-obiedat',
  github: 'https://github.com/YAMANOE',
  ogImage: '/assets/og-image.png'
}

/* Tool names are Latin in both scripts, so they are stored once and wrapped in
   dir="ltr" only when rendered into Arabic. */
export const TOOLS = [
  {
    en: 'Backend',
    ar: 'الخلفية',
    items: [
      'Python 3 (async)', 'TypeScript', 'SQL/PL-pgSQL', 'FastAPI', 'NestJS',
      'SQLAlchemy 2 async', 'Alembic', 'Drizzle', 'Pydantic v2', 'Redis',
      'async concurrency, back-pressure, retry and timeout policy'
    ]
  },
  {
    en: 'Data',
    ar: 'البيانات',
    items: [
      'PostgreSQL', 'PostGIS', 'pgRouting', 'TimescaleDB', 'pgvector',
      'row-level security and multi-tenancy', 'forward-only migrations',
      'database-level integrity constraints'
    ]
  },
  {
    en: 'AI / ML',
    ar: 'الذكاء الاصطناعي وتعلّم الآلة',
    items: [
      'model serving and evaluation',
      'backtesting, calibration and promotion gates',
      'versioned prompt and model registries',
      'computer vision (RF-DETR, multi-object tracking)',
      'anomaly detection and forecasting', 'RAG and vector retrieval',
      'LangGraph orchestration with JSON output contracts and evidence citation',
      'guardrails and PII scrubbing', 'Arabic NLP'
    ]
  },
  {
    en: 'Platform',
    ar: 'المنصّة',
    items: [
      'Docker Compose', 'GitHub Actions CI/CD', 'nginx', 'Prometheus',
      'React 18/19 and Vite', 'pytest', 'Jest', 'Vitest', 'Playwright',
      'architecture decision records and technical auditing'
    ]
  }
]

export const STRINGS = {
  en: {
    lang: 'en',
    dir: 'ltr',
    other: { lang: 'ar', dir: 'rtl', label: 'العربية', aria: 'اللغة' },
    aria: { lang: 'Language', sections: 'Sections', progress: 'Reading progress' },

    name: 'Yaman Khaled Obaidat',
    role: 'AI / ML Engineer — Platforms & Backend Systems',
    affiliation: 'HTU — 9xAI Program · Amman, Jordan',

    skip: 'Skip to content',
    standfirst: 'I build the layer models run on top of.',
    standfirstSub: 'Data schemas, async job orchestration, tenant isolation — then the model above it.',

    nav: {
      practice: 'Practice',
      systems: 'Systems',
      decisions: 'Decisions',
      tools: 'Tools',
      contact: 'Contact'
    },

    sections: {
      practice: 'Practice',
      systems: 'Systems',
      decisions: 'Decisions',
      tools: 'Tools',
      contact: 'Contact'
    },

    lede: [
      'Most AI systems fail below the model. They fail at the schema, at the transaction boundary, at the job that silently exits zero having written nothing. My work sits there: PostgreSQL schema design and forward-only migrations, async job orchestration, concurrency control and back-pressure, multi-tenant isolation, and the tests and audits that keep it all correct — with model serving, evaluation and promotion gates built on top.',
      'I have delivered this in multi-team monorepos of 5 to 24 engineers, in Python/FastAPI and TypeScript/NestJS over PostgreSQL with PostGIS, pgvector and row-level security, across computer vision, geospatial routing and MLOps governance.'
    ],

    practice: [
      {
        h: 'The data layer',
        p: 'Constraints, forward-only migrations and row-level security: correctness enforced where application code cannot bypass it.'
      },
      {
        h: 'Systems under load',
        p: 'Bounded concurrency, layered timeouts and admission control. Systems that degrade in a defined way instead of collapsing.'
      },
      {
        h: 'Models in production',
        p: 'Serving, calibration and promotion gates, and deterministic layers that keep models out of claims they are not entitled to make.'
      }
    ],

    decisionsLede: 'Four problems, and what I traded to solve them.',
    decisions: [
      {
        h: 'A job that succeeded and did nothing',
        p: 'Every insert failed while the exit code said zero. I traded import speed for a ratio gate that stops on drift, and it later caught two bugs in the replacement I wrote myself.'
      },
      {
        h: 'A commit that voided tenant isolation',
        p: 'The commit dropped the session variables row-level security depends on. Its failure mode is empty results rather than errors, so isolation is now tested on rows returned.'
      },
      {
        h: 'Shedding work instead of collapsing',
        p: 'Under saturation the server refuses rather than queues. A slightly worse answer now beats a correct answer that never arrives.'
      },
      {
        h: 'Taking the claim away from the model',
        p: 'Trend detection moved to a deterministic statistics layer. A less fluent narrative, and every number reproducible from the data.'
      }
    ],

    close: {
      certifications: 'Certifications: Data Science &amp; AI (SDK, 2023) · Data Analytics &amp; Business Intelligence (HTUX, 2025) · Databases (Udemy, 2025)',
      contactLead: 'Contact'
    },
    footer: 'BSc, Data Science and Artificial Intelligence — Yarmouk University, 2025 · Arabic and English, including right-to-left typesetting.',

    access: {
      privateMarker: 'Source not public',
      publicMarker: 'Source public',
      privateBanner: 'Source is not public. This was a confidential engagement. The architecture below is an abstracted diagram drawn for this page — no client identity, internal repository, screenshot or production configuration is shown.',
      publicBanner: 'Source is public. The repository below holds the code and the training pipeline.',
      viewRepo: 'View repository',
      repoUnavailable: 'Repository not available'
    },

    indexLabel: 'System',
    caseStudy: 'Case study',
    caseLabels: {
      structure: 'Structure',
      decision: 'The decision',
      problem: 'Problem',
      constraint: 'Constraint',
      tradeoff: 'Trade-off',
      outcome: 'Decision & outcome',
      evidence: 'Evidence',
      media: 'Media',
      mediaEmpty: 'No media published for this system.'
    },
    back: 'All systems',

    meta: {
      homeTitle: 'Yaman Khaled Obaidat — AI / ML Engineer',
      homeDescription: 'Yaman Khaled Obaidat, AI/ML engineer in Amman, Jordan. PostgreSQL schema design, async job orchestration, multi-tenant isolation, and model serving, evaluation and promotion gates built on top.',
      ogDescription: 'I build the layer models run on top of. Data schemas, async orchestration, tenant isolation — then the model above it.',
      jobTitle: 'AI / ML Engineer',
      locality: 'Amman',
      university: 'Yarmouk University',
      ogAlt: 'Yaman Khaled Obaidat, AI / ML Engineer — platforms and backend systems.',
      personDescription: 'AI/ML engineer working on AI platform and backend systems: PostgreSQL schema design, async job orchestration, multi-tenant isolation, and model serving, evaluation and promotion gates.'
    },

    notFound: {
      title: 'Not found — Yaman Khaled Obaidat',
      label: '404 — Not found',
      h1: 'This address does not resolve.',
      p: 'Nothing is published here.'
    }
  },

  ar: {
    lang: 'ar',
    dir: 'rtl',
    other: { lang: 'en', dir: 'ltr', label: 'English', aria: 'Language' },
    aria: { lang: 'اللغة', sections: 'الأقسام', progress: 'تقدّم القراءة' },

    name: 'يمان خالد عبيدات',
    role: 'مهندس ذكاء اصطناعي وتعلّم آلة — المنصّات وأنظمة الخلفية',
    affiliation: '<span dir="ltr">HTU</span> — برنامج <span dir="ltr">9xAI</span> · عمّان، الأردن',

    skip: 'تخطَّ إلى المحتوى',
    standfirst: 'أبني الطبقة التي تعمل النماذج فوقها.',
    standfirstSub: 'مخطّطات البيانات، وتنسيق المهام غير المتزامنة، وعزل الجهات — ثم النموذج فوقها.',

    nav: {
      practice: 'الممارسة',
      systems: 'الأنظمة',
      decisions: 'القرارات',
      tools: 'الأدوات',
      contact: 'للتواصل'
    },

    sections: {
      practice: 'الممارسة',
      systems: 'الأنظمة',
      decisions: 'القرارات',
      tools: 'الأدوات',
      contact: 'للتواصل'
    },

    lede: [
      'معظم أنظمة الذكاء الاصطناعي لا تفشل عند النموذج، بل تحته: عند المخطّط، وعند حدود المعاملة، وعند المهمة التي تُنهي عملها بالرمز صفر دون أن تكتب شيئًا. عملي يقع في تلك الطبقة: تصميم مخطّطات <span dir="ltr">PostgreSQL</span> والترحيلات أحادية الاتجاه، وتنسيق المهام غير المتزامنة، والتحكّم بالتزامن والضغط العكسي، وعزل البيانات بين الجهات، والاختبارات والتدقيق التقني الذي يُبقي ذلك كله صحيحًا — ثم فوقه خدمة النماذج وتقييمها وبوابات ترقيتها.',
      'أنجزتُ هذا داخل مستودعات موحّدة تضم فرقًا من 5 إلى 24 مهندسًا، باستخدام <span dir="ltr">Python/FastAPI</span> و<span dir="ltr">TypeScript/NestJS</span> فوق <span dir="ltr">PostgreSQL</span> مع <span dir="ltr">PostGIS</span> و<span dir="ltr">pgvector</span> وأمان مستوى الصف، في مجالات الرؤية الحاسوبية والتوجيه الجغرافي وحوكمة <span dir="ltr">MLOps</span>.'
    ],

    practice: [
      {
        h: 'طبقة البيانات',
        p: 'القيود والترحيلات أحادية الاتجاه وأمان مستوى الصف: صحّة مفروضة حيث لا تستطيع شيفرة التطبيق تجاوزها.'
      },
      {
        h: 'أنظمة تحت الحِمل',
        p: 'تزامن محدود، ومهل زمنية متدرّجة، وتحكّم في القبول. أنظمة تتدهور بشكل معرَّف بدل أن تنهار.'
      },
      {
        h: 'النماذج في الإنتاج',
        p: 'الخدمة والمعايرة وبوابات الترقية، وطبقات حتمية تمنع النماذج من ادعاءات لا يحقّ لها إطلاقها.'
      }
    ],

    decisionsLede: 'أربع مشكلات وما قايضتُ به لحلّها.',
    decisions: [
      {
        h: 'مهمّة نجحت ولم تفعل شيئًا',
        p: 'فشل كل إدراج بينما قال رمز الخروج صفر. قايضتُ سرعة الاستيراد ببوابة نسبة تتوقف عند الانحراف، والتقطت لاحقًا خطأين في البديل الذي كتبته أنا.'
      },
      {
        h: 'تزكية أبطلت عزل الجهات',
        p: 'أسقطت التزكية متغيّرات الجلسة التي يعتمد عليها أمان مستوى الصف. نمط فشله نتائج فارغة لا أخطاء، لذلك صار العزل يُختبر على الصفوف المُعادة.'
      },
      {
        h: 'إسقاط العمل بدل الانهيار',
        p: 'تحت التشبّع يرفض الخادم بدل أن يصطفّ. إجابة أسوأ قليلًا الآن خير من إجابة صحيحة لا تصل أبدًا.'
      },
      {
        h: 'انتزاع الادعاء من النموذج',
        p: 'انتقل كشف الاتجاه إلى إحصاء حتمي. سرد أقل انسيابية، وكل رقم قابل لإعادة الإنتاج من البيانات.'
      }
    ],

    close: {
      certifications: 'شهادات: علم البيانات والذكاء الاصطناعي (<span dir="ltr">SDK</span>، 2023) · تحليل البيانات وذكاء الأعمال (<span dir="ltr">HTUX</span>، 2025) · قواعد البيانات (<span dir="ltr">Udemy</span>، 2025)',
      contactLead: 'للتواصل'
    },
    footer: 'بكالوريوس علم البيانات والذكاء الاصطناعي — جامعة اليرموك، 2025 · العربية والإنجليزية، بما في ذلك التنضيد من اليمين إلى اليسار.',

    access: {
      privateMarker: 'المصدر غير علني',
      publicMarker: 'المصدر علني',
      privateBanner: 'المصدر غير علني. كان هذا عملًا تعاقديًا سرّيًا. والبنية أدناه مخطّط مجرّد رُسم لهذه الصفحة — لا تظهر فيه هوية جهة، ولا مستودع داخلي، ولا لقطة شاشة، ولا إعداد إنتاج.',
      publicBanner: 'المصدر علني. المستودع أدناه يحتوي الشيفرة ومسار التدريب.',
      viewRepo: 'عرض المستودع',
      repoUnavailable: 'المستودع غير متاح'
    },

    indexLabel: 'النظام',
    caseStudy: 'دراسة الحالة',
    caseLabels: {
      structure: 'البنية',
      decision: 'القرار',
      problem: 'المشكلة',
      constraint: 'القيد',
      tradeoff: 'المقايضة',
      outcome: 'القرار والنتيجة',
      evidence: 'الأدلة',
      media: 'الوسائط',
      mediaEmpty: 'لا وسائط منشورة لهذا النظام.'
    },
    back: 'كل الأنظمة',

    meta: {
      homeTitle: 'يمان خالد عبيدات — مهندس ذكاء اصطناعي وتعلّم آلة',
      homeDescription: 'يمان خالد عبيدات، مهندس ذكاء اصطناعي وتعلّم آلة في عمّان، الأردن. تصميم مخطّطات PostgreSQL، وتنسيق المهام غير المتزامنة، وعزل البيانات بين الجهات، ثم خدمة النماذج وتقييمها وبوابات ترقيتها.',
      ogDescription: 'أبني الطبقة التي تعمل النماذج فوقها. مخطّطات البيانات، وتنسيق المهام غير المتزامنة، وعزل الجهات — ثم النموذج فوقها.',
      jobTitle: 'مهندس ذكاء اصطناعي وتعلّم آلة',
      locality: 'عمّان',
      university: 'جامعة اليرموك',
      ogAlt: 'يمان خالد عبيدات، مهندس ذكاء اصطناعي وتعلّم آلة — المنصّات وأنظمة الخلفية.',
      personDescription: 'مهندس ذكاء اصطناعي وتعلّم آلة يعمل على منصّات الذكاء الاصطناعي وأنظمة الخلفية: تصميم مخطّطات PostgreSQL، وتنسيق المهام غير المتزامنة، وعزل البيانات بين الجهات، وخدمة النماذج وتقييمها وبوابات ترقيتها.',
      alternateName: 'Yaman Khaled Obaidat'
    },

    notFound: {
      title: 'غير موجود — يمان خالد عبيدات',
      label: '404 — غير موجود',
      h1: 'هذا العنوان لا يؤدّي إلى شيء.',
      p: 'لا شيء منشور هنا.'
    }
  }
}

export const LANGS = ['en', 'ar']
