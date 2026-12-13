import type {
  AchievementItem,
  AttendanceEventRecord,
  CmsPage,
  CourseItem,
  EnquiryItem,
  ExamResultRecord,
  FacultyItem,
  GalleryAlbum,
  HomepageSectionConfig,
  NoticeItem,
  SiteSettings,
  StudyResourceItem,
  TestimonialItem,
} from '../types/institute.ts';

export interface PublishedPageSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
}

export interface PublicBootstrapPayload {
  settings: SiteSettings;
  homepageSections: HomepageSectionConfig[];
  courses: CourseItem[];
  faculty: FacultyItem[];
  achievements: AchievementItem[];
  testimonials: TestimonialItem[];
  notices: NoticeItem[];
  gallery: GalleryAlbum[];
  publishedPages: PublishedPageSummary[];
  studyResources: StudyResourceItem[];
}

const STATIC_SETTINGS: SiteSettings = {
  instituteName: 'TARGET 360 INSTITUTE',
  tagline: 'Your Vision. Our Direction. Your Success.',
  logoUrl: '',
  faviconUrl: '',
  address: 'Academic Campus Block A, Institutional Sector 14, New Delhi 110075',
  mapLat: 28.6139,
  mapLng: 77.209,
  mapPlaceLabel: 'Target 360 Institute Main Campus',
  phones: ['+91 98000 36000 (Admissions)', '+91 11 4000 3600 (Academic Desk)'],
  emails: ['admissions@target360institute.example', 'support@target360institute.example'],
  whatsappNumber: '919800036000',
  officeTimings: 'Monday – Saturday · 8:00 AM to 7:30 PM',
  socialLinks: {
    youtube: 'https://youtube.com',
    instagram: 'https://instagram.com',
    linkedin: 'https://linkedin.com',
  },
  themePrimary: '#0B1528',
  themeAccent: '#2563EB',
  footerText: '© 2026 Target 360 Institute. All rights reserved.',
  robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /student\nSitemap: /sitemap.xml',
  sitemapEnabled: true,
  ntaPulseUrl: '/student',
  promoBannerEnabled: true,
  promoBannerText: 'Admissions Open for JEE, NEET & Foundation Batches 2026–27',
  promoBannerCtaLabel: 'Apply for Admission',
  promoBannerCtaHref: '/admissions',
  privacyPolicyText:
    'Target 360 Institute respects student and parent privacy. Information submitted through Admission Enquiry or Student Portal forms is used strictly for academic counselling, batch enrollment, campus attendance alerts, and examination reporting.',
  termsText:
    'Admission to Target 360 Institute classroom and hybrid programs is governed by official batch enrollment guidelines issued at the Academic Counselling Desk. Course schedules, test calendars, and study resources remain intellectual property of Target 360 Institute.',
};

