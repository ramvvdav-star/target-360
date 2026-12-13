import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Briefcase, GraduationCap } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function FacultyDetailPage() {
  const { slug } = useParams();
  const { data } = useInstitute();
  const member = (data?.faculty || []).find((f) => f.slug === slug);

  if (!member) {
    return (
      <PublicLayout pageTitle="Faculty Not Found">
        <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-950">Faculty profile not found</h1>
          <Link to="/faculty" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700">
            <ArrowLeft className="w-4 h-4" /> Back to faculty directory
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout pageTitle={member.name} pageDescription={member.designation}>
      <section className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/faculty" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Faculty Directory
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 aspect-square bg-slate-900">
            <ResilientImage
              src={member.photoUrl}
              alt={member.name}
              fallbackTitle={member.name}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="md:col-span-7 p-8 space-y-5">
            <div>
              <p className="text-xs font-semibold text-blue-700">{member.designation}</p>
              <h1 className="font-display text-3xl font-bold text-slate-950 mt-1">{member.name}</h1>
            </div>

            <div className="space-y-2.5 text-sm text-slate-700 border-y border-slate-100 py-4">
              <p className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-blue-700 shrink-0" />
                <span>{member.qualifications}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Briefcase className="w-4 h-4 text-blue-700 shrink-0" />
                <span className="tabular-nums">{member.experienceYears} years of teaching &amp; mentoring experience</span>
              </p>
              <p className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
                <span>Subjects: {member.subjects.join(', ')}</span>
              </p>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">{member.bio}</p>

            <div className="pt-2">
              <Link
                to="/admissions"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors"
              >
                Request Academic Counselling
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
