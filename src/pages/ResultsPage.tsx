import { useState } from 'react';
import { Award } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function ResultsPage() {
  const { data } = useInstitute();
  const [yearFilter, setYearFilter] = useState('All');
  const [examFilter, setExamFilter] = useState('All');

  const achievements = data?.achievements || [];
  const years = ['All', ...Array.from(new Set(achievements.map((a) => a.academicYear)))];
  const exams = ['All', ...Array.from(new Set(achievements.map((a) => a.examName)))];

  const filtered = achievements.filter((a) => {
    if (yearFilter !== 'All' && a.academicYear !== yearFilter) return false;
    if (examFilter !== 'All' && a.examName !== examFilter) return false;
    return true;
  });

  return (
    <PublicLayout
      pageTitle="Results & Achievements"
      pageDescription="Explore Target 360 Institute scholar ranks, scores, academic year milestones, and student testimonials."
    >
      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-blue-300">Scholar Outcomes</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Results &amp; Student Achievements
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            All achievement entries are published and verified from the Super Admin Results CMS.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 mr-1">Academic Year:</span>
            {years.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setYearFilter(yr)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  yearFilter === yr ? 'bg-blue-700 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 mr-1">Exam:</span>
            {exams.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setExamFilter(ex)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  examFilter === ex ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((ach) => (
            <div key={ach.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
              {ach.photoUrl && (
                <div className="aspect-[4/3] bg-slate-900">
                  <ResilientImage src={ach.photoUrl} alt={ach.studentName} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-6 space-y-3 flex-1">
                <p className="text-xs font-mono text-slate-500">
                  {ach.examName} · {ach.academicYear}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-950">{ach.studentName}</h2>
                <p className="text-sm font-semibold text-blue-700 flex items-center gap-1.5 tabular-nums">
                  <Award className="w-4 h-4 shrink-0" /> {ach.rankOrScore}
                </p>
                {ach.courseName && <p className="text-xs text-slate-500">{ach.courseName}</p>}
                <p className="text-sm text-slate-600 leading-relaxed pt-1">{ach.testimonial}</p>
              </div>
            </div>
          ))}
        </div>

        {data?.testimonials && data.testimonials.length > 0 && (
          <div className="pt-8 border-t border-slate-200">
            <h2 className="font-display text-2xl font-bold text-slate-950 mb-6">Student Testimonials</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.testimonials.map((t) => (
                <blockquote key={t.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">“{t.quote}”</p>
                  <footer className="text-xs text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="font-semibold text-slate-900">{t.studentName} · {t.batchLabel}</span>
                    <span className="text-blue-700 font-medium">{t.outcome}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
