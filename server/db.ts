import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'target360.sqlite');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role_key TEXT NOT NULL,
    custom_permissions_json TEXT NOT NULL DEFAULT '[]',
    password_hash TEXT NOT NULL,
    is_suspended INTEGER NOT NULL DEFAULT 0,
    student_code TEXT,
    last_login_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS pages (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    hero_image TEXT NOT NULL DEFAULT '',
    sections_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'published',
    publish_at TEXT,
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    seo_keywords TEXT NOT NULL DEFAULT '',
    canonical_url TEXT NOT NULL DEFAULT '',
    og_image TEXT NOT NULL DEFAULT '',
    no_index INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS homepage_sections (
    id TEXT PRIMARY KEY,
    section_key TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    is_enabled INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    config_json TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    duration TEXT NOT NULL DEFAULT '',
    eligibility TEXT NOT NULL DEFAULT '',
    subjects_json TEXT NOT NULL DEFAULT '[]',
    curriculum_json TEXT NOT NULL DEFAULT '[]',
    features_json TEXT NOT NULL DEFAULT '[]',
    image_url TEXT NOT NULL DEFAULT '',
    is_published INTEGER NOT NULL DEFAULT 1,
    is_featured INTEGER NOT NULL DEFAULT 0,
    display_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS batches (
    id TEXT PRIMARY KEY,
    course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    target_year TEXT NOT NULL,
    schedule TEXT NOT NULL,
    mode TEXT NOT NULL,
    start_date TEXT NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 60,
    status TEXT NOT NULL DEFAULT 'Open'
  );

  CREATE TABLE IF NOT EXISTS faculty (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    designation TEXT NOT NULL DEFAULT '',
    qualifications TEXT NOT NULL DEFAULT '',
    subjects_json TEXT NOT NULL DEFAULT '[]',
    experience_years INTEGER NOT NULL DEFAULT 0,
    bio TEXT NOT NULL DEFAULT '',
    photo_url TEXT NOT NULL DEFAULT '',
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 1,
    display_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    student_name TEXT NOT NULL,
    exam_name TEXT NOT NULL,
    rank_or_score TEXT NOT NULL,
    academic_year TEXT NOT NULL,
    course_name TEXT NOT NULL DEFAULT '',
    testimonial TEXT NOT NULL DEFAULT '',
    photo_url TEXT NOT NULL DEFAULT '',
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id TEXT PRIMARY KEY,
    student_name TEXT NOT NULL,
    batch_label TEXT NOT NULL,
    outcome TEXT NOT NULL,
    quote TEXT NOT NULL,
    photo_url TEXT NOT NULL DEFAULT '',
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id TEXT PRIMARY KEY,
    student_name TEXT NOT NULL,
    parent_name TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    course_interested TEXT NOT NULL,
    current_class TEXT NOT NULL DEFAULT '',
    preferred_batch TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'admission_form',
    status TEXT NOT NULL DEFAULT 'New',
    assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
    next_followup_date TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS enquiry_followups (
    id TEXT PRIMARY KEY,
    enquiry_id TEXT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    call_outcome TEXT NOT NULL DEFAULT '',
    followup_date TEXT,
    recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    recorded_by_name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notices (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    summary TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    attachment_url TEXT NOT NULL DEFAULT '',
    is_important INTEGER NOT NULL DEFAULT 0,
    show_on_homepage INTEGER NOT NULL DEFAULT 0,
    publish_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS gallery_albums (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Campus',
    description TEXT NOT NULL DEFAULT '',
    cover_url TEXT NOT NULL DEFAULT '',
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS gallery_media (
    id TEXT PRIMARY KEY,
    album_id TEXT NOT NULL REFERENCES gallery_albums(id) ON DELETE CASCADE,
    media_type TEXT NOT NULL DEFAULT 'image',
    url TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    institute_name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    logo_url TEXT NOT NULL DEFAULT '',
    favicon_url TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL,
    map_lat REAL NOT NULL,
    map_lng REAL NOT NULL,
    map_place_label TEXT NOT NULL,
    phones_json TEXT NOT NULL,
    emails_json TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    office_timings TEXT NOT NULL,
    social_links_json TEXT NOT NULL,
    theme_primary TEXT NOT NULL,
    theme_accent TEXT NOT NULL,
    footer_text TEXT NOT NULL,
    robots_txt TEXT NOT NULL,
    sitemap_enabled INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY,
    actor_email TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL DEFAULT '',
    details TEXT NOT NULL DEFAULT '',
    ip_address TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS visitor_analytics (
    visit_date TEXT NOT NULL,
    page_path TEXT NOT NULL,
    views_count INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (visit_date, page_path)
  );

  CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    student_code TEXT UNIQUE NOT NULL,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    parent_name TEXT NOT NULL DEFAULT '',
    parent_phone TEXT NOT NULL DEFAULT '',
    course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
    batch_id TEXT REFERENCES batches(id) ON DELETE SET NULL,
    nta_pulse_external_id TEXT UNIQUE,
    enrollment_status TEXT NOT NULL DEFAULT 'Active',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS student_rfid_cards (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    card_uid TEXT UNIQUE NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    assigned_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attendance_events (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    card_uid TEXT NOT NULL,
    event_type TEXT NOT NULL,
    reader_id TEXT NOT NULL,
    campus_gate TEXT NOT NULL DEFAULT '',
    recorded_at TEXT NOT NULL,
    parent_notified INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS examination_results (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    nta_pulse_exam_id TEXT NOT NULL,
    exam_title TEXT NOT NULL,
    exam_date TEXT NOT NULL,
    max_marks REAL NOT NULL,
    obtained_marks REAL NOT NULL,
    percentile REAL,
    rank_in_batch INTEGER,
    subject_breakdown_json TEXT NOT NULL DEFAULT '{}',
    synced_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS study_resources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Study Material',
    exam_track TEXT NOT NULL DEFAULT 'JEE & NEET',
    description TEXT NOT NULL DEFAULT '',
    resource_type TEXT NOT NULL DEFAULT 'Guide',
    resource_url TEXT NOT NULL DEFAULT '',
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
`);

function ensureColumn(tableName: string, columnName: string, definition: string): void {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

ensureColumn('courses', 'objectives_json', "TEXT NOT NULL DEFAULT '[]'");
ensureColumn('courses', 'methodology', "TEXT NOT NULL DEFAULT ''");
ensureColumn('courses', 'academic_schedule', "TEXT NOT NULL DEFAULT ''");
ensureColumn('courses', 'assessment_methodology', "TEXT NOT NULL DEFAULT ''");
ensureColumn('courses', 'faqs_json', "TEXT NOT NULL DEFAULT '[]'");
ensureColumn('courses', 'faculty_ids_json', "TEXT NOT NULL DEFAULT '[]'");

ensureColumn('site_settings', 'nta_pulse_url', "TEXT NOT NULL DEFAULT '/student'");
ensureColumn('site_settings', 'promo_banner_enabled', 'INTEGER NOT NULL DEFAULT 1');
ensureColumn('site_settings', 'promo_banner_text', "TEXT NOT NULL DEFAULT 'Admissions Open for JEE, NEET & Foundation Batches 2026–27'");
ensureColumn('site_settings', 'promo_banner_cta_label', "TEXT NOT NULL DEFAULT 'Apply for Admission'");
ensureColumn('site_settings', 'promo_banner_cta_href', "TEXT NOT NULL DEFAULT '/admissions'");
ensureColumn('site_settings', 'privacy_policy_text', "TEXT NOT NULL DEFAULT ''");
ensureColumn('site_settings', 'terms_text', "TEXT NOT NULL DEFAULT ''");

function seedInitialData(): void {
  const now = new Date().toISOString();

  const existingSettings = db.prepare('SELECT id FROM site_settings WHERE id = 1').get();
  if (!existingSettings) {
    db.prepare(`
      INSERT INTO site_settings (
        id, institute_name, tagline, logo_url, favicon_url, address,
        map_lat, map_lng, map_place_label, phones_json, emails_json,
        whatsapp_number, office_timings, social_links_json, theme_primary,
        theme_accent, footer_text, robots_txt, sitemap_enabled, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      'TARGET 360 INSTITUTE',
      'Your Vision. Our Direction. Your Success.',
      '',
      '',
      'Academic Campus Block A, Institutional Sector 14, New Delhi 110075 (Editable in Website Settings)',
      28.6139,
      77.209,
      'Target 360 Institute Main Campus',
      JSON.stringify(['+91 98000 36000 (Admissions)', '+91 11 4000 3600 (Academic Desk)']),
      JSON.stringify(['admissions@target360institute.example', 'support@target360institute.example']),
      '919800036000',
      'Monday – Saturday · 8:00 AM to 7:30 PM',
      JSON.stringify({
        youtube: 'https://youtube.com',
        instagram: 'https://instagram.com',
        linkedin: 'https://linkedin.com',
      }),
      '#0B1528',
      '#2563EB',
      '© 2026 Target 360 Institute. All rights reserved. Placeholder institutional copy editable via Super Admin CMS.',
      'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /student\nSitemap: /sitemap.xml',
      1,
      now
    );
  }

  const courseCount = (db.prepare('SELECT COUNT(*) as c FROM courses').get() as { c: number }).c;
  if (courseCount === 0) {
    const courses = [
      {
        id: 'course-jee-main',
        slug: 'jee-main',
        title: 'JEE Main Integrated Program',
        category: 'Engineering',
        tagline: 'Concept-first Physics, Chemistry & Mathematics aligned with NTA pattern',
        description:
          'Structured classroom and test-series preparation covering the full NCERT and NTA JEE Main syllabus with weekly cumulative testing, dedicated doubt clinics, and personalized mentor reviews. Course schedule and fee details are configurable in the Admin CMS.',
        duration: '1 Year / 2 Year Tracks',
        eligibility: 'Class XI, XII & XII Passed Aspirants',
        subjects: ['Physics', 'Chemistry', 'Mathematics'],
        curriculum: [
          { module: 'Foundation & Mechanics', topics: ['Kinematics', 'Laws of Motion', 'Work, Energy & Rotational Dynamics', 'Atomic Structure & Stoichiometry', 'Quadratic Equations & Trigonometry'] },
          { module: 'Electrodynamics & Organic Core', topics: ['Electrostatics & Current Electricity', 'Magnetism & EMI', 'Reaction Mechanisms & Hydrocarbons', 'Coordinate Geometry & Calculus'] },
          { module: 'Mock Cycles & Speed Refinement', topics: ['Modern Physics & Optics', 'Coordination Compounds & Electrochemistry', 'Full-Length CBT Simulators via NTA Pulse'] },
        ],
        features: [
          'Daily Practice Problems (DPPs) with graded difficulty tiers',
          'Weekly CBT assessments integrated with Target 360 NTA Pulse',
          'One-on-one faculty doubt resolution desks',
          'RFID-tracked campus attendance & parent alert readiness',
        ],
        imageUrl: '/src/assets/images/classroom_lecture_1797150134439.jpg',
        isPublished: 1,
        isFeatured: 1,
        displayOrder: 1,
        batches: [
          { id: 'batch-jeem-1', name: 'Aarambh Morning Batch', targetYear: 'JEE 2027', schedule: 'Mon–Fri · 8:00 AM – 12:30 PM', mode: 'Offline Classroom', startDate: '2026-04-15', capacity: 60, status: 'Open' },
          { id: 'batch-jeem-2', name: 'Sankalp Evening Batch', targetYear: 'JEE 2027', schedule: 'Mon–Fri · 4:00 PM – 8:00 PM', mode: 'Hybrid Classroom', startDate: '2026-05-04', capacity: 50, status: 'Fast Filling' },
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
          { module: 'Analytical Mechanics & Calculus', topics: ['Rigid Body Dynamics', 'Thermodynamics & Kinetic Theory', 'Differential & Integral Calculus', 'Chemical Equilibrium'] },
          { module: 'Multi-Concept Synthesis', topics: ['Wave Optics & Modern Physics', 'Stereochemistry & Biomolecules', 'Vectors, 3D Geometry & Complex Numbers'] },
          { module: 'All-India Ranker Test Series', topics: ['Dual-Paper 6-Hour Simulations', 'Error Analysis & Time Allocation Audits'] },
        ],
        features: [
          'Small mentor-to-student cohort ratio',
          'Multi-concept non-routine problem banks',
          'Detailed item-level test analytics on NTA Pulse',
          'Dedicated Olympiad enrichment seminars',
        ],
        imageUrl: '/src/assets/images/science_laboratory_1797150132974.jpg',
        isPublished: 1,
        isFeatured: 1,
        displayOrder: 2,
        batches: [
          { id: 'batch-jeea-1', name: 'Vikramaditya Rankers Cohort', targetYear: 'IIT-JEE 2027', schedule: 'Tue–Sun · 8:30 AM – 1:30 PM', mode: 'Offline Classroom', startDate: '2026-04-20', capacity: 40, status: 'Open' },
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
          { module: 'NCERT Core Foundation', topics: ['Cell Biology & Genetics', 'Human Physiology', 'Mechanics & Properties of Matter', 'Chemical Bonding & Mole Concept'] },
          { module: 'Applied Medical Sciences', topics: ['Plant Physiology & Ecology', 'Biotechnology & Immunology', 'Optics & Semiconductors', 'Organic Functional Groups'] },
          { module: 'Grand NEET Mock Marathon', topics: ['720-Mark Full Syllabus Tests', 'Negative Marking Elimination Workshops'] },
        ],
        features: [
          'NCERT line-by-line question bank & flashcards',
          'Weekly 720-mark NEET pattern evaluations',
          'Medical mentor guidance & diagram drills',
          'Regular parent-faculty academic briefings',
        ],
        imageUrl: '/src/assets/images/hero_campus_1797150133343.jpg',
        isPublished: 1,
        isFeatured: 1,
        displayOrder: 3,
        batches: [
          { id: 'batch-neet-1', name: 'Dhanvantari Morning Batch', targetYear: 'NEET 2027', schedule: 'Mon–Sat · 8:00 AM – 1:00 PM', mode: 'Offline Classroom', startDate: '2026-04-18', capacity: 65, status: 'Open' },
          { id: 'batch-neet-2', name: 'Charaka Repeater Batch', targetYear: 'NEET 2027', schedule: 'Mon–Sat · 1:30 PM – 6:30 PM', mode: 'Offline Classroom', startDate: '2026-05-12', capacity: 60, status: 'Upcoming' },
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
          { module: 'School Board Excellence', topics: ['Complete CBSE/ICSE Syllabus Coverage', 'Structured Written Answer Practice'] },
          { module: 'Olympiad & Competitive Bridge', topics: ['Number Theory & Combinatorics', 'Experimental Physics & Logic Puzzles'] },
        ],
        features: [
          'School-friendly evening & weekend schedules',
          'Interactive conceptual demonstrations',
          'Olympiad & NTSE readiness modules',
          'Quarterly progress diagnostics for parents',
        ],
        imageUrl: '/src/assets/images/topper_celebration_1797150134015.jpg',
        isPublished: 1,
        isFeatured: 1,
        displayOrder: 4,
        batches: [
          { id: 'batch-found-1', name: 'Pragati Weekend Batch', targetYear: '2026–27', schedule: 'Sat & Sun · 9:00 AM – 1:00 PM', mode: 'Offline Classroom', startDate: '2026-04-11', capacity: 45, status: 'Open' },
        ],
      },
    ];

    const insertCourse = db.prepare(`
      INSERT INTO courses (id, slug, title, category, tagline, description, duration, eligibility, subjects_json, curriculum_json, features_json, image_url, is_published, is_featured, display_order, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertBatch = db.prepare(`
      INSERT INTO batches (id, course_id, name, target_year, schedule, mode, start_date, capacity, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of courses) {
      insertCourse.run(
        c.id, c.slug, c.title, c.category, c.tagline, c.description, c.duration,
        c.eligibility, JSON.stringify(c.subjects), JSON.stringify(c.curriculum),
        JSON.stringify(c.features), c.imageUrl, c.isPublished, c.isFeatured, c.displayOrder, now
      );
      for (const b of c.batches) {
        insertBatch.run(b.id, c.id, b.name, b.targetYear, b.schedule, b.mode, b.startDate, b.capacity, b.status);
      }
    }
  }

  const facultyCount = (db.prepare('SELECT COUNT(*) as c FROM faculty').get() as { c: number }).c;
  if (facultyCount === 0) {
    const insertFaculty = db.prepare(`
      INSERT INTO faculty (id, slug, name, designation, qualifications, subjects_json, experience_years, bio, photo_url, is_featured, is_published, display_order, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const facultySeed = [
      {
        id: 'fac-1',
        slug: 'dr-arvind-sharma',
        name: 'Prof. Arvind Sharma (Placeholder Profile)',
        designation: 'Academic Director & Head of Physics',
        qualifications: 'M.Tech / Ph.D. Physics (Update verified credentials in CMS)',
        subjects: ['Mechanics', 'Electrodynamics', 'Modern Physics'],
        experienceYears: 16,
        bio: 'Placeholder faculty bio editable from the Admin Dashboard. Leads curriculum design, concept visualization lectures, and JEE Advanced mentor cohorts.',
        photoUrl: '/src/assets/images/director_portrait_1797150136174.jpg',
        isFeatured: 1,
        displayOrder: 1,
      },
      {
        id: 'fac-2',
        slug: 'dr-meera-kulkarni',
        name: 'Dr. Meera Kulkarni (Placeholder Profile)',
        designation: 'Dean of Medical Sciences & Senior Chemistry Mentor',
        qualifications: 'M.Sc., Ph.D. Organic Chemistry (Update verified credentials in CMS)',
        subjects: ['Organic Chemistry', 'Biochemistry', 'NEET Biology Strategy'],
        experienceYears: 12,
        bio: 'Placeholder faculty bio editable from the Admin Dashboard. Specializes in NCERT conceptual mapping, reaction mechanism mastery, and NEET error-reduction workshops.',
        photoUrl: '/src/assets/images/faculty_mentor_1797150135904.jpg',
        isFeatured: 1,
        displayOrder: 2,
      },
      {
        id: 'fac-3',
        slug: 'prof-raghav-verma',
        name: 'Prof. Raghav Verma (Placeholder Profile)',
        designation: 'Senior Mathematics Chair',
        qualifications: 'B.Tech Mathematics & Computing (Update verified credentials in CMS)',
        subjects: ['Calculus', 'Coordinate Geometry', 'Algebra'],
        experienceYears: 11,
        bio: 'Placeholder faculty bio editable from the Admin Dashboard. Guides JEE Main & Advanced students through multi-step graphical and algebraic synthesis.',
        photoUrl: '',
        isFeatured: 1,
        displayOrder: 3,
      },
    ];
    for (const f of facultySeed) {
      insertFaculty.run(
        f.id, f.slug, f.name, f.designation, f.qualifications,
        JSON.stringify(f.subjects), f.experienceYears, f.bio, f.photoUrl,
        f.isFeatured, 1, f.displayOrder, now
      );
    }
  }

  const achCount = (db.prepare('SELECT COUNT(*) as c FROM achievements').get() as { c: number }).c;
  if (achCount === 0) {
    const insertAch = db.prepare(`
      INSERT INTO achievements (id, student_name, exam_name, rank_or_score, academic_year, course_name, testimonial, photo_url, is_featured, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertAch.run(
      'ach-1',
      'Ananya Deshmukh (Sample Entry)',
      'JEE Advanced',
      'Sample Top Rank (Edit in CMS)',
      '2025',
      'JEE Advanced Rankers Program',
      'Placeholder topper story editable via Results Management in the Super Admin console.',
      '/src/assets/images/topper_celebration_1797150134015.jpg',
      1, 1, now
    );
    insertAch.run(
      'ach-2',
      'Rohan Chatterjee (Sample Entry)',
      'NEET UG',
      'Sample High Score (Edit in CMS)',
      '2025',
      'NEET UG Medical Achievers',
      'Weekly mock diagnostics and NCERT revision sprints made exam-day execution calm and predictable.',
      '',
      1, 1, now
    );
    insertAch.run(
      'ach-3',
      'Kavya Nair (Sample Entry)',
      'JEE Main',
      'Sample Percentile (Edit in CMS)',
      '2024',
      'JEE Main Integrated Program',
      'Structured doubt clinics helped turn weak chapters in rotational mechanics into scoring strengths.',
      '',
      1, 1, now
    );
  }

  const testCount = (db.prepare('SELECT COUNT(*) as c FROM testimonials').get() as { c: number }).c;
  if (testCount === 0) {
    const insertTest = db.prepare(`
      INSERT INTO testimonials (id, student_name, batch_label, outcome, quote, photo_url, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertTest.run(
      'test-1',
      'Siddharth Menon (Sample)',
      '2-Year Classroom Cohort',
      'Engineering Track · Editable Outcome',
      'Before joining Target 360, my mock test scores fluctuated wildly. Regular cumulative diagnostics and faculty feedback stabilized my speed and accuracy.',
      '', 1, now
    );
    insertTest.run(
      'test-2',
      'Priya Krishnan (Sample)',
      'NEET UG Classroom Cohort',
      'Medical Track · Editable Outcome',
      'Every NCERT concept was connected to clinical reasoning and visual memory charts. The weekly OMR practice built genuine exam-hall stamina.',
      '', 1, now
    );
  }

  const noticeCount = (db.prepare('SELECT COUNT(*) as c FROM notices').get() as { c: number }).c;
  if (noticeCount === 0) {
    const insertNotice = db.prepare(`
      INSERT INTO notices (id, title, category, summary, content, attachment_url, is_important, show_on_homepage, publish_date, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertNotice.run(
      'not-1',
      'Admissions Open for 2026–27 JEE, NEET & Foundation Batches',
      'Admissions',
      'Registrations and diagnostic counselling slots are open for April and May classroom cohorts.',
      'Prospective students and parents may submit the online admission enquiry form or visit the Academic Counselling Desk Monday through Saturday between 8:00 AM and 7:30 PM. All batch details are editable via the Admin Notice Board.',
      '', 1, 1, now, 'published', now
    );
    insertNotice.run(
      'not-2',
      'Target 360 Scholarship & Diagnostic Screening Dates Announced',
      'Examination',
      'Upcoming Sunday diagnostic assessment schedule for Class VIII–XII entrants.',
      'Students seeking merit-based scholarship evaluation for upcoming JEE Main, JEE Advanced, NEET UG, and Foundation batches can register via the Admissions page.',
      '', 1, 1, now, 'published', now
    );
    insertNotice.run(
      'not-3',
      'Parent-Mentor Academic Progress Briefing Schedule',
      'Events',
      'Monthly individual performance review meetings for enrolled classroom batches.',
      'Parents will receive batch-wise slot timings through registered contact numbers and the Student Portal notice board.',
      '', 0, 1, now, 'published', now
    );
  }

  const albumCount = (db.prepare('SELECT COUNT(*) as c FROM gallery_albums').get() as { c: number }).c;
  if (albumCount === 0) {
    const insertAlbum = db.prepare(`
      INSERT INTO gallery_albums (id, title, category, description, cover_url, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertMedia = db.prepare(`
      INSERT INTO gallery_media (id, album_id, media_type, url, caption, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertAlbum.run(
      'alb-1', 'Campus & Academic Wings', 'Campus',
      'Modern lecture halls, quiet reading zones, and glass-walled study pods.',
      '/src/assets/images/hero_campus_1797150133343.jpg', 1, now
    );
    insertMedia.run('med-1', 'alb-1', 'image', '/src/assets/images/hero_campus_1797150133343.jpg', 'Main Academic Atrium', 1);
    insertMedia.run('med-2', 'alb-1', 'image', '/src/assets/images/classroom_lecture_1797150134439.jpg', 'Smart Interactive Lecture Hall', 2);
    insertMedia.run('med-3', 'alb-1', 'image', '/src/assets/images/science_laboratory_1797150132974.jpg', 'Reference Library & Quiet Pods', 3);

    insertAlbum.run(
      'alb-2', 'Scholar Felicitations & Workshops', 'Events',
      'Academic merit recognitions and concept masterclasses.',
      '/src/assets/images/topper_celebration_1797150134015.jpg', 1, now
    );
    insertMedia.run('med-4', 'alb-2', 'image', '/src/assets/images/topper_celebration_1797150134015.jpg', 'Merit Scholar Recognition Day', 1);
  }

  const hpCount = (db.prepare('SELECT COUNT(*) as c FROM homepage_sections').get() as { c: number }).c;
  if (hpCount === 0) {
    const insertHp = db.prepare(`
      INSERT INTO homepage_sections (id, section_key, title, is_enabled, sort_order, config_json, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const sections = [
      {
        id: 'hp-hero',
        key: 'hero',
        title: 'Hero Banner',
        order: 1,
        config: {
          headline: 'Precision Coaching for JEE, NEET & Foundation',
          subtitle: 'Structured conceptual depth, disciplined weekly testing, and dedicated academic mentorship built for India’s most competitive entrance examinations.',
          primaryCtaLabel: 'Apply for Admission',
          primaryCtaHref: '/admissions',
          secondaryCtaLabel: 'Explore Courses',
          secondaryCtaHref: '/courses',
          heroImage: '/src/assets/images/hero_campus_1797150133343.jpg',
        },
      },
      {
        id: 'hp-counters',
        key: 'counters',
        title: 'Institutional Counters',
        order: 2,
        config: {
          note: 'Placeholder metrics — replace with verified institutional records in Homepage CMS',
          items: [
            { label: 'Core Exam Programs', value: 4, suffix: '' },
            { label: 'Dedicated Subject Mentors', value: 24, suffix: '+' },
            { label: 'Weekly Practice Drills', value: 120, suffix: '+' },
            { label: 'Target Score Focus', value: 360, suffix: '°' },
          ],
        },
      },
      { id: 'hp-courses', key: 'courses', title: 'Courses Overview', order: 3, config: { heading: 'Academic Programs Designed for Mastery', subheading: 'Focused classroom and hybrid tracks tailored to each stage of competitive preparation.' } },
      {
        id: 'hp-why',
        key: 'why_choose',
        title: 'Why Choose Target 360',
        order: 4,
        config: {
          heading: 'Academic Discipline Without Guesswork',
          pillars: [
            { index: '01', title: 'Concept-First Pedagogy', detail: 'Every topic starts from physical and mathematical first principles before progressing to exam-level speed drills.' },
            { index: '02', title: 'NTA Pulse Test Diagnostics', detail: 'Item-level time and accuracy telemetry synced with our dedicated online examination engine.' },
            { index: '03', title: 'Structured Doubt Resolution', detail: 'Scheduled daily faculty clinics ensure unresolved gaps never compound across chapters.' },
            { index: '04', title: 'Transparent Parent Reporting', detail: 'Attendance readiness and periodic assessment summaries keep families informed throughout the academic year.' },
          ],
        },
      },
      { id: 'hp-faculty', key: 'faculty', title: 'Faculty Highlights', order: 5, config: { heading: 'Mentors Who Teach From First Principles' } },
      { id: 'hp-results', key: 'results', title: 'Results & Toppers', order: 6, config: { heading: 'Scholar Outcomes & Academic Milestones' } },
      { id: 'hp-testimonials', key: 'testimonials', title: 'Student Testimonials', order: 7, config: { heading: 'Voices From Our Classrooms' } },
      {
        id: 'hp-facilities',
        key: 'facilities',
        title: 'Institute Facilities & Events',
        order: 8,
        config: {
          heading: 'Campus Infrastructure & Upcoming Events',
          facilities: [
            { title: 'Smart Interactive Lecture Halls', detail: 'Acoustically tuned tiered classrooms equipped with high-contrast digital boards and recorded revision support.', image: '/src/assets/images/classroom_lecture_1797150134439.jpg' },
            { title: 'Quiet Study Pods & Reference Library', detail: 'Supervised individual reading desks and curated JEE/NEET reference collections open after class hours.', image: '/src/assets/images/science_laboratory_1797150132974.jpg' },
          ],
          upcomingEvents: [
            { date: 'Every Sunday · 10:00 AM', title: 'Open Academic Counselling & Diagnostic Orientation', location: 'Campus Seminar Hall A' },
            { date: 'May 2026', title: 'JEE & NEET Foundation Bridge Workshop', location: 'Main Auditorium' },
          ],
        },
      },
      { id: 'hp-notices', key: 'notices', title: 'Latest Announcements', order: 9, config: { heading: 'Official Notices & Schedules' } },
      {
        id: 'hp-faq',
        key: 'faq',
        title: 'Frequently Asked Questions',
        order: 10,
        config: {
          heading: 'Admissions & Academic FAQs',
          items: [
            { q: 'How do students apply for admission to Target 360 Institute?', a: 'Submit the online Admission Enquiry form or visit our Academic Counselling Desk. Our counsellors match students to the appropriate batch based on their target examination and current class.' },
            { q: 'Are scholarships or diagnostic assessments available?', a: 'Yes. Diagnostic scholarship tests are held prior to each batch intake. Dates are published on the Notices page.' },
            { q: 'How do parents track attendance and test scores?', a: 'Enrolled students receive Student Portal access designed to connect with our RFID campus attendance system and NTA Pulse testing platform.' },
            { q: 'Where can fee structures and batch seat counts be confirmed?', a: 'Verified fee schedules and batch availability are provided directly by our Admissions Desk upon enquiry and are never guessed online.' },
          ],
        },
      },
    ];
    for (const s of sections) {
      insertHp.run(s.id, s.key, s.title, 1, s.order, JSON.stringify(s.config), now);
    }
  }

  const pageCount = (db.prepare('SELECT COUNT(*) as c FROM pages').get() as { c: number }).c;
  if (pageCount === 0) {
    const insertPage = db.prepare(`
      INSERT INTO pages (id, slug, title, subtitle, hero_image, sections_json, status, publish_at, seo_title, seo_description, seo_keywords, canonical_url, og_image, no_index, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertPage.run(
      'page-about',
      'about',
      'About Target 360 Institute',
      'Built on rigorous academic mentorship, transparent student diagnostics, and disciplined classroom execution.',
      '/src/assets/images/hero_campus_1797150133343.jpg',
      JSON.stringify([
        {
          id: 'sec-vision',
          type: 'text_block',
          heading: 'Our Vision & Mission',
          body: 'Target 360 Institute exists to make structured, distraction-free JEE, NEET, and Foundation preparation accessible through disciplined pedagogy, consistent testing, and accountable mentorship. Every curriculum calendar and evaluation cycle is editable from our institutional CMS.',
        },
        {
          id: 'sec-director',
          type: 'split_media',
          heading: "Director's Message",
          body: 'Competitive success is rarely an accident of last-minute intensity; it is the compound result of clear fundamentals, timely doubt resolution, and calm execution under exam conditions. At Target 360 Institute, our faculty stand beside every learner across every test cycle. (Placeholder message editable in CMS.)',
          imageUrl: '/src/assets/images/director_portrait_1797150136174.jpg',
        },
        {
          id: 'sec-philosophy',
          type: 'feature_list',
          heading: 'Teaching Philosophy & Infrastructure',
          body: 'Concept-driven lectures paired with tiered lecture halls, quiet library pods, RFID attendance readiness, and NTA Pulse test diagnostics.',
        },
      ]),
      'published',
      null,
      'About Us | Target 360 Institute',
      'Learn about Target 360 Institute vision, teaching philosophy, campus infrastructure, and academic leadership.',
      'Target 360 Institute, JEE coaching, NEET coaching, academic philosophy',
      '',
      '/src/assets/images/hero_campus_1797150133343.jpg',
      0,
      now
    );
  }

  const ntaSection = db.prepare("SELECT id FROM homepage_sections WHERE section_key = 'nta_pulse'").get();
  if (!ntaSection) {
    db.prepare(`
      INSERT INTO homepage_sections (id, section_key, title, is_enabled, sort_order, config_json, updated_at)
      VALUES (?, 'nta_pulse', 'NTA Pulse Online Test Platform', 1, 7, ?, ?)
    `).run(
      'hp-nta-pulse',
      JSON.stringify({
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
      }),
      now
    );
  }

  // Ensure existing hero uses upgraded headline if still on initial default
  const heroRow = db.prepare("SELECT id, config_json FROM homepage_sections WHERE section_key = 'hero'").get() as
    | { id: string; config_json: string }
    | undefined;
  if (heroRow) {
    try {
      const parsedHero = JSON.parse(heroRow.config_json) as Record<string, unknown>;
      if (parsedHero.headline === 'Precision Coaching for JEE, NEET & Foundation') {
        parsedHero.headline = "Your Journey to India's Top Competitive Exams Starts Here.";
        parsedHero.subtitle =
          'Prepare smarter, learn better and move closer to your academic goals with Target 360 Institute.';
        db.prepare('UPDATE homepage_sections SET config_json = ? WHERE id = ?').run(
          JSON.stringify(parsedHero),
          heroRow.id
        );
      }
    } catch {
      // ignore invalid config_json
    }
  }

  // Populate default enriched course fields where empty
  const defaultCourseEnrichments: Record<
    string,
    {
      objectives: string[];
      methodology: string;
      academicSchedule: string;
      assessmentMethodology: string;
      faqs: { q: string; a: string }[];
      facultyIds: string[];
    }
  > = {
    'course-jee-main': {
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
    },
    'course-jee-advanced': {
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
    },
    'course-neet-ug': {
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
    },
    'course-foundation': {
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
    },
  };

  for (const [cid, enrichment] of Object.entries(defaultCourseEnrichments)) {
    const row = db
      .prepare('SELECT id, methodology FROM courses WHERE id = ?')
      .get(cid) as { id: string; methodology: string } | undefined;
    if (row && !row.methodology) {
      db.prepare(
        `UPDATE courses SET
          objectives_json = ?, methodology = ?, academic_schedule = ?,
          assessment_methodology = ?, faqs_json = ?, faculty_ids_json = ?
         WHERE id = ?`
      ).run(
        JSON.stringify(enrichment.objectives),
        enrichment.methodology,
        enrichment.academicSchedule,
        enrichment.assessmentMethodology,
        JSON.stringify(enrichment.faqs),
        JSON.stringify(enrichment.facultyIds),
        cid
      );
    }
  }

  // Ensure default privacy policy & terms copy if blank
  const settingsRow = db.prepare('SELECT privacy_policy_text, terms_text FROM site_settings WHERE id = 1').get() as
    | { privacy_policy_text: string; terms_text: string }
    | undefined;
  if (settingsRow && (!settingsRow.privacy_policy_text || !settingsRow.terms_text)) {
    db.prepare('UPDATE site_settings SET privacy_policy_text = ?, terms_text = ? WHERE id = 1').run(
      settingsRow.privacy_policy_text ||
        'Target 360 Institute respects student and parent privacy. Information submitted through Admission Enquiry or Student Portal forms is used strictly for academic counselling, batch enrollment, campus attendance alerts, and examination reporting. This policy text is editable by the Super Admin in Website Settings.',
      settingsRow.terms_text ||
        'Admission to Target 360 Institute classroom and hybrid programs is governed by official batch enrollment guidelines issued at the Academic Counselling Desk. Course schedules, test calendars, and study resources remain intellectual property of Target 360 Institute. Editable via Website Settings.'
    );
  }

  // Seed Study Resources
  const resCount = (db.prepare('SELECT COUNT(*) as c FROM study_resources').get() as { c: number }).c;
  if (resCount === 0) {
    const insertRes = db.prepare(`
      INSERT INTO study_resources (id, title, category, exam_track, description, resource_type, resource_url, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    insertRes.run(
      'res-1',
      'JEE Main & Advanced Syllabus Blueprint (Editable Guide)',
      'Syllabus & Exam Pattern',
      'JEE Main & Advanced',
      'Chapter-wise weightage overview, Physics/Chemistry/Mathematics topic sequence, and recommended NCERT alignment checklist.',
      'Guide',
      '/courses/jee-main',
      now
    );
    insertRes.run(
      'res-2',
      'NEET UG NCERT Biology & Chemistry Mastery Map',
      'Syllabus & Exam Pattern',
      'NEET UG',
      'Structured revision sequence covering Botany, Zoology, Organic & Inorganic NCERT chapters for 720-mark test readiness.',
      'Guide',
      '/courses/neet-ug',
      now
    );
    insertRes.run(
      'res-3',
      'NTA Pulse Online Mock Test & CBT Practice Portal',
      'Online Test Platform',
      'JEE & NEET',
      'Launch the Target 360 NTA Pulse examination environment for full-length JEE Main, JEE Advanced, and NEET UG mock tests with analytics.',
      'TestLink',
      '/student',
      now
    );
    insertRes.run(
      'res-4',
      'Junior Foundation Olympiad & NTSE Bridge Planner',
      'Foundation Guides',
      'Foundation (VIII–X)',
      'Balanced study planner combining school board preparation with early Science & Mathematics Olympiad reasoning.',
      'Guide',
      '/courses/foundation-courses',
      now
    );
  }
}

seedInitialData();

export function logActivity(params: {
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
}): void {
  db.prepare(`
    INSERT INTO activity_logs (id, actor_email, actor_role, action, entity_type, entity_id, details, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    params.actorEmail,
    params.actorRole,
    params.action,
    params.entityType,
    params.entityId ?? '',
    params.details ?? '',
    params.ipAddress ?? '',
    new Date().toISOString()
  );
}

export function getIntegrationReadiness() {
  return {
    supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
    rfidConfigured: Boolean(process.env.RFID_API_KEY),
    ntaPulseConfigured: Boolean(process.env.NTA_PULSE_API_SECRET),
    mapsConfigured: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY),
    databaseEngine: 'Server-Side Relational SQLite (node:sqlite) + Supabase PostgreSQL Migrations Ready',
  };
}
