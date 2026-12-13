import React, { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { ImageUploadField } from '../../components/ImageUploadField.tsx';
import type { GalleryAlbum, NoticeItem, StudyResourceItem } from '../../types/institute.ts';

export function AdminNoticesPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [form, setForm] = useState<NoticeItem>({
    id: '',
    title: '',
    category: 'Admissions',
    summary: '',
    content: '',
    attachmentUrl: '',
    isImportant: false,
    showOnHomepage: true,
    publishDate: new Date().toISOString().slice(0, 16),
    status: 'published',
  });

  async function load() {
    setNotices(await apiRequest<NoticeItem[]>('/api/admin/notices'));
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.id) {
      await apiRequest(`/api/admin/notices/${form.id}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await apiRequest('/api/admin/notices', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm({
      id: '',
      title: '',
      category: 'Admissions',
      summary: '',
      content: '',
      attachmentUrl: '',
      isImportant: false,
      showOnHomepage: true,
      publishDate: new Date().toISOString().slice(0, 16),
      status: 'published',
    });
    await load();
    await onPublicRefresh();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {notices.map((n) => (
          <div key={n.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">{n.title}</p>
              <p className="text-xs text-slate-500">
                {n.category} · {n.status} · {n.publishDate.slice(0, 10)}
                {n.isImportant ? ' · Important' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setForm({ ...n, publishDate: n.publishDate.slice(0, 16) })}
                className="px-3 py-1 rounded border border-slate-200 text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiRequest(`/api/admin/notices/${n.id}`, { method: 'DELETE' });
                  await load();
                  await onPublicRefresh();
                }}
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={submit} className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h3 className="font-display text-base font-bold text-slate-950">
          {form.id ? 'Edit Notice' : 'Publish Notice or Announcement'}
        </h3>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Notice Headline"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <div className="grid grid-cols-3 gap-2">
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option>Admissions</option>
            <option>Examination</option>
            <option>Events</option>
            <option>General</option>
          </select>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as NoticeItem['status'] })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
            <option value="draft">Draft</option>
          </select>
          <input
            type="datetime-local"
            value={form.publishDate}
            onChange={(e) => setForm({ ...form, publishDate: e.target.value })}
            className="rounded-lg border border-slate-300 px-2 py-2 text-xs"
          />
        </div>
        <input
          type="text"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          placeholder="Short Summary"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <textarea
          rows={4}
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          placeholder="Full announcement text"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <ImageUploadField
          label="Attachment (PDF or Image)"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          value={form.attachmentUrl}
          onChange={(url) => setForm({ ...form, attachmentUrl: url })}
        />
        <div className="flex flex-wrap gap-4 text-xs text-slate-700">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isImportant}
              onChange={(e) => setForm({ ...form, isImportant: e.target.checked })}
            />
            Mark Important
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.showOnHomepage}
              onChange={(e) => setForm({ ...form, showOnHomepage: e.target.checked })}
            />
            Feature on Homepage
          </label>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold">
          {form.id ? 'Update Notice' : 'Publish Notice'}
        </button>
      </form>
    </div>
  );
}

export function AdminGalleryPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumCategory, setAlbumCategory] = useState('Campus');
  const [albumDesc, setAlbumDesc] = useState('');
  const [selectedAlbumId, setSelectedAlbumId] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');

  async function load() {
    const list = await apiRequest<GalleryAlbum[]>('/api/admin/gallery');
    setAlbums(list);
    if (!selectedAlbumId && list.length > 0) setSelectedAlbumId(list[0].id);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createAlbum(e: React.FormEvent) {
    e.preventDefault();
    if (!albumTitle.trim()) return;
    await apiRequest('/api/admin/gallery/albums', {
      method: 'POST',
      body: JSON.stringify({ title: albumTitle, category: albumCategory, description: albumDesc, isPublished: true }),
    });
    setAlbumTitle('');
    setAlbumDesc('');
    await load();
    await onPublicRefresh();
  }

  async function addMedia(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAlbumId || !mediaUrl) return;
    await apiRequest('/api/admin/gallery/media', {
      method: 'POST',
      body: JSON.stringify({ albumId: selectedAlbumId, mediaType, url: mediaUrl, caption: mediaCaption }),
    });
    setMediaUrl('');
    setMediaCaption('');
    await load();
    await onPublicRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={createAlbum} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-950">Create Gallery Album</h3>
          <input
            type="text"
            required
            value={albumTitle}
            onChange={(e) => setAlbumTitle(e.target.value)}
            placeholder="Album Title"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={albumCategory}
            onChange={(e) => setAlbumCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option>Campus</option>
            <option>Classrooms</option>
            <option>Infrastructure</option>
            <option>Events</option>
            <option>Video Gallery</option>
          </select>
          <input
            type="text"
            value={albumDesc}
            onChange={(e) => setAlbumDesc(e.target.value)}
            placeholder="Description"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Create Album
          </button>
        </form>

        <form onSubmit={addMedia} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-950">Add Photo or Video to Album</h3>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={selectedAlbumId}
              onChange={(e) => setSelectedAlbumId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              {albums.map((a) => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </select>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              <option value="image">Image</option>
              <option value="video">Video URL</option>
            </select>
          </div>
          {mediaType === 'image' ? (
            <ImageUploadField label="Upload Image or Paste URL" value={mediaUrl} onChange={setMediaUrl} />
          ) : (
            <input
              type="url"
              required
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          )}
          <input
            type="text"
            value={mediaCaption}
            onChange={(e) => setMediaCaption(e.target.value)}
            placeholder="Media Caption"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold">
            Add Media Item
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {albums.map((alb) => (
          <div key={alb.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display text-base font-bold text-slate-950">{alb.title}</h4>
                <p className="text-xs text-slate-500">{alb.category} · {alb.media.length} items</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiRequest(`/api/admin/gallery/albums/${alb.id}`, { method: 'DELETE' });
                  await load();
                  await onPublicRefresh();
                }}
                className="text-xs text-red-600 hover:underline"
              >
                Delete Album
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {alb.media.map((m) => (
                <div key={m.id} className="rounded-lg border border-slate-200 p-2 space-y-1.5">
                  <p className="text-xs font-medium truncate">{m.caption || m.mediaType}</p>
                  <p className="text-[11px] font-mono text-slate-500 truncate">{m.url}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/gallery/media/${m.id}`, { method: 'DELETE' });
                      await load();
                      await onPublicRefresh();
                    }}
                    className="text-[11px] text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminResourcesPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [resources, setResources] = useState<StudyResourceItem[]>([]);
  const [form, setForm] = useState<StudyResourceItem>({
    id: '',
    title: '',
    category: 'Syllabus & Exam Pattern',
    examTrack: 'JEE Main & Advanced',
    description: '',
    resourceType: 'Guide',
    resourceUrl: '',
    isPublished: true,
    createdAt: '',
  });

  async function load() {
    setResources(await apiRequest<StudyResourceItem[]>('/api/admin/resources'));
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.id) {
      await apiRequest(`/api/admin/resources/${form.id}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await apiRequest('/api/admin/resources', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm({
      id: '',
      title: '',
      category: 'Syllabus & Exam Pattern',
      examTrack: 'JEE Main & Advanced',
      description: '',
      resourceType: 'Guide',
      resourceUrl: '',
      isPublished: true,
      createdAt: '',
    });
    await load();
    await onPublicRefresh();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {resources.map((r) => (
          <div key={r.id} className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{r.title}</p>
              <p className="text-xs text-slate-500">
                {r.examTrack} · {r.resourceType} · {r.isPublished ? 'Published' : 'Hidden'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setForm(r)}
                className="px-3 py-1 rounded border border-slate-200 text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiRequest(`/api/admin/resources/${r.id}`, { method: 'DELETE' });
                  await load();
                  await onPublicRefresh();
                }}
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={submit} className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h3 className="font-display text-base font-bold text-slate-950">
          {form.id ? 'Edit Study Resource' : 'Publish Study Resource or Guide'}
        </h3>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Resource Title"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Category"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={form.examTrack}
            onChange={(e) => setForm({ ...form, examTrack: e.target.value })}
            placeholder="Exam Track"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={form.resourceType}
            onChange={(e) => setForm({ ...form, resourceType: e.target.value as StudyResourceItem['resourceType'] })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="Guide">Guide</option>
            <option value="PDF">PDF</option>
            <option value="TestLink">TestLink</option>
            <option value="Video">Video</option>
          </select>
        </div>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Resource description"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <ImageUploadField
          label="Resource URL or PDF Upload"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          value={form.resourceUrl}
          onChange={(url) => setForm({ ...form, resourceUrl: url })}
        />
        <label className="inline-flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
          />
          Published on /study-resources
        </label>
        <div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold">
            {form.id ? 'Update Resource' : 'Publish Resource'}
          </button>
        </div>
      </form>
    </div>
  );
}
