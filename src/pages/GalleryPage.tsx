import { useState } from 'react';
import { X, Play } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { ResilientImage } from '../components/BrandMark.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';
import type { GalleryMediaItem } from '../types/institute.ts';

function toEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.hostname.includes('youtube.com') && parsed.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}`;
    }
    if (parsed.hostname === 'youtu.be' && parsed.pathname.length > 1) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function GalleryPage() {
  const { data } = useInstitute();
  const [category, setCategory] = useState('All');
  const [lightbox, setLightbox] = useState<GalleryMediaItem | null>(null);

  const albums = data?.gallery || [];
  const categories = ['All', ...Array.from(new Set(albums.map((a) => a.category)))];
  const filtered = category === 'All' ? albums : albums.filter((a) => a.category === category);

  return (
    <PublicLayout
      pageTitle="Gallery"
      pageDescription="Campus classrooms, academic study halls, events, and video gallery at Target 360 Institute."
    >
      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-blue-300">Campus Media Archive</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Photo &amp; Video Gallery
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Explore our classrooms, reference libraries, events, and academic seminars.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-blue-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-12">
          {filtered.map((album) => (
            <div key={album.id} className="space-y-5">
              <div className="border-b border-slate-200 pb-3">
                <p className="text-xs font-medium text-blue-700">{album.category}</p>
                <h2 className="font-display text-2xl font-bold text-slate-950">{album.title}</h2>
                {album.description && <p className="text-sm text-slate-600 mt-1">{album.description}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {album.media.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLightbox(m)}
                    className="group text-left rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-blue-300 transition-colors"
                  >
                    <div className="aspect-[4/3] bg-slate-900 relative overflow-hidden">
                      {m.mediaType === 'video' ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white p-4">
                          <Play className="w-10 h-10 text-blue-400 mb-2" />
                          <span className="text-xs font-semibold">Play Video</span>
                        </div>
                      ) : (
                        <ResilientImage
                          src={m.url}
                          alt={m.caption || album.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      )}
                    </div>
                    <p className="p-4 text-sm font-medium text-slate-800">{m.caption || album.title}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <p className="text-sm font-semibold text-slate-900">{lightbox.caption || 'Gallery Media'}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[75vh]">
              {lightbox.mediaType === 'video' ? (
                toEmbedUrl(lightbox.url) ? (
                  <iframe
                    src={toEmbedUrl(lightbox.url) || ''}
                    title={lightbox.caption || 'Video'}
                    className="w-full aspect-video"
                    allowFullScreen
                  />
                ) : (
                  <video src={lightbox.url} controls className="w-full max-h-[75vh]" />
                )
              ) : (
                <img
                  src={lightbox.url}
                  alt={lightbox.caption}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