const STATIC_COURSES: CourseItem[] = [
  {
    id: 'course-jee-main',
    slug: 'jee-main',
    title: 'JEE Main Integrated Program',
    category: 'Engineering',
    tagline: 'Concept-first Physics, Chemistry & Mathematics aligned with NTA pattern',
    description:
      'Structured classroom and test-series preparation covering the full NCERT and NTA JEE Main syllabus with weekly cumulative testing, dedicated doubt clinics, and personalized mentor reviews.',
    duration: '1 Year / 2 Year Tracks',
    eligibility: 'Class XI, XII & XII Passed Aspirants',
    subjects: ['Physics', 'Chemistry', 'Mathematics'],
    curriculum: [
      {
        module: 'Foundation & Mechanics',
        topics: [
          'Kinematics',
          'Laws of Motion',
          'Work, Energy & Rotational Dynamics',
          'Atomic Structure & Stoichiometry',
          'Quadratic Equations & Trigonometry',
        ],
      },
      {
        module: 'Electrodynamics & Organic Core',
        topics: [
          'Electrostatics & Current Electricity',
          'Magnetism & EMI',
          'Reaction Mechanisms & Hydrocarbons',
          'Coordinate Geometry & Calculus',
        ],
      },
      {
        module: 'Mock Cycles & Speed Refinement',
        topics: [
          'Modern Physics & Optics',
          'Coordination Compounds & Electrochemistry',
          'Full-Length CBT Simulators via NTA Pulse',
        ],
      },
    ],
    features: [
      'Daily Practice Problems (DPPs) with graded difficulty tiers',
      'Weekly CBT assessments integrated with Target 360 NTA Pulse',
      'One-on-one faculty doubt resolution desks',
      'RFID-tracked campus attendance & parent alert readiness',
    ],
    objectives: [
      'Build rock-solid NCERT and core conceptual fluency in Physics, Chemistry, and Mathematics',
      'Develop rapid numerical accuracy and question-selection judgement under 180-minute CBT conditions',
      'Eliminate conceptual weak zones through structured daily DPP drills and weekly error reviews',
    ],
    methodology:
      'Each topic progresses through four disciplined layers: conceptual derivation in classroom lectures, graded Daily Practice Problems (DPPs), interactive doubt resolution clinics, and timed CBT evaluation on NTA Pulse.',
    academicSchedule:
      '4 to 5 days of classroom instruction per week (4.5 hours/day), dedicated weekly doubt hours, and cumulative Sunday part/full syllabus evaluations.',
    assessmentMethodology:
      'Bi-weekly minor chapter tests, monthly cumulative pattern assessments, and full-length NTA Pulse mock series with question-by-question time analysis.',
    faqs: [
      {
        q: 'Is Class XI & XII board preparation covered alongside JEE Main?',
        a: 'Yes. Every module aligns NCERT board fundamentals with competitive problem solving so school exams and JEE Main reinforce each other.',
      },
      {
        q: 'How are missed lectures or chapter doubts handled?',
        a: 'Students can attend scheduled daily doubt desks with subject faculty and review module summaries.',
      },
    ],
    facultyIds: ['fac-1', 'fac-3'],
    imageUrl: '/src/assets/images/classroom_lecture_1797150134439.jpg',
    isPublished: true,
    isFeatured: true,
    displayOrder: 1,
    batches: [
      {
        id: 'batch-jeem-1',
        courseId: 'course-jee-main',
        name: 'Aarambh Morning Batch',
        targetYear: 'JEE 2027',
        schedule: 'Mon–Fri · 8:00 AM – 12:30 PM',
        mode: 'Offline Classroom',
        startDate: '2026-04-15',
        capacity: 60,
        status: 'Open',
      },
      {
        id: 'batch-jeem-2',
        courseId: 'course-jee-main',
        name: 'Sankalp Evening Batch',
        targetYear: 'JEE 2027',
        schedule: 'Mon–Fri · 4:00 PM – 8:00 PM',
        mode: 'Hybrid Classroom',
        startDate: '2026-05-04',
        capacity: 50,
        status: 'Fast Filling',
      },
    ],
  },
  {
    id: 'course-jee-advanced',
    slug: 'jee-advanced',
    title: 'JEE Advanced Rankers Program',
    category: 'Engineering',
    tagline: 'Deep analytical problem solving for IIT entrance excellence',
    description:
      'Rigorous multi-concept problem solving designed for students aiming at top All India Ranks in JEE Advanced. Includes Olympiad-grade worksheets, assertion-reason drills, and paper-1/paper-2 stamina simulations.',
    duration: '2 Years / 1 Year Dropper Batch',
    eligibility: 'Class XI Moving, Class XII & JEE Main Qualified Students',
    subjects: ['Advanced Physics', 'Physical, Organic & Inorganic Chemistry', 'Higher Mathematics'],
    curriculum: [
      {
        module: 'Analytical Mechanics & Calculus',
        topics: [
          'Rigid Body Dynamics',
          'Thermodynamics & Kinetic Theory',
          'Differential & Integral Calculus',
          'Chemical Equilibrium',
        ],
      },
      {
        module: 'Multi-Concept Synthesis',
        topics: [
          'Wave Optics & Modern Physics',
          'Stereochemistry & Biomolecules',
          'Vectors, 3D Geometry & Complex Numbers',
        ],
      },
      {
        module: 'All-India Ranker Test Series',
        topics: ['Dual-Paper 6-Hour Simulations', 'Error Analysis & Time Allocation Audits'],
      },
    ],
    features: [
      'Small mentor-to-student cohort ratio',
      'Multi-concept non-routine problem banks',
      'Detailed item-level test analytics on NTA Pulse',
      'Dedicated Olympiad enrichment seminars',
    ],
    objectives: [
      'Master multi-concept synthesis across Physics, Chemistry, and Higher Mathematics',
      'Build 6-hour Paper 1 & Paper 2 analytical stamina for IIT entrance formats',
      'Solve non-routine integer, matrix-match, and paragraph problems systematically',
    ],
    methodology:
      'Small mentor-led cohorts focus on first-principles derivations, alternative solution pathways, and Olympiad-grade problem sets reviewed directly by senior faculty.',
    academicSchedule:
      '5 days/week intensive problem-solving sessions paired with supervised self-study pods and dual-paper weekend simulations.',
    assessmentMethodology:
      'Pattern-adaptive IIT-JEE mock tests via NTA Pulse tracking accuracy per question type, partial marking optimization, and conceptual depth.',
    faqs: [
      {
        q: 'Can students transition from JEE Main integrated track to Rankers?',
        a: 'Yes, internal diagnostic evaluations allow eligible students to enter the advanced rankers enrichment track.',
      },
    ],
    facultyIds: ['fac-1', 'fac-3'],
    imageUrl: '/src/assets/images/science_laboratory_1797150132974.jpg',
    isPublished: true,
    isFeatured: true,
    displayOrder: 2,
    batches: [
      {
        id: 'batch-jeea-1',
        courseId: 'course-jee-advanced',
        name: 'Vikramaditya Rankers Cohort',
        targetYear: 'IIT-JEE 2027',
        schedule: 'Tue–Sun · 8:30 AM – 1:30 PM',
        mode: 'Offline Classroom',
        startDate: '2026-04-20',
        capacity: 40,
        status: 'Open',
      },
    ],
  },
  {
    id: 'course-neet-ug',
    slug: 'neet-ug',
    title: 'NEET UG Medical Achievers',
    category: 'Medical',
    tagline: 'Line-by-line NCERT mastery with high-accuracy speed testing',
    description:
      'Comprehensive medical entrance program emphasizing crystal-clear conceptual biology, numerical mastery in physics, and reaction fluency in chemistry with regular OMR and CBT drills.',
    duration: '1 Year / 2 Year Integrated',
    eligibility: 'Class XI, XII & Repeaters (PCB Stream)',
    subjects: ['Botany', 'Zoology', 'Physics', 'Chemistry'],
    curriculum: [
      {
        module: 'NCERT Core Foundation',
        topics: [
          'Cell Biology & Genetics',
          'Human Physiology',
          'Mechanics & Properties of Matter',
          'Chemical Bonding & Mole Concept',
        ],
      },
      {
        module: 'Applied Medical Sciences',
        topics: [
          'Plant Physiology & Ecology',
          'Biotechnology & Immunology',
          'Optics & Semiconductors',
          'Organic Functional Groups',
        ],
      },
      {
        module: 'Grand NEET Mock Marathon',
        topics: ['720-Mark Full Syllabus Tests', 'Negative Marking Elimination Workshops'],
      },
    ],
    features: [
      'NCERT line-by-line question bank & flashcards',
      'Weekly 720-mark NEET pattern evaluations',
      'Medical mentor guidance & diagram drills',
      'Regular parent-faculty academic briefings',
    ],
    objectives: [
      'Achieve 100% line-by-line mastery of NCERT Biology, Chemistry, and Physics',
      'Build high-speed 200-minute accuracy across 180 scored questions with minimal negative marking',
      'Reinforce anatomical diagrams, reaction pathways, and numerical physics shortcuts',
    ],
    methodology:
      'NCERT concept mapping lectures paired with visual recall charts, daily Biology assertion-reason drills, and regular OMR + CBT testing cycles.',
    academicSchedule:
      '5–6 classroom days per week covering Botany, Zoology, Physics, and Chemistry with dedicated NCERT revision hours.',
    assessmentMethodology:
      'Weekly 720-mark full-format tests, error-log tracking workshops, and NTA Pulse speed-accuracy scorecards.',
    faqs: [
      {
        q: 'Are printed study modules and NCERT question banks provided?',
        a: 'Yes, comprehensive chapter-wise workbooks and NCERT line-by-line practice banks are provided to enrolled cohorts.',
      },
    ],
    facultyIds: ['fac-2'],
    imageUrl: '/src/assets/images/hero_campus_1797150133343.jpg',
    isPublished: true,
    isFeatured: true,
    displayOrder: 3,
    batches: [
      {
        id: 'batch-neet-1',
        courseId: 'course-neet-ug',
        name: 'Dhanvantari Morning Batch',
        targetYear: 'NEET 2027',
        schedule: 'Mon–Sat · 8:00 AM – 1:00 PM',
        mode: 'Offline Classroom',
        startDate: '2026-04-18',
        capacity: 65,
        status: 'Open',
      },
      {
        id: 'batch-neet-2',
        courseId: 'course-neet-ug',
        name: 'Charaka Repeater Batch',
        targetYear: 'NEET 2027',
        schedule: 'Mon–Sat · 1:30 PM – 6:30 PM',
        mode: 'Offline Classroom',
        startDate: '2026-05-12',
        capacity: 60,
        status: 'Upcoming',
      },
    ],
  },
  {
    id: 'course-foundation',
    slug: 'foundation-courses',
    title: 'Junior Foundation (Classes VIII–X)',
    category: 'Foundation',
    tagline: 'Early scientific temperament for Boards, NTSE, IOQM & future JEE/NEET',
    description:
      'Builds strong school board fundamentals alongside analytical reasoning, mental ability, and competitive problem-solving habits early without academic burnout.',
    duration: '1 Year per Academic Grade',
    eligibility: 'Students Entering Classes VIII, IX & X',
    subjects: ['Science (Physics, Chemistry, Biology)', 'Mathematics', 'Mental Ability'],
    curriculum: [
      {
        module: 'School Board Excellence',
        topics: ['Complete CBSE/ICSE Syllabus Coverage', 'Structured Written Answer Practice'],
      },
      {
        module: 'Olympiad & Competitive Bridge',
        topics: ['Number Theory & Combinatorics', 'Experimental Physics & Logic Puzzles'],
      },
    ],
    features: [
      'School-friendly evening & weekend schedules',
      'Interactive conceptual demonstrations',
      'Olympiad & NTSE readiness modules',
      'Quarterly progress diagnostics for parents',
    ],
    objectives: [
      'Cultivate early scientific curiosity and logical reasoning across Maths and Science',
      'Prepare seamlessly for Class VIII–X school boards alongside NTSE, IOQM, and science Olympiads',
      'Develop structured note-making and test-taking discipline before Class XI transition',
    ],
    methodology:
      'Activity-based concept demonstrations, guided problem-solving worksheets, and school-aligned assessments designed to prevent academic overload.',
    academicSchedule:
      'Evening weekday or weekend batches scheduled strictly around school calendars and examination breaks.',
    assessmentMethodology:
      'Monthly concept checks, subjective board-pattern evaluations, and quarterly parent-mentor progress reviews.',
    faqs: [
      {
        q: 'Will this overload my child alongside regular school studies?',
        a: 'No. The foundation schedule reinforces school chapters first before introducing Olympiad enrichment.',
      },
    ],
    facultyIds: ['fac-1', 'fac-2', 'fac-3'],
    imageUrl: '/src/assets/images/topper_celebration_1797150134015.jpg',
    isPublished: true,
    isFeatured: true,
    displayOrder: 4,
    batches: [
      {
        id: 'batch-found-1',
        courseId: 'course-foundation',
        name: 'Pragati Weekend Batch',
        targetYear: '2026–27',
        schedule: 'Sat & Sun · 9:00 AM – 1:00 PM',
        mode: 'Offline Classroom',
        startDate: '2026-04-11',
        capacity: 45,
        status: 'Open',
      },
    ],
  },
];

