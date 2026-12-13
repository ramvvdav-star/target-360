import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ExternalLink, FileText, MonitorCheck, PlayCircle } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export function StudyResourcesPage() {
  const { data } = useInstitute();
  const [trackFilter, setTrackFilter] = useState('All');

  const resources = data?.studyResources || [];
  const tracks = ['All', ...Array.from(new Set(resources.map((r) => r.examTrack)))];
  const filtered = trackFilter === 'All' ? resources : resources.filter((r) => r.examTrack === trackFilter);

  const ntaPulseUrl = data?.settings?.ntaPulseUrl || '/student';

  return (
    <PublicLayout
      pageTitle="Study Resources"
      pageDescription="Access Target 360 Institute syllabus blueprints, NCERT study guides, notices, and the NTA Pulse online test platform."
    >
      <section className="bg-gradient-to-b from-[#071122] to-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-semibold text-blue-300">Academic Preparation Library</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Study Resources &amp; Exam Guides
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Structured syllabus checklists, exam pattern guides, official academic notices, and direct access to the Target 360 NTA Pulse CBT test platform.
            </p>
          </div>
          <div className="lg:col-span-4 rounded-2xl border border-slate-700 bg-slate-900/70 p-5 space-y-3">
            <p className="text-xs font-semibold text-amber-300">Online Test Engine</p>
            <h2 className="font-display text-lg font-bold text-white">Target 360 NTA Pulse</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Launch full-length JEE Main, JEE Advanced, and NEET UG computer-based mock examinations.
            </p>
            {isExternalUrl(ntaPulseUrl) ? (
              <a
                href={ntaPulseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors"
              >
                Open NTA Pulse Platform <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <Link
                to={ntaPulseUrl}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors"
              >
                Open Student Test Portal <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {tracks.map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setTrackFilter(tr)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  trackFilter === tr
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tr === 'All' ? 'All Exam Tracks' : tr}
              </button>
            ))}
          </div>
          <Link to="/notices" className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap">
            View Official Notices &amp; Exam Dates →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((res) => {
            const Icon =
              res.resourceType === 'TestLink'
                ? MonitorCheck
                : res.resourceType === 'Video'
                ? PlayCircle
                : res.resourceType === 'PDF'
                ? FileText
                : BookOpen;

            return (
              <div key={res.id} className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-500 font-medium">
                    {res.category} · {res.examTrack} · {res.resourceType}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-950 flex items-start gap-2.5">
                    <Icon className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                    <span>{res.title}</span>
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{res.description}</p>
                </div>

                {res.resourceUrl && (
                  <div className="pt-3 border-t border-slate-100">
                    {isExternalUrl(res.resourceUrl) ? (
                      <a
                        href={res.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
                      >
                        Access Resource <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <Link
                        to={res.resourceUrl}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
                      >
                        Open Resource <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
}
