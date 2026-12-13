import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { apiRequest } from '../lib/api.ts';
import { useInstitute } from '../context/InstituteContext.tsx';
import type { CmsPage } from '../types/institute.ts';

export function AboutPage() {
  const { data } = useInstitute();
  const [cmsPage, setCmsPage] = useState<CmsPage | null>(null);

  useEffect(() => {
    void apiRequest<CmsPage>('/api/public/pages/about')
      .then(setCmsPage)
      .catch(() => {});
  }, []);

  const albums = data?.gallery || [];

  return (
    <PublicLayout
      pageTitle={cmsPage?.seoTitle || 'About Us'}
      pageDescription={cmsPage?.seoDescription || 'About Target 360 Institute vision, teaching philosophy, and campus infrastructure.'}
    >
      <section className="bg-[#0B1528] text-white py-14 lg:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-blue-300">About Target 360 Institute</p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-balance">
              {cmsPage?.title || 'About Target 360 Institute'}
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {cmsPage?.subtitle ||
                'Built on rigorous academic mentorship, transparent student diagnostics, and disciplined classroom execution.'}
            </p>
          </div>
          <div className="lg:col-span-5 h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-700">
            <ResilientImage
              src={cmsPage?.heroImage || '/src/assets/images/hero_campus_1797150133343.jpg'}
              alt="Target 360 Campus"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {(cmsPage?.sections || []).map((sec) => (
            <div
              key={sec.id}
              className={`grid grid-cols-1 ${
                sec.imageUrl ? 'lg:grid-cols-12 gap-10 items-center' : ''
              } border-b border-slate-100 pb-10 last:border-b-0 last:pb-0`}
            >
              <div className={sec.imageUrl ? 'lg:col-span-7 space-y-4' : 'max-w-4xl space-y-4'}>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">{sec.heading}</h2>
                <p className="text-base text-slate-600 leading-relaxed whitespace-pre-line">{sec.body}</p>
              </div>
              {sec.imageUrl && (
                <div className="lg:col-span-5">
                  <div className="aspect-square max-w-sm rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                    <ResilientImage src={sec.imageUrl} alt={sec.heading} className="w-full h-full object-cover" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <CheckCircle2 className="w-6 h-6 text-blue-700" />
            <h3 className="font-display text-lg font-bold text-slate-950">Teaching Philosophy</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every chapter progresses from fundamental physical &amp; mathematical derivations to timed NTA CBT execution.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <CheckCircle2 className="w-6 h-6 text-blue-700" />
            <h3 className="font-display text-lg font-bold text-slate-950">Infrastructure</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tiered smart lecture halls, silent reference study pods, and RFID-ready campus access gates.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <CheckCircle2 className="w-6 h-6 text-blue-700" />
            <h3 className="font-display text-lg font-bold text-slate-950">Achievements &amp; Accountability</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Continuous parent progress updates paired with verifiable student outcomes published in our archive.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-display text-2xl font-bold text-slate-950">Campus Gallery Highlights</h2>
            <Link to="/gallery" className="text-sm font-semibold text-blue-700 inline-flex items-center gap-1">
              Full gallery <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {albums.flatMap((a) => a.media).slice(0, 3).map((m) => (
              <div key={m.id} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <div className="aspect-[4/3]">
                  <ResilientImage src={m.url} alt={m.caption} className="w-full h-full object-cover" />
                </div>
                <p className="p-4 text-sm font-medium text-slate-800">{m.caption}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