const STATIC_FACULTY: FacultyItem[] = [
  {
    id: 'fac-1',
    slug: 'dr-arvind-sharma',
    name: 'Prof. Arvind Sharma (Sample Profile)',
    designation: 'Academic Director & Head of Physics',
    qualifications: 'M.Tech / Ph.D. Physics',
    subjects: ['Mechanics', 'Electrodynamics', 'Modern Physics'],
    experienceYears: 16,
    bio: 'Leads curriculum design, concept visualization lectures, and JEE Advanced mentor cohorts with a focus on deriving physics laws from first principles.',
    photoUrl: '/src/assets/images/director_portrait_1797150136174.jpg',
    isFeatured: true,
    isPublished: true,
    displayOrder: 1,
  },
  {
    id: 'fac-2',
    slug: 'dr-meera-kulkarni',
    name: 'Dr. Meera Kulkarni (Sample Profile)',
    designation: 'Dean of Medical Sciences & Senior Chemistry Mentor',
    qualifications: 'M.Sc., Ph.D. Organic Chemistry',
    subjects: ['Organic Chemistry', 'Biochemistry', 'NEET Biology Strategy'],
    experienceYears: 12,
    bio: 'Specializes in NCERT conceptual mapping, reaction mechanism mastery, and high-accuracy NEET error-reduction workshops.',
    photoUrl: '/src/assets/images/faculty_mentor_1797150135904.jpg',
    isFeatured: true,
    isPublished: true,
    displayOrder: 2,
  },
  {
    id: 'fac-3',
    slug: 'prof-raghav-verma',
    name: 'Prof. Raghav Verma (Sample Profile)',
    designation: 'Senior Mathematics Chair',
    qualifications: 'B.Tech Mathematics & Computing',
    subjects: ['Calculus', 'Coordinate Geometry', 'Algebra'],
    experienceYears: 11,
    bio: 'Guides JEE Main & Advanced students through multi-step graphical visualization and algebraic synthesis for rapid problem solving.',
    photoUrl: '',
    isFeatured: true,
    isPublished: true,
    displayOrder: 3,
  },
];

