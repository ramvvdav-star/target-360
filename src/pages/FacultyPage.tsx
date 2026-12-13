import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function FacultyPage() {
  const { data } = useInstitute();
  const faculty = data?.faculty || [];

  return (
    <PublicLayout
      pageTitle="Faculty"
      pageDescription="Meet Target 360 Institute subject specialists and mentors across Physics, Chemistry, Mathematics, and Biology."
    >
      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-blue-300">Academic Leadership</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Our Faculty &amp; Mentors</h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Faculty profiles and verified credentials are maintained in the institute management console.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {faculty.map((member) => (
            <Link
              key={member.id}
              to={`/faculty/${member.slug}`}
              className="group rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors overflow-hidden flex flex-col"
            >
              <div className="aspect-square bg-slate-900 overflow-hidden">
                <ResilientImage
                  src={member.photoUrl}
                  alt={member.name}
                  fallbackTitle={member.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500 font-medium">
                    {member.subjects.join(' · ')} · <span className="tabular-nums">{member.experienceYears} yrs exp.</span>
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                    {member.name}
                  </h2>
                  <p className="text-sm font-medium text-blue-700">{member.designation}</p>
                  <p className="text-xs text-slate-600">{member.qualifications}</p>
                </div>
                <span className="text-xs font-semibold text-blue-700 inline-flex items-center gap-1 pt-2">
                  View full profile <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
