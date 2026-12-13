import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { ImageUploadField } from '../../components/ImageUploadField.tsx';
import type { AchievementItem, CourseItem, FacultyItem, TestimonialItem } from '../../types/institute.ts';

export function AdminCoursesPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [active, setActive] = useState<CourseItem | null>(null);
  const [batchForm, setBatchForm] = useState({
    name: '',
    targetYear: '2027',
    schedule: 'Mon–Fri · 8:00 AM – 12:30 PM',
    mode: 'Offline Classroom',
    startDate: '2026-05-01',
    capacity: 60,
    status: 'Open',
  });
  const [saving, setSaving] = useState(false);

  const [facultyList, setFacultyList] = useState<FacultyItem[]>([]);

  async function load() {
    const [list, fac] = await Promise.all([
      apiRequest<CourseItem[]>('/api/admin/courses'),
      apiRequest<FacultyItem[]>('/api/admin/faculty').catch(() => [] as FacultyItem[]),
    ]);
    setCourses(list);
    setFacultyList(fac);
    if (active?.id) {
      const found = list.find((c) => c.id === active.id);
      if (found) setActive(found);
    } else if (!active && list.length > 0) {
      setActive(list[0]);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startNewCourse() {
    setActive({
      id: '',
      slug: '',
      title: '',
      category: 'Engineering',
      tagline: '',
      description: '',
      duration: '1 Year',
      eligibility: 'Class XI / XII',
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      curriculum: [{ module: 'Core Module 1', topics: ['Fundamentals'] }],
      features: ['Weekly assessments', 'Doubt resolution'],
      objectives: ['Strong conceptual mastery', 'Timed NTA CBT readiness'],
      methodology: '',
      academicSchedule: '',
      assessmentMethodology: '',
      faqs: [],
      facultyIds: [],
      imageUrl: '',
      isPublished: true,
      isFeatured: true,
      displayOrder: courses.length + 1,
      batches: [],
    });
  }

  async function saveCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setSaving(true);
    try {
      if (active.id) {
        await apiRequest(`/api/admin/courses/${active.id}`, {
          method: 'PUT',
          body: JSON.stringify(active),
        });
      } else {
        const res = await apiRequest<{ id: string; slug: string }>('/api/admin/courses', {
          method: 'POST',
          body: JSON.stringify(active),
        });
        setActive({ ...active, id: res.id, slug: res.slug });
      }
      await load();
      await onPublicRefresh();
    } finally {
      setSaving(false);
    }
  }

  async function deleteCourse(id: string) {
    await apiRequest(`/api/admin/courses/${id}`, { method: 'DELETE' });
    setActive(null);
    await load();
    await onPublicRefresh();
  }

  async function addBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!active?.id || !batchForm.name) return;
    await apiRequest(`/api/admin/courses/${active.id}/batches`, {
      method: 'POST',
      body: JSON.stringify(batchForm),
    });
    setBatchForm({ ...batchForm, name: '' });
    await load();
    await onPublicRefresh();
  }

  async function deleteBatch(batchId: string) {
    await apiRequest(`/api/admin/batches/${batchId}`, { method: 'DELETE' });
    await load();
    await onPublicRefresh();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-950">Courses</h3>
          <button
            type="button"
            onClick={startNewCourse}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Add Course
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {courses.map((c) => (
            <div
              key={c.id}
              onClick={() => setActive(c)}
              className={`p-3.5 cursor-pointer hover:bg-slate-50 flex items-center justify-between ${
                active?.id === c.id ? 'bg-blue-50/70' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{c.title}</p>
                <p className="text-xs text-slate-500">
                  {c.category} · {c.isPublished ? 'Published' : 'Unpublished'}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void deleteCourse(c.id);
                }}
                aria-label="Delete course"
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6">
        {active && (
          <form onSubmit={saveCourse} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-950">
              {active.id ? `Edit Course: ${active.title}` : 'New Course'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={active.title}
                onChange={(e) => setActive({ ...active, title: e.target.value })}
                placeholder="Course Title"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={active.slug}
                onChange={(e) => setActive({ ...active, slug: e.target.value })}
                placeholder="url-slug (auto if empty)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
              <input
                type="text"
                value={active.category}
                onChange={(e) => setActive({ ...active, category: e.target.value })}
                placeholder="Category (Engineering / Medical / Foundation)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={active.duration}
                onChange={(e) => setActive({ ...active, duration: e.target.value })}
                placeholder="Duration (e.g. 2 Years)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              value={active.eligibility}
              onChange={(e) => setActive({ ...active, eligibility: e.target.value })}
              placeholder="Eligibility"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={active.tagline}
              onChange={(e) => setActive({ ...active, tagline: e.target.value })}
              placeholder="Short Tagline"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={active.description}
              onChange={(e) => setActive({ ...active, description: e.target.value })}
              placeholder="Course Introduction / Description"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={active.subjects.join(', ')}
              onChange={(e) =>
                setActive({
                  ...active,
                  subjects: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              placeholder="Subjects Covered (comma separated)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Course Objectives (one per line)</label>
                <textarea
                  rows={3}
                  value={(active.objectives || []).join('\n')}
                  onChange={(e) =>
                    setActive({
                      ...active,
                      objectives: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Key Academic Features (one per line)</label>
                <textarea
                  rows={3}
                  value={(active.features || []).join('\n')}
                  onChange={(e) =>
                    setActive({
                      ...active,
                      features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Teaching Methodology</label>
              <textarea
                rows={2}
                value={active.methodology || ''}
                onChange={(e) => setActive({ ...active, methodology: e.target.value })}
                placeholder="Explain classroom lecture, DPP, and doubt clinic structure"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Schedule</label>
                <textarea
                  rows={2}
                  value={active.academicSchedule || ''}
                  onChange={(e) => setActive({ ...active, academicSchedule: e.target.value })}
                  placeholder="Weekly teaching & Sunday test cadence"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assessment Methodology</label>
                <textarea
                  rows={2}
                  value={active.assessmentMethodology || ''}
                  onChange={(e) => setActive({ ...active, assessmentMethodology: e.target.value })}
                  placeholder="Bi-weekly tests, NTA Pulse analytics & reviews"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {facultyList.length > 0 && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">Assigned Faculty Mentors</label>
                <div className="flex flex-wrap gap-3">
                  {facultyList.map((f) => {
                    const checked = (active.facultyIds || []).includes(f.id);
                    return (
                      <label key={f.id} className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const prev = active.facultyIds || [];
                            setActive({
                              ...active,
                              facultyIds: checked ? prev.filter((id) => id !== f.id) : [...prev, f.id],
                            });
                          }}
                        />
                        {f.name}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Course-Specific FAQs</label>
                <button
                  type="button"
                  onClick={() =>
                    setActive({
                      ...active,
                      faqs: [...(active.faqs || []), { q: '', a: '' }],
                    })
                  }
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  + Add Course FAQ
                </button>
              </div>
              {(active.faqs || []).map((faq, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={faq.q}
                      onChange={(e) =>
                        setActive({
                          ...active,
                          faqs: (active.faqs || []).map((item, i) => (i === idx ? { ...item, q: e.target.value } : item)),
                        })
                      }
                      placeholder="Question"
                      className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActive({
                          ...active,
                          faqs: (active.faqs || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.a}
                    onChange={(e) =>
                      setActive({
                        ...active,
                        faqs: (active.faqs || []).map((item, i) => (i === idx ? { ...item, a: e.target.value } : item)),
                      })
                    }
                    placeholder="Answer"
                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>

            <ImageUploadField
              label="Course Cover Image"
              value={active.imageUrl}
              onChange={(url) => setActive({ ...active, imageUrl: url })}
            />
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={active.isPublished}
                onChange={(e) => setActive({ ...active, isPublished: e.target.checked })}
              />
              Published on public website
            </label>
            <div>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Course'}
              </button>
            </div>
          </form>
        )}

        {active?.id && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h4 className="font-display text-base font-bold text-slate-950">Batches for {active.title}</h4>
            <div className="space-y-2">
              {(active.batches || []).map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-2.5 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">{b.name}</span> · {b.targetYear} · {b.schedule} ({b.status})
                  </div>
                  <button type="button" onClick={() => deleteBatch(b.id)} className="text-red-600 hover:underline">
                    Delete
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={addBatch} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
              <input
                type="text"
                required
                value={batchForm.name}
                onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                placeholder="Batch Name"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={batchForm.schedule}
                onChange={(e) => setBatchForm({ ...batchForm, schedule: e.target.value })}
                placeholder="Schedule"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold">
                Add Batch
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminFacultyPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [list, setList] = useState<FacultyItem[]>([]);
  const [form, setForm] = useState<FacultyItem>({
    id: '',
    slug: '',
    name: '',
    designation: '',
    qualifications: '',
    subjects: [],
    experienceYears: 5,
    bio: '',
    photoUrl: '',
    isFeatured: true,
    isPublished: true,
    displayOrder: 1,
  });

  async function load() {
    const rows = await apiRequest<FacultyItem[]>('/api/admin/faculty');
    setList(rows);
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.id) {
      await apiRequest(`/api/admin/faculty/${form.id}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await apiRequest('/api/admin/faculty', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm({
      id: '',
      slug: '',
      name: '',
      designation: '',
      qualifications: '',
      subjects: [],
      experienceYears: 5,
      bio: '',
      photoUrl: '',
      isFeatured: true,
      isPublished: true,
      displayOrder: list.length + 1,
    });
    await load();
    await onPublicRefresh();
  }

  async function remove(id: string) {
    await apiRequest(`/api/admin/faculty/${id}`, { method: 'DELETE' });
    await load();
    await onPublicRefresh();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {list.map((f) => (
          <div key={f.id} className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-950 truncate">{f.name}</p>
              <p className="text-xs text-slate-500">
                {f.designation} · {f.subjects.join(', ')} · {f.isPublished ? 'Published' : 'Hidden'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setForm(f)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold hover:bg-slate-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(f.id)}
                className="p-1.5 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-slate-950">
          {form.id ? `Edit Faculty: ${form.name}` : 'Add Faculty Member'}
        </h3>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Full Name"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            type="text"
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            placeholder="Designation"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={form.experienceYears}
            onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
            placeholder="Years Experience"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <input
          type="text"
          value={form.qualifications}
          onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
          placeholder="Qualifications"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          value={form.subjects.join(', ')}
          onChange={(e) =>
            setForm({
              ...form,
              subjects: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
            })
          }
          placeholder="Subjects Taught (comma separated)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Faculty Biography"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <ImageUploadField
          label="Profile Portrait"
          value={form.photoUrl}
          onChange={(url) => setForm({ ...form, photoUrl: url })}
        />
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
          />
          Published on website
        </label>
        <div className="flex gap-2">
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold">
            {form.id ? 'Update Faculty' : 'Add Faculty'}
          </button>
          {form.id && (
            <button
              type="button"
              onClick={() =>
                setForm({
                  id: '',
                  slug: '',
                  name: '',
                  designation: '',
                  qualifications: '',
                  subjects: [],
                  experienceYears: 5,
                  bio: '',
                  photoUrl: '',
                  isFeatured: true,
                  isPublished: true,
                  displayOrder: 1,
                })
              }
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function AdminResultsPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [items, setItems] = useState<AchievementItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [yearFilter, setYearFilter] = useState('All');
  const [form, setForm] = useState<AchievementItem>({
    id: '',
    studentName: '',
    examName: 'JEE Advanced',
    rankOrScore: '',
    academicYear: '2025',
    courseName: '',
    testimonial: '',
    photoUrl: '',
    isFeatured: true,
    isPublished: true,
  });

  async function load() {
    const [a, t] = await Promise.all([
      apiRequest<AchievementItem[]>('/api/admin/achievements'),
      apiRequest<TestimonialItem[]>('/api/admin/testimonials'),
    ]);
    setItems(a);
    setTestimonials(t);
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveAchievement(e: React.FormEvent) {
    e.preventDefault();
    if (form.id) {
      await apiRequest(`/api/admin/achievements/${form.id}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await apiRequest('/api/admin/achievements', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm({
      id: '',
      studentName: '',
      examName: 'JEE Advanced',
      rankOrScore: '',
      academicYear: '2025',
      courseName: '',
      testimonial: '',
      photoUrl: '',
      isFeatured: true,
      isPublished: true,
    });
    await load();
    await onPublicRefresh();
  }

  async function deleteAchievement(id: string) {
    await apiRequest(`/api/admin/achievements/${id}`, { method: 'DELETE' });
    await load();
    await onPublicRefresh();
  }

  const years = ['All', ...Array.from(new Set(items.map((i) => i.academicYear)))];
  const visible = yearFilter === 'All' ? items : items.filter((i) => i.academicYear === yearFilter);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-950">Student Achievements</h3>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y === 'All' ? 'All Academic Years' : y}</option>
              ))}
            </select>
          </div>
          <div className="divide-y divide-slate-100">
            {visible.map((a) => (
              <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {a.studentName} — <span className="text-blue-700">{a.rankOrScore}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {a.examName} · {a.academicYear} · {a.isPublished ? 'Published' : 'Hidden'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForm(a)}
                    className="px-3 py-1 rounded border border-slate-200 text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAchievement(a.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={saveAchievement} className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h3 className="font-display text-base font-bold text-slate-950">
            {form.id ? 'Edit Topper Result' : 'Add Student Result'}
          </h3>
          <input
            type="text"
            required
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            placeholder="Student Name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={form.examName}
              onChange={(e) => setForm({ ...form, examName: e.target.value })}
              placeholder="Exam Name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              placeholder="Academic Year"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <input
            type="text"
            required
            value={form.rankOrScore}
            onChange={(e) => setForm({ ...form, rankOrScore: e.target.value })}
            placeholder="Rank or Score"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <textarea
            rows={2}
            value={form.testimonial}
            onChange={(e) => setForm({ ...form, testimonial: e.target.value })}
            placeholder="Student Quote / Note"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <ImageUploadField
            label="Student Photo"
            value={form.photoUrl}
            onChange={(url) => setForm({ ...form, photoUrl: url })}
          />
          <label className="inline-flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published
          </label>
          <div>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold">
              {form.id ? 'Update Result' : 'Publish Result'}
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <h3 className="font-display text-base font-bold text-slate-950">Published Testimonials ({testimonials.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div key={t.id} className="rounded-lg border border-slate-200 p-4 text-xs flex justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{t.studentName} ({t.batchLabel})</p>
                <p className="text-slate-600 mt-1">{t.quote}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiRequest(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
                  await load();
                  await onPublicRefresh();
                }}
                className="text-slate-400 hover:text-red-600 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