const STATIC_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-1',
    studentName: 'Ananya Deshmukh (Sample Entry)',
    examName: 'JEE Advanced',
    rankOrScore: 'Sample Top Rank',
    academicYear: '2025',
    courseName: 'JEE Advanced Rankers Program',
    testimonial: 'Structured doubt clinics and 6-hour dual-paper mock cycles made IIT-JEE exam conditions feel familiar.',
    photoUrl: '/src/assets/images/topper_celebration_1797150134015.jpg',
    isFeatured: true,
    isPublished: true,
  },
  {
    id: 'ach-2',
    studentName: 'Rohan Chatterjee (Sample Entry)',
    examName: 'NEET UG',
    rankOrScore: 'Sample High Score',
    academicYear: '2025',
    courseName: 'NEET UG Medical Achievers',
    testimonial: 'Weekly mock diagnostics and NCERT revision sprints made exam-day execution calm and predictable.',
    photoUrl: '',
    isFeatured: true,
    isPublished: true,
  },
  {
    id: 'ach-3',
    studentName: 'Kavya Nair (Sample Entry)',
    examName: 'JEE Main',
    rankOrScore: 'Sample Percentile',
    academicYear: '2024',
    courseName: 'JEE Main Integrated Program',
    testimonial: 'Targeted DPP assignments helped turn weak chapters in rotational mechanics into scoring strengths.',
    photoUrl: '',
    isFeatured: true,
    isPublished: true,
  },
];

