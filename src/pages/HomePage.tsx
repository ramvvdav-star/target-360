import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  Calendar,
  Award,
  BookOpen,
  MapPin,
  Phone,
  CheckCircle2,
  MonitorCheck,
  ExternalLink,
  Clock,
  GraduationCap,
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { AdmissionForm } from '../components/AdmissionForm.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    let frame = 0;
    const totalFrames = 24;
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      setDisplay(Math.round(value * progress));
      if (frame >= totalFrames) window.clearInterval(timer);
    }, 24);
    return () => window.clearInterval(timer);
  }, [value]);
  return (
    <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-white">
      {display}
      {suffix}
    </span>
  );
}

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export function HomePage() {
  const { data, loading, error } = useInstitute();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [courseCategory, setCourseCategory] = useState('All');
  const [resultExamFilter, setResultExamFilter] = useState('All');

  if (loading && !data) {
    return (
      <PublicLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-8">
          <div className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-48 rounded-xl bg-slate-200 animate-pulse" />
            <div className="h-48 rounded-xl bg-slate-200 animate-pulse" />
            <div className="h-48 rounded-xl bg-slate-200 animate-pulse" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (error || !data) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-24 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-950">Unable to load portal</h1>
          <p className="text-slate-600 mt-2">{error || 'Please refresh the page.'}</p>
        </div>
      </PublicLayout>
    );
  }

  const sections = data.homepageSections;
  const settings = data.settings;
  const heroNotices = data.notices.filter((n) => n.showOnHomepage).slice(0, 3);

  const courseCategories = ['All', ...Array.from(new Set(data.courses.map((c) => c.category)))];
  const filteredCourses =
    courseCategory === 'All' ? data.courses : data.courses.filter((c) => c.category === courseCategory);

  const resultExams = ['All', ...Array.from(new Set(data.achievements.map((a) => a.examName)))];
  const filteredResults =
    resultExamFilter === 'All'
      ? data.achievements
      : data.achievements.filter((a) => a.examName === resultExamFilter);

  const faqSection = sections.find((s) => s.sectionKey === 'faq');
  const faqItems = ((faqSection?.config?.items as { q: string; a: string }[]) || []).slice(0, 6);
  const faqSchema =
    faqItems.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqItems.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        }
      : undefined;

  return (
    <PublicLayout
      pageTitle="JEE, NEET & Foundation Coaching"
      pageDescription="Target 360 Institute helps JEE Main, JEE Advanced, NEET UG, and Foundation students prepare smarter with structured mentorship and NTA Pulse test diagnostics."
      structuredData={faqSchema}
    >
      {sections.map((section) => {
        const cfg = section.config || {};

        if (section.sectionKey === 'hero') {
          return (
            <section key={section.id} className="bg-gradient-to-b from-[#071122] via-[#0B1528] to-[#10203E] text-white border-b border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="lg:col-span-6 flex flex-col justify-center space-y-6"
                >
                  <p className="text-xs sm:text-sm font-semibold text-blue-300 tracking-wide">
                    {settings.instituteName} · {settings.tagline}
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-balance text-white">
                    {String(cfg.headline || "Your Journey to India's Top Competitive Exams Starts Here.")}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                    {String(
                      cfg.subtitle ||
                        'Prepare smarter, learn better and move closer to your academic goals with Target 360 Institute.'
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <Link
                      to={String(cfg.primaryCtaHref || '/admissions')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      {String(cfg.primaryCtaLabel || 'Apply for Admission')}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={String(cfg.secondaryCtaHref || '/courses')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-500/80 hover:border-white text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      {String(cfg.secondaryCtaLabel || 'Explore Courses')}
                    </Link>
                  </div>

                  {/* Quick Exam Pathway Selector */}
                  <div className="pt-4 border-t border-slate-700/70 space-y-2.5">
                    <p className="text-xs font-medium text-slate-400">Select your target academic track</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {data.courses.slice(0, 4).map((c) => (
                        <Link
                          key={c.id}
                          to={`/courses/${c.slug}`}
                          className="group rounded-lg border border-slate-700/80 bg-slate-900/60 hover:bg-blue-600/20 hover:border-blue-400 px-3 py-2.5 transition-colors"
                        >
                          <p className="text-xs font-semibold text-white group-hover:text-blue-200 truncate">
                            {c.category === 'Engineering' && c.slug.includes('advanced')
                              ? 'JEE Advanced'
                              : c.slug.includes('jee-main')
                              ? 'JEE Main'
                              : c.slug.includes('neet')
                              ? 'NEET UG'
                              : c.category}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{c.duration}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="lg:col-span-6"
                >
                  <div className="h-full min-h-[320px] lg:min-h-[450px] rounded-2xl overflow-hidden border border-slate-700/70 bg-slate-900 relative">
                    <ResilientImage
                      src={String(cfg.heroImage || '/src/assets/images/hero_campus_1797150133343.jpg')}
                      alt="Target 360 Institute Campus Atrium"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-6">
                      <p className="text-xs font-medium text-blue-300">Classroom &amp; Hybrid Programs</p>
                      <p className="font-display text-base sm:text-lg font-bold text-white mt-0.5">
                        Dedicated JEE, NEET &amp; Foundation Mentorship Campus
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'counters') {
          const items = (cfg.items as { label: string; value: number; suffix?: string }[]) || [];
          return (
            <section key={section.id} className="bg-[#10203E] border-b border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 grid grid-cols-2 lg:grid-cols-4 gap-8">
                {items.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <AnimatedCounter value={Number(item.value) || 0} suffix={item.suffix || ''} />
                    <p className="text-xs sm:text-sm text-slate-300 font-medium">{item.label}</p>
                  </div>
                ))}
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'courses') {
          return (
            <section key={section.id} className="py-16 lg:py-20 bg-white border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                  <div>
                    <p className="text-xs font-semibold text-blue-700 mb-1.5">Structured Coaching Tracks</p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
                      {String(cfg.heading || 'Pick the Right Course for Your Exam Goal')}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
                      {String(
                        cfg.subheading ||
                          'Classroom and hybrid programs built around NCERT mastery, cumulative testing, and daily mentor access.'
                      )}
                    </p>
                  </div>
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
                  >
                    View all courses <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Course Category Tabs */}
                <div className="flex flex-wrap items-center gap-2 mb-8">
                  {courseCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCourseCategory(cat)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        courseCategory === cat
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {cat === 'All' ? 'All Programs' : cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredCourses.slice(0, 6).map((course) => (
                    <div
                      key={course.id}
                      className="group rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-300 transition-colors overflow-hidden flex flex-col justify-between"
                    >
                      <div className="flex flex-col sm:flex-row flex-1">
                        <div className="sm:w-48 h-48 sm:h-auto shrink-0 bg-slate-900 overflow-hidden">
                          <ResilientImage
                            src={course.imageUrl}
                            alt={course.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                          />
                        </div>
                        <div className="p-6 flex flex-col justify-between flex-1 space-y-4">
                          <div className="space-y-2">
                            <p className="text-xs text-slate-500 font-medium">
                              {course.category} · {course.subjects.slice(0, 3).join(', ')}
                            </p>
                            <h3 className="font-display text-lg font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                              <Link to={`/courses/${course.slug}`}>{course.title}</Link>
                            </h3>
                            <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">{course.tagline}</p>
                            <div className="pt-1 space-y-1 text-xs text-slate-700">
                              <p className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                                <span>{course.duration}</span>
                              </p>
                              <p className="flex items-center gap-1.5">
                                <GraduationCap className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                                <span>{course.eligibility}</span>
                              </p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                            <Link
                              to={`/courses/${course.slug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                            >
                              Explore Course <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                            <Link
                              to="/admissions"
                              className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              Enquire Now
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'why_choose') {
          const pillars = (cfg.pillars as { index: string; title: string; detail: string }[]) || [];
          return (
            <section key={section.id} className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mb-10 space-y-2">
                  <p className="text-xs font-semibold text-blue-700">The Target 360 Methodology</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
                    {String(cfg.heading || 'Why Serious Aspirants Choose Target 360')}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {pillars.map((p, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.25, delay: idx * 0.05 }}
                      className="rounded-xl border border-slate-200 bg-white p-6 space-y-3"
                    >
                      <span className="font-mono text-xs font-semibold text-blue-700">{p.index}</span>
                      <h3 className="font-display text-base font-bold text-slate-950">{p.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{p.detail}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'nta_pulse') {
          const features =
            (cfg.features as { title: string; detail: string }[]) || [
              { title: 'JEE Main Mock Tests', detail: 'Full-length NTA interface simulations with speed diagnostics.' },
              { title: 'NEET UG Mock Tests', detail: 'Timed 720-mark test cycles with NCERT analytics.' },
              { title: 'JEE Advanced Practice', detail: 'Dual-paper analytical problem sets.' },
              { title: 'CBT Examination Interface', detail: 'Authentic question palette and mark-for-review workflow.' },
              { title: 'Detailed Performance Analytics', detail: 'Topic accuracy and time-per-question breakdowns.' },
            ];
          const platformHref = settings.ntaPulseUrl || '/student';
          return (
            <section
              key={section.id}
              className="py-16 lg:py-20 bg-gradient-to-br from-[#0B1528] via-[#0F1E3A] to-[#132952] text-white border-b border-slate-800"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <p className="text-xs font-semibold text-amber-300 tracking-wide">
                    Target 360 NTA Pulse Online Test Platform
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-balance">
                    {String(cfg.heading || 'Practice Like the Real Exam. Prepare for the Real Challenge.')}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                    {String(
                      cfg.subheading ||
                        'Every classroom and test-series student trains on a realistic Computer-Based Test engine designed to calibrate accuracy, speed, and rank readiness.'
                    )}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {features.map((feat, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-700/80 bg-slate-900/50 p-4 space-y-1.5">
                        <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                          <span>{feat.title}</span>
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">{feat.detail}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    {isExternalUrl(platformHref) ? (
                      <a
                        href={platformHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap"
                      >
                        <MonitorCheck className="w-4 h-4" />
                        {String(cfg.ctaLabel || 'Explore Online Test Platform')}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <Link
                        to={platformHref}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap"
                      >
                        <MonitorCheck className="w-4 h-4" />
                        {String(cfg.ctaLabel || 'Explore Online Test Platform')}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                    <Link
                      to="/study-resources"
                      className="text-sm font-semibold text-blue-300 hover:text-white transition-colors whitespace-nowrap"
                    >
                      View Test Schedules &amp; Guides
                    </Link>
                  </div>
                </div>

                {/* Custom CBT Workspace Preview Card (Declarative Architecture Graphic) */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-slate-700 bg-[#0A1324] p-6 space-y-5 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <p className="font-display text-sm font-bold text-white">NTA Pulse CBT Simulator</p>
                        <p className="text-xs text-slate-400">JEE Main · NEET UG · JEE Advanced</p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                        180:00 Timer
                      </span>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-medium text-slate-400">Question Navigation Palette Preview</p>
                      <div className="grid grid-cols-6 gap-2 font-mono text-xs tabular-nums">
                        {Array.from({ length: 18 }).map((_, i) => {
                          const num = i + 1;
                          const stateClass =
                            num <= 8
                              ? 'bg-emerald-600/90 text-white border-emerald-500'
                              : num === 9 || num === 10
                              ? 'bg-amber-500/90 text-slate-950 border-amber-400'
                              : num === 11
                              ? 'bg-blue-600 text-white border-blue-400'
                              : 'bg-slate-800 text-slate-300 border-slate-700';
                          return (
                            <div
                              key={num}
                              className={`h-8 rounded-md border flex items-center justify-center font-semibold ${stateClass}`}
                            >
                              {String(num).padStart(2, '0')}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800 text-xs">
                      <div className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                        <p className="text-slate-400">Subject Split</p>
                        <p className="font-display font-bold text-white mt-0.5">Phy · Chem · Math/Bio</p>
                      </div>
                      <div className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                        <p className="text-slate-400">Telemetry</p>
                        <p className="font-display font-bold text-white mt-0.5">Time / Question</p>
                      </div>
                      <div className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                        <p className="text-slate-400">Sync Target</p>
                        <p className="font-display font-bold text-white mt-0.5">Student Portal</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'faculty') {
          return (
            <section key={section.id} className="py-16 lg:py-20 bg-white border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="text-xs font-semibold text-blue-700 mb-1">Academic Mentorship</p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                      {String(cfg.heading || 'Mentors Who Teach From First Principles')}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1.5">
                      Experienced subject specialists guiding Engineering, Medical, and Foundation cohorts.
                    </p>
                  </div>
                  <Link
                    to="/faculty"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                  >
                    Meet all faculty <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {data.faculty.slice(0, 3).map((member) => (
                    <Link
                      key={member.id}
                      to={`/faculty/${member.slug}`}
                      className="group rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition-colors overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[4/3] bg-slate-900 overflow-hidden">
                        <ResilientImage
                          src={member.photoUrl}
                          alt={member.name}
                          fallbackTitle={member.name}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      </div>
                      <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <p className="text-xs text-slate-500 font-medium">
                            {member.subjects.join(' · ')} · <span className="tabular-nums">{member.experienceYears} yrs exp.</span>
                          </p>
                          <h3 className="font-display text-lg font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                            {member.name}
                          </h3>
                          <p className="text-sm text-blue-700 font-medium">{member.designation}</p>
                          <p className="text-xs text-slate-600">{member.qualifications}</p>
                          <p className="text-xs text-slate-600 line-clamp-2 pt-1">{member.bio}</p>
                        </div>
                        <span className="text-xs font-semibold text-blue-700 inline-flex items-center gap-1 pt-2">
                          View Profile <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'results') {
          return (
            <section key={section.id} className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div>
                    <p className="text-xs font-semibold text-blue-700 mb-1">Results &amp; Milestones</p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                      {String(cfg.heading || 'Scholar Outcomes & Academic Milestones')}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1.5">
                      Achievement records published and managed directly from the institute CMS.
                    </p>
                  </div>
                  <Link
                    to="/results"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                  >
                    Explore results archive <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {resultExams.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setResultExamFilter(ex)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        resultExamFilter === ex
                          ? 'bg-slate-950 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ex === 'All' ? 'All Exams' : ex}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {filteredResults.slice(0, 3).map((ach) => (
                    <div key={ach.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col">
                      {ach.photoUrl && (
                        <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
                          <ResilientImage src={ach.photoUrl} alt={ach.studentName} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="p-6 space-y-2.5 flex-1">
                        <p className="text-xs font-mono text-slate-500">
                          {ach.examName} · {ach.academicYear}
                        </p>
                        <h3 className="font-display text-xl font-bold text-slate-950">{ach.studentName}</h3>
                        <p className="text-sm font-semibold text-blue-700 tabular-nums flex items-center gap-2">
                          <Award className="w-4 h-4 shrink-0" />
                          {ach.rankOrScore}
                        </p>
                        <p className="text-sm text-slate-600 leading-relaxed">{ach.testimonial}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'facilities') {
          const facilities = (cfg.facilities as { title: string; detail: string; image: string }[]) || [];
          const events = (cfg.upcomingEvents as { date: string; title: string; location: string }[]) || [];
          return (
            <section key={section.id} className="py-16 lg:py-20 bg-white border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <p className="text-xs font-semibold text-blue-700 mb-1">Learning Experience</p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                      {String(cfg.heading || 'Campus Infrastructure & Study Ecosystem')}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {facilities.map((fac, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                        <div className="aspect-[4/3] bg-slate-900">
                          <ResilientImage src={fac.image} alt={fac.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-5">
                          <h3 className="font-display text-base font-bold text-slate-950">{fac.title}</h3>
                          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{fac.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-slate-950">Academic Events &amp; Seminars</h3>
                    <Link to="/gallery" className="text-xs font-semibold text-blue-700 hover:text-blue-800">
                      View Campus Gallery
                    </Link>
                  </div>
                  <div className="space-y-4">
                    {events.map((ev, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-1.5">
                        <p className="text-xs font-mono text-blue-700 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" /> {ev.date}
                        </p>
                        <h4 className="font-display text-base font-semibold text-slate-950">{ev.title}</h4>
                        <p className="text-xs text-slate-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" /> {ev.location}
                        </p>
                      </div>
                    ))}
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 space-y-2">
                      <p className="font-display text-sm font-bold text-slate-950">Academic Support Ecosystem</p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        Daily faculty doubt desks, supervised silent reading pods, RFID gate attendance tracking, and monthly parent-mentor progress reviews.
                      </p>
                      <Link to="/about" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                        Explore Campus Philosophy <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'testimonials') {
          return (
            <section key={section.id} className="py-16 bg-slate-50 border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                  <p className="text-xs font-semibold text-blue-700 mb-1">Student &amp; Parent Perspectives</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                    {String(cfg.heading || 'Voices From Our Classrooms')}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {data.testimonials.slice(0, 4).map((t) => (
                    <blockquote key={t.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">“{t.quote}”</p>
                      <footer className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-slate-950">{t.studentName}</p>
                          <p className="text-slate-500">{t.batchLabel}</p>
                        </div>
                        <span className="font-medium text-blue-700">{t.outcome}</span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'notices') {
          return (
            <section key={section.id} className="py-16 bg-white border-b border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between mb-8">
                  <div>
                    <p className="text-xs font-semibold text-blue-700 mb-1">Announcements</p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                      {String(cfg.heading || 'Official Notices & Schedules')}
                    </h2>
                  </div>
                  <Link to="/notices" className="text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap">
                    All notices
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {heroNotices.map((n) => (
                    <Link
                      key={n.id}
                      to="/notices"
                      className="rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white p-6 hover:border-blue-300 transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <p className="text-xs text-slate-500 font-medium mb-2">
                          {n.category} · <span className="font-mono">{n.publishDate.slice(0, 10)}</span>
                          {n.isImportant ? ' · Priority' : ''}
                        </p>
                        <h3 className="font-display text-base font-bold text-slate-950">{n.title}</h3>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-2">{n.summary}</p>
                      </div>
                      <span className="mt-4 text-xs font-semibold text-blue-700 inline-flex items-center gap-1">
                        Read notice <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.sectionKey === 'faq') {
          const items = (cfg.items as { q: string; a: string }[]) || [];
          return (
            <section key={section.id} className="py-16 bg-slate-50 border-b border-slate-200">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-8 space-y-1">
                  <p className="text-xs font-semibold text-blue-700">Admissions Guidance</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                    {String(cfg.heading || 'Frequently Asked Questions')}
                  </h2>
                </div>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                  {items.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={idx}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                        >
                          <span className="font-display text-sm sm:text-base font-semibold text-slate-950">
                            {item.q}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{item.a}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        }

        return null;
      })}

      {/* Admission & Counselling Section */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold text-blue-700">Admissions Desk</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
              Begin Your Preparation With Structured Guidance
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Submit an admission enquiry to schedule an academic counselling session, explore upcoming batch schedules, or learn about diagnostic scholarship evaluations.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <p className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Classroom &amp; Hybrid JEE / NEET / Foundation Batches</span>
              </p>
              {settings.phones?.[0] && (
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-blue-700 shrink-0" />
                  <span className="tabular-nums">{settings.phones[0]}</span>
                </p>
              )}
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </p>
            </div>
            <div className="pt-2">
              <Link to="/contact" className="text-xs font-semibold text-blue-700 hover:underline inline-flex items-center gap-1">
                View Interactive Campus Map &amp; Directions <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
            <AdmissionForm />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
