import { useState } from 'react';
import { FileDown, Calendar } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function NoticesPage() {
  const { data } = useInstitute();
  const [category, setCategory] = useState('All');

  const notices = data?.notices || [];
  const categories = ['All', ...Array.from(new Set(notices.map((n) => n.category)))];
  const filtered = category === 'All' ? notices : notices.filter((n) => n.category === category);

  return (
    <PublicLayout
      pageTitle="Notices & Announcements"
      pageDescription="Official admission notifications, exam schedules, important dates, and announcements from Target 360 Institute."
    >
      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-blue-300">Official Bulletins</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Notices &amp; Announcements
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Stay updated on admission windows, diagnostic tests, batch commencements, and parent briefings.
          </p>
        </div>
      </section>

      <section className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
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

        <div className="space-y-4">
          {filtered.map((n) => (
            <article key={n.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-medium text-blue-700">
                  {n.category}
                  {n.isImportant ? ' · Priority Notice' : ''}
                </span>
                <span className="font-mono inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {n.publishDate.slice(0, 10)}
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-950">{n.title}</h2>
              {n.summary && <p className="text-sm font-medium text-slate-700">{n.summary}</p>}
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{n.content}</p>
              {n.attachmentUrl && (
                <div className="pt-2">
                  <a
                    href={n.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800"
                  >
                    <FileDown className="w-4 h-4 text-blue-700" />
                    Download Attachment
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