const STATIC_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    studentName: 'Siddharth Menon (Sample)',
    batchLabel: '2-Year Classroom Cohort',
    outcome: 'Engineering Track',
    quote:
      'Before joining Target 360, my mock test scores fluctuated wildly. Regular cumulative diagnostics and faculty feedback stabilized my speed and accuracy.',
    photoUrl: '',
    isPublished: true,
  },
  {
    id: 'test-2',
    studentName: 'Priya Krishnan (Sample)',
    batchLabel: 'NEET UG Classroom Cohort',
    outcome: 'Medical Track',
    quote:
      'Every NCERT concept was connected to clinical reasoning and visual memory charts. The weekly OMR practice built genuine exam-hall stamina.',
    photoUrl: '',
    isPublished: true,
  },
];

const STATIC_NOTICES: NoticeItem[] = [
  {
    id: 'not-1',
    title: 'Admissions Open for 2026–27 JEE, NEET & Foundation Batches',
    category: 'Admissions',
    summary: 'Registrations and diagnostic counselling slots are open for April and May classroom cohorts.',
    content:
      'Prospective students and parents may submit the online admission enquiry form or visit the Academic Counselling Desk Monday through Saturday between 8:00 AM and 7:30 PM.',
    attachmentUrl: '',
    isImportant: true,
    showOnHomepage: true,
    publishDate: '2026-04-01T09:00:00.000Z',
    status: 'published',
  },
  {
    id: 'not-2',
    title: 'Target 360 Scholarship & Diagnostic Screening Dates Announced',
    category: 'Examination',
    summary: 'Upcoming Sunday diagnostic assessment schedule for Class VIII–XII entrants.',
    content:
      'Students seeking merit-based scholarship evaluation for upcoming JEE Main, JEE Advanced, NEET UG, and Foundation batches can register via the Admissions page.',
    attachmentUrl: '',
    isImportant: true,
    showOnHomepage: true,
    publishDate: '2026-03-28T09:00:00.000Z',
    status: 'published',
  },
  {
    id: 'not-3',
    title: 'Parent-Mentor Academic Progress Briefing Schedule',
    category: 'Events',
    summary: 'Monthly individual performance review meetings for enrolled classroom batches.',
    content:
      'Parents will receive batch-wise slot timings through registered contact numbers and the Student Portal notice board.',
    attachmentUrl: '',
    isImportant: false,
    showOnHomepage: true,
    publishDate: '2026-03-20T09:00:00.000Z',
    status: 'published',
  },
];

const STATIC_GALLERY: GalleryAlbum[] = [
  {
    id: 'alb-1',
    title: 'Campus & Academic Wings',
    category: 'Campus',
    description: 'Modern lecture halls, quiet reading zones, and glass-walled study pods.',
    coverUrl: '/src/assets/images/hero_campus_1797150133343.jpg',
    isPublished: true,
    media: [
      {
        id: 'med-1',
        albumId: 'alb-1',
        mediaType: 'image',
        url: '/src/assets/images/hero_campus_1797150133343.jpg',
        caption: 'Main Academic Atrium',
        sortOrder: 1,
      },
      {
        id: 'med-2',
        albumId: 'alb-1',
        mediaType: 'image',
        url: '/src/assets/images/classroom_lecture_1797150134439.jpg',
        caption: 'Smart Interactive Lecture Hall',
        sortOrder: 2,
      },
      {
        id: 'med-3',
        albumId: 'alb-1',
        mediaType: 'image',
        url: '/src/assets/images/science_laboratory_1797150132974.jpg',
        caption: 'Reference Library & Quiet Pods',
        sortOrder: 3,
      },
    ],
  },
  {
    id: 'alb-2',
    title: 'Scholar Felicitations & Workshops',
    category: 'Events',
    description: 'Academic merit recognitions and concept masterclasses.',
    coverUrl: '/src/assets/images/topper_celebration_1797150134015.jpg',
    isPublished: true,
    media: [
      {
        id: 'med-4',
        albumId: 'alb-2',
        mediaType: 'image',
        url: '/src/assets/images/topper_celebration_1797150134015.jpg',
        caption: 'Merit Scholar Recognition Day',
        sortOrder: 1,
      },
    ],
  },
];

const STATIC_STUDY_RESOURCES: StudyResourceItem[] = [
  {
    id: 'res-1',
    title: 'JEE Main & Advanced Syllabus Blueprint',
    category: 'Syllabus & Exam Pattern',
    examTrack: 'JEE Main & Advanced',
    description:
      'Chapter-wise weightage overview, Physics/Chemistry/Mathematics topic sequence, and recommended NCERT alignment checklist.',
    resourceType: 'Guide',
    resourceUrl: '/courses/jee-main',
    isPublished: true,
    createdAt: '2026-03-15T09:00:00.000Z',
  },
  {
    id: 'res-2',
    title: 'NEET UG NCERT Biology & Chemistry Mastery Map',
    category: 'Syllabus & Exam Pattern',
    examTrack: 'NEET UG',
    description:
      'Structured revision sequence covering Botany, Zoology, Organic & Inorganic NCERT chapters for 720-mark test readiness.',
    resourceType: 'Guide',
    resourceUrl: '/courses/neet-ug',
    isPublished: true,
    createdAt: '2026-03-15T09:00:00.000Z',
  },
  {
    id: 'res-3',
    title: 'NTA Pulse Online Mock Test & CBT Practice Portal',
    category: 'Online Test Platform',
    examTrack: 'JEE & NEET',
    description:
      'Launch the Target 360 NTA Pulse examination environment for full-length JEE Main, JEE Advanced, and NEET UG mock tests with analytics.',
    resourceType: 'TestLink',
    resourceUrl: '/student',
    isPublished: true,
    createdAt: '2026-03-15T09:00:00.000Z',
  },
  {
    id: 'res-4',
    title: 'Junior Foundation Olympiad & NTSE Bridge Planner',
    category: 'Foundation Guides',
    examTrack: 'Foundation (VIII–X)',
    description:
      'Balanced study planner combining school board preparation with early Science & Mathematics Olympiad reasoning.',
    resourceType: 'Guide',
    resourceUrl: '/courses/foundation-courses',
    isPublished: true,
    createdAt: '2026-03-15T09:00:00.000Z',
  },
];

