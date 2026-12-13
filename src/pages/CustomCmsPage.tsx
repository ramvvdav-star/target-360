import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { apiRequest } from '../lib/api.ts';
import type { CmsPage } from '../types/institute.ts';

export function CustomCmsPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === '1';

  const [page, setPage] = useState<CmsPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError(null);
    void apiRequest<CmsPage>(`/api/public/pages/${slug}${isPreview ? '?preview=1' : ''}`)
      .then(setPage)
      .catch((err) => setError(err instanceof Error ? err.message : 'Page not found'))
      .finally(() => setLoading(false));
  }, [slug, isPreview]);

  if (loading) {
    return (
      <PublicLayout pageTitle="Loading">
        <div className="max-w-5xl mx-auto px-4 py-20 space-y-4">
          <div className="h-12 w-2/3 bg-slate-200 rounded animate-pulse" />
          <div className="h-48 bg-slate-200 rounded animate-pulse" />
        </div>
      </PublicLayout>
    );
  }

  if (error || !page) {
    return (
      <PublicLayout pageTitle="Page Not Found">
        <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="font-display text-3xl font-bold text-slate-950">Page Not Available</h1>
          <p className="text-slate-600">{error || 'This page does not exist or is currently unpublished.'}</p>
          <Link to="/" className="inline-flex px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold">
            Return Home
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout pageTitle={page.seoTitle || page.title} pageDescription={page.seoDescription}>
      {isPreview && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs text-center font-semibold">
          CMS Preview Mode ({page.status}) — Unpublished drafts are visible only to signed-in administrators.
        </div>
      )}

      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{page.title}</h1>
          {page.subtitle && <p className="text-slate-300 text-base max-w-2xl">{page.subtitle}</p>}
        </div>
      </section>

      <section className="py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {page.heroImage && (
          <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200">
            <ResilientImage src={page.heroImage} alt={page.title} className="w-full h-full object-cover" />
          </div>
        )}

        {page.sections.map((sec) => (
          <div key={sec.id} className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-slate-950">{sec.heading}</h2>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">{sec.body}</p>
            {sec.imageUrl && (
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 mt-4">
                <ResilientImage src={sec.imageUrl} alt={sec.heading} className="w-full h-full object-cover" />
              </div>
            )}
            {sec.ctaLabel && sec.ctaHref && (
              <div className="pt-2">
                <Link
                  to={sec.ctaHref}
                  className="inline-flex px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold"
                >
                  {sec.ctaLabel}
                </Link>
              </div>
            )}
          </div>
        ))}
      </section>
    </PublicLayout>
  );
}
