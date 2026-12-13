import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, GraduationCap } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function CoursesPage() {
  const { data } = useInstitute();
  const [category, setCategory] = useState('All');

  const courses = data?.courses || [];
  const categories = ['All', ...Array.from(new Set(courses.map((c) => c.category)))];
  const filtered = category === 'All' ? courses : courses.filter((c) => c.category === category);

  return (
    <PublicLayout
      pageTitle="Courses & Batches"
      pageDescription="Explore JEE Main, JEE Advanced, NEET UG, and Junior Foundation coaching programs at Target 360 Institute."
    >
      <section className="bg-gradient-to-b from-[#071122] to-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold text-blue-300">Academic Catalog</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Competitive Exam &amp; Foundation Programs
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Compare classroom and hybrid courses designed for JEE Main, JEE Advanced, NEET UG, and Class VIII–X Foundation tracks.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-blue-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat === 'All' ? 'All Programs' : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filtered.map((course) => (
            <div
              key={course.id}
              className="group rounded-2xl border border-slate-200 bg-white hover:border-blue-300 transition-colors overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-slate-900 overflow-hidden">
                  <ResilientImage
                    src={course.imageUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <p className="text-xs text-slate-500 font-medium">
                    {course.category} · {course.subjects.join(', ')}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                    <Link to={`/courses/${course.slug}`}>{course.title}</Link>
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{course.description}</p>
                  <div className="pt-2 flex flex-wrap gap-6 text-xs text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-blue-700 shrink-0" /> {course.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-blue-700 shrink-0" /> {course.eligibility}
                    </span>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono text-slate-600 tabular-nums">
                  {course.batches?.length || 0} Scheduled Batches
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    to="/admissions"
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Admission Enquiry
                  </Link>
                  <Link
                    to={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                  >
                    Explore Course <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