const STATIC_HOMEPAGE_SECTIONS: HomepageSectionConfig[] = [
  {
    id: 'hp-hero',
    sectionKey: 'hero',
    title: 'Hero Banner',
    isEnabled: true,
    sortOrder: 1,
    config: {
      headline: "Your Journey to India's Top Competitive Exams Starts Here.",
      subtitle:
        'Prepare smarter, learn better and move closer to your academic goals with Target 360 Institute.',
      primaryCtaLabel: 'Apply for Admission',
      primaryCtaHref: '/admissions',
      secondaryCtaLabel: 'Explore Courses',
      secondaryCtaHref: '/courses',
      heroImage: '/src/assets/images/hero_campus_1797150133343.jpg',
    },
  },
  {
    id: 'hp-counters',
    sectionKey: 'counters',
    title: 'Institutional Counters',
    isEnabled: true,
    sortOrder: 2,
    config: {
      items: [
        { label: 'Core Exam Programs', value: 4, suffix: '' },
        { label: 'Dedicated Subject Mentors', value: 24, suffix: '+' },
        { label: 'Weekly Practice Drills', value: 120, suffix: '+' },
        { label: 'Target Score Focus', value: 360, suffix: '°' },
      ],
    },
  },
  {
    id: 'hp-courses',
    sectionKey: 'courses',
    title: 'Courses Overview',
    isEnabled: true,
    sortOrder: 3,
    config: {
      heading: 'Academic Programs Designed for Mastery',
      subheading: 'Focused classroom and hybrid tracks tailored to each stage of competitive preparation.',
    },
  },
  {
    id: 'hp-why',
    sectionKey: 'why_choose',
    title: 'Why Choose Target 360',
    isEnabled: true,
    sortOrder: 4,
    config: {
      heading: 'Academic Discipline Without Guesswork',
      pillars: [
        {
          index: '01',
          title: 'Concept-First Pedagogy',
          detail:
            'Every topic starts from physical and mathematical first principles before progressing to exam-level speed drills.',
        },
        {
          index: '02',
          title: 'NTA Pulse Test Diagnostics',
          detail: 'Item-level time and accuracy telemetry synced with our dedicated online examination engine.',
        },
        {
          index: '03',
          title: 'Structured Doubt Resolution',
          detail: 'Scheduled daily faculty clinics ensure unresolved gaps never compound across chapters.',
        },
        {
          index: '04',
          title: 'Transparent Parent Reporting',
          detail: 'Attendance readiness and periodic assessment summaries keep families informed throughout the academic year.',
        },
      ],
    },
  },
  {
    id: 'hp-faculty',
    sectionKey: 'faculty',
    title: 'Faculty Highlights',
    isEnabled: true,
    sortOrder: 5,
    config: { heading: 'Mentors Who Teach From First Principles' },
  },
  {
    id: 'hp-results',
    sectionKey: 'results',
    title: 'Results & Toppers',
    isEnabled: true,
    sortOrder: 6,
    config: { heading: 'Scholar Outcomes & Academic Milestones' },
  },
  {
    id: 'hp-nta-pulse',
    sectionKey: 'nta_pulse',
    title: 'NTA Pulse Online Test Platform',
    isEnabled: true,
    sortOrder: 7,
    config: {
      heading: 'Practice Like the Real Exam. Prepare for the Real Challenge.',
      subheading: 'Dedicated online test platform integrated with Target 360 Institute cohorts for realistic CBT readiness.',
      ctaLabel: 'Explore Online Test Platform',
      features: [
        { title: 'JEE Main Mock Tests', detail: 'Full-length NTA interface simulations with section-wise speed calibration.' },
        { title: 'NEET UG Mock Tests', detail: 'High-accuracy Biology, Chemistry & Physics test cycles with negative-marking diagnostics.' },
        { title: 'JEE Advanced Practice', detail: 'Multi-concept Paper 1 & Paper 2 stamina assessments for serious rankers.' },
        { title: 'CBT Examination Interface', detail: 'Authentic question palette, mark-for-review controls, and timed section transitions.' },
        { title: 'Detailed Performance Analytics', detail: 'Topic-level accuracy heatmaps, time-per-question metrics, and batch benchmarking.' },
      ],
    },
  },
  {
    id: 'hp-testimonials',
    sectionKey: 'testimonials',
    title: 'Student Testimonials',
    isEnabled: true,
    sortOrder: 8,
    config: { heading: 'Voices From Our Classrooms' },
  },
  {
    id: 'hp-facilities',
    sectionKey: 'facilities',
    title: 'Institute Facilities & Events',
    isEnabled: true,
    sortOrder: 9,
    config: {
      heading: 'Campus Infrastructure & Upcoming Events',
      facilities: [
        {
          title: 'Smart Interactive Lecture Halls',
          detail: 'Acoustically tuned tiered classrooms equipped with high-contrast digital boards and recorded revision support.',
          image: '/src/assets/images/classroom_lecture_1797150134439.jpg',
        },
        {
          title: 'Quiet Study Pods & Reference Library',
          detail: 'Supervised individual reading desks and curated JEE/NEET reference collections open after class hours.',
          image: '/src/assets/images/science_laboratory_1797150132974.jpg',
        },
      ],
      upcomingEvents: [
        {
          date: 'Every Sunday · 10:00 AM',
          title: 'Open Academic Counselling & Diagnostic Orientation',
          location: 'Campus Seminar Hall A',
        },
        {
          date: 'May 2026',
          title: 'JEE & NEET Foundation Bridge Workshop',
          location: 'Main Auditorium',
        },
      ],
    },
  },
  {
    id: 'hp-notices',
    sectionKey: 'notices',
    title: 'Latest Announcements',
    isEnabled: true,
    sortOrder: 10,
    config: { heading: 'Official Notices & Schedules' },
  },
  {
    id: 'hp-faq',
    sectionKey: 'faq',
    title: 'Frequently Asked Questions',
    isEnabled: true,
    sortOrder: 11,
    config: {
      heading: 'Admissions & Academic FAQs',
      items: [
        {
          q: 'How do students apply for admission to Target 360 Institute?',
          a: 'Submit the online Admission Enquiry form or visit our Academic Counselling Desk. Our counsellors match students to the appropriate batch based on their target examination and current class.',
        },
        {
          q: 'Are scholarships or diagnostic assessments available?',
          a: 'Yes. Diagnostic scholarship tests are held prior to each batch intake. Dates are published on the Notices page.',
        },
        {
          q: 'How do parents track attendance and test scores?',
          a: 'Enrolled students receive Student Portal access designed to connect with our RFID campus attendance system and NTA Pulse testing platform.',
        },
        {
          q: 'Where can fee structures and batch seat counts be confirmed?',
          a: 'Verified fee schedules and batch availability are provided directly by our Admissions Desk upon enquiry.',
        },
      ],
    },
  },
];

