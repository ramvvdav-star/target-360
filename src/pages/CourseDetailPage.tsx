import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Calendar,
  BookOpen,
  ClipboardCheck,
  Target,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { AdmissionForm } from '../components/AdmissionForm.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function CourseDetailPage() {
  const { slug } = useParams();
  const { data } = useInstitute();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const courses = data?.courses || [];
  const course = courses.find((c) => c.slug === slug);

  if (!course) {
    return (
      <PublicLayout pageTitle="Course Not Found">
        <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-950">Course not found</h1>
          <Link to="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Back to all courses
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const allFaculty = data?.faculty || [];
  const assignedFaculty =
    course.facultyIds && course.facultyIds.length > 0
      ? allFaculty.filter((f) => course.facultyIds.includes(f.id))
      : allFaculty.slice(0, 2);

  const relatedCourses = courses.filter((c) => c.id !== course.id).slice(0, 3);

  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description || course.tagline,
    provider: {
      '@type': 'EducationalOrganization',
      name: data?.settings.instituteName || 'Target 360 Institute',
    },
  };

  return (
    <PublicLayout
      pageTitle={course.title}
      pageDescription={course.tagline || course.description}
      structuredData={courseSchema}
    >
      {/* 1. Course Hero */}
      <section className="bg-gradient-to-b from-[#071122] to-[#0B1528] text-white py-14 lg:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <Link to="/courses" className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 hover:text-white">
              <ArrowLeft className="w-3.5 h-3.5" /> All Academic Courses
            </Link>
            <p className="text-xs text-amber-300 font-semibold">{course.category} Program</p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance">
              {course.title}
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">{course.tagline}</p>

            {/* Quick Facts Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-3 flex items-center gap-3">
                <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400">Program Duration</p>
                  <p className="text-xs sm:text-sm font-semibold text-white">{course.duration}</p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-3 flex items-center gap-3">
                <GraduationCap className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-400">Target Eligibility</p>
                  <p className="text-xs sm:text-sm font-semibold text-white">{course.eligibility}</p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="#course-enquiry"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Request Admission Counselling <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#course-batches"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-600 hover:border-white text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                View Batch Schedule
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 aspect-[4/3] rounded-2xl overflow-hidden border border-slate-700 bg-slate-900">
            <ResilientImage src={course.imageUrl} alt={course.title} className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Enquiry Column */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-12">
          {/* 2. Course Introduction */}
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-slate-950">Course Introduction</h2>
            <p className="text-slate-600 leading-relaxed text-base">{course.description}</p>
          </div>

          {/* 3. Course Objectives */}
          {course.objectives && course.objectives.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950 flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-700" />
                Course Objectives
              </h2>
              <div className="space-y-2.5">
                {course.objectives.map((obj, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed">{obj}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Subjects Covered */}
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-950 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-700" />
              Subjects Covered
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.subjects.map((sub, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900">
                  {sub}
                </div>
              ))}
            </div>
          </div>

          {/* 5. Structured Curriculum */}
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-950 flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-700" />
              Curriculum Architecture
            </h2>
            <div className="space-y-4">
              {course.curriculum.map((mod, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                  <h3 className="font-display text-base font-bold text-slate-950">
                    {String(idx + 1).padStart(2, '0')}. {mod.module}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.topics.join(' · ')}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Teaching Methodology & Academic Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5">
              <h2 className="font-display text-lg font-bold text-slate-950">Teaching Methodology</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {course.methodology ||
                  'Structured conceptual derivations paired with Daily Practice Problems, doubt clinics, and progressive test analysis.'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5">
              <h2 className="font-display text-lg font-bold text-slate-950">Academic Schedule</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {course.academicSchedule ||
                  'Scheduled classroom instruction, weekly doubt clinics, and periodic evaluation cycles.'}
              </p>
            </div>
          </div>

          {/* 7. Assessment Methodology & Features */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-slate-950 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-blue-700" />
              Assessment Methodology &amp; Program Features
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {course.assessmentMethodology ||
                'Regular cumulative part-syllabus and full-length CBT evaluations synced with Target 360 NTA Pulse analytics.'}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              {course.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 8. Available Batches */}
          <div id="course-batches" className="space-y-4 scroll-mt-24">
            <h2 className="font-display text-xl font-bold text-slate-950">Available Batches</h2>
            {course.batches && course.batches.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Batch Name</th>
                      <th className="px-4 py-3 font-semibold">Target</th>
                      <th className="px-4 py-3 font-semibold">Schedule</th>
                      <th className="px-4 py-3 font-semibold">Mode</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {course.batches.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {b.name}
                          <div className="text-xs font-mono text-slate-500 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" /> Starts {b.startDate}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700">{b.targetYear}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{b.schedule}</td>
                        <td className="px-4 py-3 text-xs text-slate-700">{b.mode}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-blue-700">{b.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Batch schedules are shared upon admission enquiry.</p>
            )}
          </div>

          {/* 9. Faculty Information */}
          {assignedFaculty.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-950">Faculty Mentors</h2>
                <Link to="/faculty" className="text-xs font-semibold text-blue-700 hover:underline">
                  Full Faculty Directory
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {assignedFaculty.map((member) => (
                  <Link
                    key={member.id}
                    to={`/faculty/${member.slug}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 flex items-center gap-4 hover:border-blue-300 transition-colors"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                      <ResilientImage
                        src={member.photoUrl}
                        alt={member.name}
                        fallbackTitle={member.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-slate-950 truncate">{member.name}</p>
                      <p className="text-xs font-medium text-blue-700 truncate">{member.designation}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {member.subjects.join(' · ')} · {member.experienceYears} yrs exp.
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 10. Course-Specific FAQs */}
          {course.faqs && course.faqs.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-950">Program FAQs</h2>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
                {course.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50"
                      >
                        <span className="font-display text-sm font-semibold text-slate-950">{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{faq.a}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Embedded Admission Enquiry Form */}
        <div id="course-enquiry" className="lg:col-span-5 scroll-mt-24">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4 shadow-sm">
            <h2 className="font-display text-xl font-bold text-slate-950">Enquire for {course.title}</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Verified fee schedules, scholarship assessment dates, and seat availability are shared directly by our Admissions Counsellor.
            </p>
            <AdmissionForm defaultCourse={course.title} compact />
          </div>
        </div>
      </section>

      {/* Related Courses */}
      {relatedCourses.length > 0 && (
        <section className="py-14 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-slate-950">Related Academic Programs</h2>
              <Link to="/courses" className="text-sm font-semibold text-blue-700 inline-flex items-center gap-1">
                All Courses <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedCourses.map((rc) => (
                <Link
                  key={rc.id}
                  to={`/courses/${rc.slug}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-blue-300 transition-colors p-5 space-y-2"
                >
                  <p className="text-xs text-slate-500 font-medium">
                    {rc.category} · {rc.duration}
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-950">{rc.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{rc.tagline}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
