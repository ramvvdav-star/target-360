import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ChevronDown,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Bell,
  Image as ImageIcon,
  MonitorCheck,
} from 'lucide-react';
import { useInstitute } from '../context/InstituteContext.tsx';
import { BrandMark } from './BrandMark.tsx';
import { apiRequest } from '../lib/api.ts';

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export function PublicLayout({
  children,
  pageTitle,
  pageDescription,
  structuredData,
}: {
  children: React.ReactNode;
  pageTitle?: string;
  pageDescription?: string;
  structuredData?: Record<string, unknown>;
}) {
  const { data } = useInstitute();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(false);
  const [resourcesMenuOpen, setResourcesMenuOpen] = useState(false);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const coursesRef = useRef<HTMLDivElement>(null);
  const resourcesRef = useRef<HTMLDivElement>(null);

  const settings = data?.settings;
  const instituteName = settings?.instituteName || 'TARGET 360 INSTITUTE';
  const courses = data?.courses || [];

  useEffect(() => {
    setMobileMenuOpen(false);
    setCoursesMenuOpen(false);
    setResourcesMenuOpen(false);
    window.scrollTo(0, 0);
    void apiRequest('/api/public/track', {
      method: 'POST',
      body: JSON.stringify({ path: location.pathname }),
    }).catch(() => {});
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCoursesMenuOpen(false);
        setResourcesMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (coursesRef.current && !coursesRef.current.contains(e.target as Node)) {
        setCoursesMenuOpen(false);
      }
      if (resourcesRef.current && !resourcesRef.current.contains(e.target as Node)) {
        setResourcesMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  useEffect(() => {
    const resolvedTitle = pageTitle
      ? `${pageTitle} | ${instituteName}`
      : `${instituteName} – JEE, NEET & Foundation Coaching`;
    document.title = resolvedTitle;

    const resolvedDesc =
      pageDescription ||
      'Target 360 Institute offers structured preparation for JEE Main, JEE Advanced, NEET UG, and Foundation programs. Your Vision. Our Direction. Your Success.';

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', resolvedDesc);
    setMeta('meta[property="og:title"]', resolvedTitle);
    setMeta('meta[property="og:description"]', resolvedDesc);
    setMeta('meta[name="twitter:title"]', resolvedTitle);
    setMeta('meta[name="twitter:description"]', resolvedDesc);

    const canonicalUrl = `${window.location.origin}${location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [pageTitle, pageDescription, instituteName, location.pathname]);

  const customPages = (data?.publishedPages || []).filter((p) => p.slug !== 'about');
  const whatsappClean = (settings?.whatsappNumber || '919800036000').replace(/[^0-9]/g, '');
  const ntaPulseUrl = settings?.ntaPulseUrl || '/student';

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: instituteName,
    description:
      settings?.tagline ||
      'Target 360 Institute provides structured coaching for JEE Main, JEE Advanced, NEET UG, and Foundation courses.',
    url: typeof window !== 'undefined' ? window.location.origin : '',
    address: settings?.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
        }
      : undefined,
    telephone: settings?.phones?.[0] || undefined,
    sameAs: Object.values(settings?.socialLinks || {}).filter(Boolean),
  };

  const jsonLdPayload = structuredData ? [orgJsonLd, structuredData] : orgJsonLd;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdPayload).replace(/</g, '\\u003c') }}
      />

      {/* Non-sticky Top Announcement Bar (CMS Controlled) */}
      {settings?.promoBannerEnabled && settings.promoBannerText && !promoDismissed && (
        <div className="bg-[#0B1528] text-slate-100 border-b border-slate-800 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-slate-200 font-medium">{settings.promoBannerText}</span>
              {settings.promoBannerCtaLabel && (
                isExternalUrl(settings.promoBannerCtaHref || '') ? (
                  <a
                    href={settings.promoBannerCtaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-2 whitespace-nowrap"
                  >
                    {settings.promoBannerCtaLabel}
                    <ArrowRight className="w-3 h-3" />
                  </a>
                ) : (
                  <Link
                    to={settings.promoBannerCtaHref || '/admissions'}
                    className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-2 whitespace-nowrap"
                  >
                    {settings.promoBannerCtaLabel}
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )
              )}
            </div>
            <button
              type="button"
              onClick={() => setPromoDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-slate-400 hover:text-white p-1 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Primary Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_1px_0_rgba(15,23,42,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md shrink-0"
          >
            <BrandMark logoUrl={settings?.logoUrl} name={instituteName} darkText />
          </Link>

          {/* Zone 2: Clean Single-Line Navigation with Mega Dropdowns */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700" aria-label="Main navigation">
            <Link
              to="/"
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 py-1 ${
                location.pathname === '/' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/about"
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 py-1 ${
                location.pathname === '/about' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              About Us
            </Link>

            {/* Courses Mega Dropdown */}
            <div
              ref={coursesRef}
              className="relative"
              onMouseEnter={() => setCoursesMenuOpen(true)}
              onMouseLeave={() => setCoursesMenuOpen(false)}
            >
              <button
                type="button"
                aria-expanded={coursesMenuOpen}
                onClick={() => setCoursesMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 py-1 ${
                  location.pathname.startsWith('/courses') ? 'text-blue-700 font-semibold' : ''
                }`}
              >
                Courses
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${coursesMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {coursesMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full pt-2 w-[480px] z-50"
                  >
                    <div className="rounded-xl border border-slate-200 bg-white shadow-xl p-5 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <p className="font-display text-sm font-bold text-slate-950">Academic Programs</p>
                          <p className="text-xs text-slate-500">Classroom &amp; integrated competitive exam cohorts</p>
                        </div>
                        <Link
                          to="/courses"
                          className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          All Courses <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {courses.slice(0, 6).map((course) => (
                          <Link
                            key={course.id}
                            to={`/courses/${course.slug}`}
                            className="group flex items-start justify-between gap-3 rounded-lg p-2.5 hover:bg-slate-50 transition-colors"
                          >
                            <div>
                              <p className="text-xs font-semibold text-slate-900 group-hover:text-blue-700">
                                {course.title}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {course.category} · {course.duration}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0 mt-0.5" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/results"
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 py-1 ${
                location.pathname === '/results' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Results
            </Link>
            <Link
              to="/faculty"
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 py-1 ${
                location.pathname.startsWith('/faculty') ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Faculty
            </Link>

            {/* Study Resources Dropdown */}
            <div
              ref={resourcesRef}
              className="relative"
              onMouseEnter={() => setResourcesMenuOpen(true)}
              onMouseLeave={() => setResourcesMenuOpen(false)}
            >
              <button
                type="button"
                aria-expanded={resourcesMenuOpen}
                onClick={() => setResourcesMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-1 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 py-1 ${
                  ['/study-resources', '/notices', '/gallery'].includes(location.pathname)
                    ? 'text-blue-700 font-semibold'
                    : ''
                }`}
              >
                Study Resources
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${resourcesMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {resourcesMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full pt-2 w-72 z-50"
                  >
                    <div className="rounded-xl border border-slate-200 bg-white shadow-xl p-3 space-y-1">
                      <Link
                        to="/study-resources"
                        className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-slate-50 transition-colors"
                      >
                        <BookOpen className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900">Study Materials &amp; Guides</p>
                          <p className="text-[11px] text-slate-500">Syllabus maps and prep resources</p>
                        </div>
                      </Link>
                      <Link
                        to="/notices"
                        className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-slate-50 transition-colors"
                      >
                        <Bell className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900">Notices &amp; Exam Dates</p>
                          <p className="text-[11px] text-slate-500">Circulars, tests &amp; announcements</p>
                        </div>
                      </Link>
                      <Link
                        to="/gallery"
                        className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-slate-50 transition-colors"
                      >
                        <ImageIcon className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900">Campus &amp; Event Gallery</p>
                          <p className="text-[11px] text-slate-500">Classrooms, library &amp; workshops</p>
                        </div>
                      </Link>
                      {isExternalUrl(ntaPulseUrl) ? (
                        <a
                          href={ntaPulseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-blue-50 transition-colors border-t border-slate-100 mt-1"
                        >
                          <MonitorCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold text-blue-700 inline-flex items-center gap-1">
                              NTA Pulse Test Platform <ExternalLink className="w-3 h-3" />
                            </p>
                            <p className="text-[11px] text-slate-500">JEE &amp; NEET CBT mock tests</p>
                          </div>
                        </a>
                      ) : (
                        <Link
                          to={ntaPulseUrl}
                          className="flex items-start gap-2.5 rounded-lg p-2.5 hover:bg-blue-50 transition-colors border-t border-slate-100 mt-1"
                        >
                          <MonitorCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold text-blue-700">NTA Pulse Test Portal</p>
                            <p className="text-[11px] text-slate-500">Mock tests &amp; scorecards</p>
                          </div>
                        </Link>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/contact"
              className={`hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 py-1 ${
                location.pathname === '/contact' ? 'text-blue-700 font-semibold' : ''
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: Student Login + Primary Admission CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/student"
              className="hidden sm:inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Student Login
            </Link>
            <Link
              to="/admissions"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Admission Enquiry
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-slate-200 bg-white overflow-hidden"
            >
              <div className="px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
                <Link to="/" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Home
                </Link>
                <Link to="/about" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  About Us
                </Link>
                <Link to="/courses" className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-blue-700 hover:bg-blue-50">
                  All Academic Courses
                </Link>
                <div className="pl-4 space-y-1 border-l border-slate-200 ml-3 my-1">
                  {courses.slice(0, 5).map((course) => (
                    <Link
                      key={course.id}
                      to={`/courses/${course.slug}`}
                      className="block px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-blue-700 hover:bg-slate-50"
                    >
                      {course.title}
                    </Link>
                  ))}
                </div>
                <Link to="/results" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Results &amp; Toppers
                </Link>
                <Link to="/faculty" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Faculty
                </Link>
                <Link to="/study-resources" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Study Resources
                </Link>
                <Link to="/notices" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Notices &amp; Schedules
                </Link>
                <Link to="/gallery" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Campus Gallery
                </Link>
                <Link to="/contact" className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100">
                  Contact Us
                </Link>
                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/student"
                    className="text-center px-4 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold"
                  >
                    Student Login
                  </Link>
                  <Link
                    to="/admissions"
                    className="text-center px-4 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">{children}</main>

      {/* Authoritative Multi-Column Institutional Footer */}
      <footer className="bg-[#0B1528] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <BrandMark logoUrl={settings?.logoUrl} name={instituteName} darkText={false} />
            <p className="text-sm text-slate-300 font-medium">
              {settings?.tagline || 'Your Vision. Our Direction. Your Success.'}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Structured classroom and hybrid coaching for JEE Main, JEE Advanced, NEET UG, and Junior Foundation cohorts backed by disciplined diagnostics and mentoring.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent('Hello Target 360 Institute, I would like admission information.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Admissions
              </a>
              {Object.entries(settings?.socialLinks || {})
                .filter(([, url]) => Boolean(url))
                .map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs text-slate-300 hover:text-white capitalize transition-colors"
                  >
                    {platform}
                  </a>
                ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Courses &amp; Batches</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {courses.slice(0, 5).map((course) => (
                <li key={course.id}>
                  <Link to={`/courses/${course.slug}`} className="hover:text-white transition-colors">
                    {course.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/courses" className="text-blue-400 hover:text-blue-300 transition-colors font-medium">
                  Explore All Programs
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/results" className="hover:text-white transition-colors">Results</Link></li>
              <li><Link to="/faculty" className="hover:text-white transition-colors">Faculty</Link></li>
              <li><Link to="/study-resources" className="hover:text-white transition-colors">Study Resources</Link></li>
              <li><Link to="/notices" className="hover:text-white transition-colors">Notices</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">Gallery</Link></li>
              <li><Link to="/student" className="hover:text-white transition-colors">Student Portal</Link></li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Console</Link></li>
              {customPages.map((p) => (
                <li key={p.id}>
                  <Link to={`/p/${p.slug}`} className="hover:text-white transition-colors">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3 text-sm text-slate-400">
            <h3 className="text-sm font-semibold text-white mb-4">Campus Contact</h3>
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>{settings?.address || 'Campus address editable in Admin Settings'}</span>
            </p>
            {settings?.phones?.[0] && (
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="tabular-nums">{settings.phones[0]}</span>
              </p>
            )}
            {settings?.emails?.[0] && (
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <a href={`mailto:${settings.emails[0]}`} className="hover:text-white transition-colors">
                  {settings.emails[0]}
                </a>
              </p>
            )}
            <p className="text-xs text-slate-500 pt-1">{settings?.officeTimings}</p>
          </div>
        </div>

        <div className="border-t border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>{settings?.footerText || '© 2026 Target 360 Institute. All rights reserved.'}</p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <a href="/sitemap.xml" className="hover:text-white transition-colors">
                Sitemap
              </a>
              <a href="/robots.txt" className="hover:text-white transition-colors">
                Robots.txt
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