export const STATIC_ABOUT_PAGE: CmsPage = {
  id: 'page-about',
  slug: 'about',
  title: 'About Target 360 Institute',
  subtitle: 'Built on rigorous academic mentorship, transparent student diagnostics, and disciplined classroom execution.',
  heroImage: '/src/assets/images/hero_campus_1797150133343.jpg',
  sections: [
    {
      id: 'sec-vision',
      type: 'text_block',
      heading: 'Our Vision & Mission',
      body: 'Target 360 Institute exists to make structured, distraction-free JEE, NEET, and Foundation preparation accessible through disciplined pedagogy, consistent testing, and accountable mentorship.',
    },
    {
      id: 'sec-director',
      type: 'split_media',
      heading: "Director's Message",
      body: 'Competitive success is rarely an accident of last-minute intensity; it is the compound result of clear fundamentals, timely doubt resolution, and calm execution under exam conditions. At Target 360 Institute, our faculty stand beside every learner across every test cycle.',
      imageUrl: '/src/assets/images/director_portrait_1797150136174.jpg',
    },
    {
      id: 'sec-philosophy',
      type: 'feature_list',
      heading: 'Teaching Philosophy & Infrastructure',
      body: 'Concept-driven lectures paired with tiered lecture halls, quiet library pods, RFID attendance readiness, and NTA Pulse test diagnostics.',
    },
  ],
  status: 'published',
  publishAt: null,
  seoTitle: 'About Us | Target 360 Institute',
  seoDescription:
    'Learn about Target 360 Institute vision, teaching philosophy, campus infrastructure, and academic leadership.',
  seoKeywords: 'Target 360 Institute, JEE coaching, NEET coaching, academic philosophy',
  canonicalUrl: '',
  ogImage: '/src/assets/images/hero_campus_1797150133343.jpg',
  noIndex: false,
  updatedAt: '2026-04-01T09:00:00.000Z',
};

export const STATIC_CMS_PAGES: Record<string, CmsPage> = {
  about: STATIC_ABOUT_PAGE,
};

