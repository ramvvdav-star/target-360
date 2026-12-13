import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Trash2, Eye, Save } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { ImageUploadField } from '../../components/ImageUploadField.tsx';
import type { CmsPage, CmsPageSection, HomepageSectionConfig } from '../../types/institute.ts';

export function AdminHomepagePanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [sections, setSections] = useState<HomepageSectionConfig[]>([]);
  const [editing, setEditing] = useState<HomepageSectionConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function load() {
    const rows = await apiRequest<HomepageSectionConfig[]>('/api/admin/homepage');
    setSections(rows);
    if (!editing && rows.length > 0) setEditing(rows[0]);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function moveSection(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSections(copy);
    await apiRequest('/api/admin/homepage/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds: copy.map((s) => s.id) }),
    });
    await onPublicRefresh();
    setStatusMsg('Homepage section order updated.');
  }

  async function toggleEnabled(sec: HomepageSectionConfig) {
    const updated = { ...sec, isEnabled: !sec.isEnabled };
    await apiRequest(`/api/admin/homepage/${sec.id}`, {
      method: 'PUT',
      body: JSON.stringify(updated),
    });
    await load();
    await onPublicRefresh();
    if (editing?.id === sec.id) setEditing(updated);
  }

  async function saveEditing(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await apiRequest(`/api/admin/homepage/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify(editing),
      });
      await load();
      await onPublicRefresh();
      setStatusMsg(`Saved "${editing.title}" to live homepage.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">
          Reorder homepage sections, toggle visibility, and customize hero banners, counters, pillars, and FAQs.
        </p>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          <Eye className="w-3.5 h-3.5" /> Preview Live Homepage
        </a>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              onClick={() => setEditing(sec)}
              className={`p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 ${
                editing?.id === sec.id ? 'bg-blue-50/70' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{sec.title}</p>
                <p className="text-[11px] font-mono text-slate-500">
                  {sec.sectionKey} · {sec.isEnabled ? 'Visible' : 'Hidden'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === sections.length - 1}
                  aria-label="Move down"
                  className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleEnabled(sec)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                    sec.isEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {sec.isEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          {editing ? (
            <form onSubmit={saveEditing} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-display text-lg font-bold text-slate-950">Edit {editing.title}</h3>
                <span className="font-mono text-xs text-slate-500">{editing.sectionKey}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Section Title</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              {editing.sectionKey === 'hero' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Headline</label>
                    <input
                      type="text"
                      value={String(editing.config.headline || '')}
                      onChange={(e) =>
                        setEditing({ ...editing, config: { ...editing.config, headline: e.target.value } })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Subtitle</label>
                    <textarea
                      rows={3}
                      value={String(editing.config.subtitle || '')}
                      onChange={(e) =>
                        setEditing({ ...editing, config: { ...editing.config, subtitle: e.target.value } })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Primary CTA Label</label>
                      <input
                        type="text"
                        value={String(editing.config.primaryCtaLabel || '')}
                        onChange={(e) =>
                          setEditing({ ...editing, config: { ...editing.config, primaryCtaLabel: e.target.value } })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary CTA Label</label>
                      <input
                        type="text"
                        value={String(editing.config.secondaryCtaLabel || '')}
                        onChange={(e) =>
                          setEditing({ ...editing, config: { ...editing.config, secondaryCtaLabel: e.target.value } })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <ImageUploadField
                    label="Hero Background / Feature Image"
                    value={String(editing.config.heroImage || '')}
                    onChange={(url) =>
                      setEditing({ ...editing, config: { ...editing.config, heroImage: url } })
                    }
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  {typeof editing.config.heading === 'string' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Section Heading</label>
                      <input
                        type="text"
                        value={String(editing.config.heading || '')}
                        onChange={(e) =>
                          setEditing({ ...editing, config: { ...editing.config, heading: e.target.value } })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Structured Section Configuration (JSON)
                    </label>
                    <textarea
                      rows={10}
                      value={JSON.stringify(editing.config, null, 2)}
                      onChange={(e) => {
                        try {
                          const parsed = JSON.parse(e.target.value);
                          setEditing({ ...editing, config: parsed });
                        } catch {
                          // allow editing until valid json
                        }
                      }}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Section Changes'}
              </button>
            </form>
          ) : (
            <p className="text-sm text-slate-500">Select a section from the left to edit.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminPagesPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [active, setActive] = useState<CmsPage | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const list = await apiRequest<CmsPage[]>('/api/admin/pages');
    setPages(list);
    if (!active && list.length > 0) setActive(list[0]);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startNewPage() {
    setActive({
      id: '',
      slug: '',
      title: 'New Institutional Page',
      subtitle: '',
      heroImage: '',
      sections: [
        {
          id: `sec-${Date.now()}`,
          type: 'text_block',
          heading: 'Section Heading',
          body: 'Write detailed academic content here.',
        },
      ],
      status: 'draft',
      publishAt: null,
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      canonicalUrl: '',
      ogImage: '',
      noIndex: false,
      updatedAt: '',
    });
  }

  async function savePage(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    setMessage(null);
    try {
      if (active.id) {
        await apiRequest(`/api/admin/pages/${active.id}`, {
          method: 'PUT',
          body: JSON.stringify(active),
        });
      } else {
        const res = await apiRequest<{ id: string; slug: string }>('/api/admin/pages', {
          method: 'POST',
          body: JSON.stringify(active),
        });
        setActive({ ...active, id: res.id, slug: res.slug });
      }
      await load();
      await onPublicRefresh();
      setMessage('Page saved successfully.');
    } finally {
      setSaving(false);
    }
  }

  async function deletePage(id: string) {
    await apiRequest(`/api/admin/pages/${id}`, { method: 'DELETE' });
    setActive(null);
    await load();
    await onPublicRefresh();
  }

  function addSection() {
    if (!active) return;
    const next: CmsPageSection = {
      id: `sec-${Date.now()}`,
      type: 'text_block',
      heading: 'New Content Block',
      body: '',
    };
    setActive({ ...active, sections: [...active.sections, next] });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-950">CMS Pages</h3>
          <button
            type="button"
            onClick={startNewPage}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> New Page
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {pages.map((p) => (
            <div
              key={p.id}
              onClick={() => setActive(p)}
              className={`p-3.5 cursor-pointer hover:bg-slate-50 flex items-center justify-between gap-2 ${
                active?.id === p.id ? 'bg-blue-50/70' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{p.title}</p>
                <p className="text-xs font-mono text-slate-500">
                  /{p.slug === 'about' ? 'about' : `p/${p.slug}`} · {p.status}
                </p>
              </div>
              {p.slug !== 'about' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void deletePage(p.id);
                  }}
                  aria-label="Delete page"
                  className="p-1.5 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6">
        {!active ? (
          <p className="text-sm text-slate-500">Select a page or click New Page to build a custom page.</p>
        ) : (
          <form onSubmit={savePage} className="space-y-5">
            {message && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
                {message}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-950">
                {active.id ? `Edit: ${active.title}` : 'Create CMS Page'}
              </h3>
              {active.slug && (
                <a
                  href={active.slug === 'about' ? '/about' : `/p/${active.slug}?preview=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview Page
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Page Title *</label>
                <input
                  type="text"
                  required
                  value={active.title}
                  onChange={(e) => setActive({ ...active, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">URL Slug *</label>
                <input
                  type="text"
                  required
                  value={active.slug}
                  disabled={active.slug === 'about'}
                  onChange={(e) => setActive({ ...active, slug: e.target.value })}
                  placeholder="scholarship-test"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Publication Status</label>
                <select
                  value={active.status}
                  onChange={(e) => setActive({ ...active, status: e.target.value as CmsPage['status'] })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Schedule Publish Date</label>
                <input
                  type="datetime-local"
                  value={active.publishAt ? active.publishAt.slice(0, 16) : ''}
                  onChange={(e) => setActive({ ...active, publishAt: e.target.value || null })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Lead Copy</label>
              <input
                type="text"
                value={active.subtitle}
                onChange={(e) => setActive({ ...active, subtitle: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <ImageUploadField
              label="Page Hero Image"
              value={active.heroImage}
              onChange={(url) => setActive({ ...active, heroImage: url })}
            />

            <div className="space-y-3 border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-bold text-slate-950">Page Content Sections</h4>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Section
                </button>
              </div>

              {active.sections.map((sec, idx) => (
                <div key={sec.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-600">Section {idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setActive({ ...active, sections: active.sections.filter((s) => s.id !== sec.id) })
                      }
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) =>
                      setActive({
                        ...active,
                        sections: active.sections.map((s) =>
                          s.id === sec.id ? { ...s, heading: e.target.value } : s
                        ),
                      })
                    }
                    placeholder="Section heading"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                  />
                  <textarea
                    rows={3}
                    value={sec.body}
                    onChange={(e) =>
                      setActive({
                        ...active,
                        sections: active.sections.map((s) =>
                          s.id === sec.id ? { ...s, body: e.target.value } : s
                        ),
                      })
                    }
                    placeholder="Section body content"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <ImageUploadField
                    label="Section Image (Optional)"
                    value={sec.imageUrl || ''}
                    onChange={(url) =>
                      setActive({
                        ...active,
                        sections: active.sections.map((s) =>
                          s.id === sec.id ? { ...s, imageUrl: url } : s
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-slate-200 pt-4">
              <h4 className="font-display text-sm font-bold text-slate-950">Page SEO Metadata</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={active.seoTitle}
                  onChange={(e) => setActive({ ...active, seoTitle: e.target.value })}
                  placeholder="SEO Title"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={active.seoKeywords}
                  onChange={(e) => setActive({ ...active, seoKeywords: e.target.value })}
                  placeholder="Keywords (comma separated)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={active.seoDescription}
                onChange={(e) => setActive({ ...active, seoDescription: e.target.value })}
                placeholder="Meta Description"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={active.noIndex}
                  onChange={(e) => setActive({ ...active, noIndex: e.target.checked })}
                />
                Exclude this page from search indexing (noindex / omit from sitemap)
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save CMS Page'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