export const STATIC_BOOTSTRAP_DATA: PublicBootstrapPayload = {
  settings: STATIC_SETTINGS,
  homepageSections: STATIC_HOMEPAGE_SECTIONS,
  courses: STATIC_COURSES,
  faculty: STATIC_FACULTY,
  achievements: STATIC_ACHIEVEMENTS,
  testimonials: STATIC_TESTIMONIALS,
  notices: STATIC_NOTICES,
  gallery: STATIC_GALLERY,
  publishedPages: [
    {
      id: STATIC_ABOUT_PAGE.id,
      slug: STATIC_ABOUT_PAGE.slug,
      title: STATIC_ABOUT_PAGE.title,
      subtitle: STATIC_ABOUT_PAGE.subtitle,
      seoTitle: STATIC_ABOUT_PAGE.seoTitle,
      seoDescription: STATIC_ABOUT_PAGE.seoDescription,
    },
  ],
  studyResources: STATIC_STUDY_RESOURCES,
};

const LOCAL_ENQUIRIES_KEY = 'target360_local_enquiries';

export function saveLocalEnquiry(input: {
  studentName: string;
  parentName: string;
  phone: string;
  email: string;
  courseInterested: string;
  currentClass: string;
  preferredBatch: string;
  message: string;
  source: 'admission_form' | 'contact_form';
}): { id: string; referenceCode: string } {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
  const referenceCode = `T360-${id.slice(0, 8).toUpperCase()}`;
  const now = new Date().toISOString();

  const record: EnquiryItem = {
    id,
    studentName: input.studentName,
    parentName: input.parentName,
    phone: input.phone,
    email: input.email,
    courseInterested: input.courseInterested,
    currentClass: input.currentClass,
    preferredBatch: input.preferredBatch,
    message: input.message,
    source: input.source,
    status: 'New',
    assignedTo: null,
    nextFollowupDate: null,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const existingRaw = localStorage.getItem(LOCAL_ENQUIRIES_KEY);
    const existing: EnquiryItem[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.unshift(record);
    localStorage.setItem(LOCAL_ENQUIRIES_KEY, JSON.stringify(existing.slice(0, 50)));
  } catch {
    // Ignore storage quota errors in restricted/incognito browsers
  }

  return { id, referenceCode };
}

export interface StudentPreviewPayload {
  student: {
    id: string;
    studentCode: string;
    fullName: string;
    email: string;
    phone: string;
    parentName: string;
    parentPhone: string;
    courseTitle: string | null;
    courseDuration: string | null;
    batchName: string | null;
    batchSchedule: string | null;
    rfidCardUid: string | null;
    ntaPulseExternalId: string | null;
    enrollmentStatus: string;
  };
  attendance: AttendanceEventRecord[];
  examResults: ExamResultRecord[];
  notices: NoticeItem[];
  readiness: {
    rfidConfigured: boolean;
    ntaPulseConfigured: boolean;
  };
}

export function getStudentPreviewPayload(emailOverride?: string): StudentPreviewPayload {
  return {
    student: {
      id: 'preview-student-1',
      studentCode: 'T360-PREVIEW-01',
      fullName: 'Student Portal Preview',
      email: emailOverride || 'student.preview@target360institute.example',
      phone: '+91 98000 36000',
      parentName: 'Parent / Guardian',
      parentPhone: '+91 98000 36001',
      courseTitle: 'JEE Main Integrated Program',
      courseDuration: '2 Year Integrated',
      batchName: 'Aarambh Morning Batch',
      batchSchedule: 'Mon–Fri · 8:00 AM – 12:30 PM',
      rfidCardUid: 'SAMPLE-CARD-01',
      ntaPulseExternalId: 'NTAPULSE-SAMPLE-01',
      enrollmentStatus: 'Frontend Preview',
    },
    attendance: [
      {
        id: 'att-preview-1',
        studentId: 'preview-student-1',
        cardUid: 'SAMPLE-CARD-01',
        eventType: 'ENTRY',
        readerId: 'GATE-A-01',
        campusGate: 'Main Academic Block',
        recordedAt: '2026-04-15T07:52:00.000Z',
        parentNotified: true,
      },
      {
        id: 'att-preview-2',
        studentId: 'preview-student-1',
        cardUid: 'SAMPLE-CARD-01',
        eventType: 'EXIT',
        readerId: 'GATE-A-01',
        campusGate: 'Main Academic Block',
        recordedAt: '2026-04-15T12:36:00.000Z',
        parentNotified: true,
      },
    ],
    examResults: [
      {
        id: 'res-preview-1',
        studentId: 'preview-student-1',
        ntaPulseExamId: 'NP-2026-01',
        examTitle: 'Sample CBT Minor Test 01 (Physics · Chemistry · Maths)',
        examDate: '2026-04-12',
        maxMarks: 300,
        obtainedMarks: 242,
        percentile: 98.4,
        rankInBatch: 4,
        subjectBreakdown: { Physics: 84, Chemistry: 78, Mathematics: 80 },
        syncedAt: '2026-04-12T18:00:00.000Z',
      },
    ],
    notices: STATIC_NOTICES,
    readiness: {
      rfidConfigured: false,
      ntaPulseConfigured: false,
    },
  };
}
