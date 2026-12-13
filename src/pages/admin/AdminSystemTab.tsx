import React, { useEffect, useState } from 'react';
import { Save, KeyRound, ShieldAlert, Plus } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { ImageUploadField } from '../../components/ImageUploadField.tsx';
import type { ActivityLogItem, CourseItem, RoleKey, SiteSettings, StudentRecord } from '../../types/institute.ts';

export function AdminSettingsPanel({ onPublicRefresh }: { onPublicRefresh: () => Promise<void> }) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<SiteSettings>('/api/admin/settings').then(setSettings);
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      await onPublicRefresh();
      setSavedMsg('Website & SEO settings saved.');
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return <div className="text-sm text-slate-500">Loading settings...</div>;

  return (
    <form onSubmit={save} className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
      {savedMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Institute Name</label>
          <input
            type="text"
            value={settings.instituteName}
            onChange={(e) => setSettings({ ...settings, instituteName: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
          <input
            type="text"
            value={settings.tagline}
            onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <ImageUploadField
          label="Institute Logo (Replaces Default Brand Mark)"
          value={settings.logoUrl}
          onChange={(url) => setSettings({ ...settings, logoUrl: url })}
        />
        <ImageUploadField
          label="Favicon"
          value={settings.faviconUrl}
          onChange={(url) => setSettings({ ...settings, faviconUrl: url })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-5">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Campus Address</label>
          <input
            type="text"
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Google Maps Latitude</label>
          <input
            type="number"
            step="any"
            value={settings.mapLat}
            onChange={(e) => setSettings({ ...settings, mapLat: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Google Maps Longitude</label>
          <input
            type="number"
            step="any"
            value={settings.mapLng}
            onChange={(e) => setSettings({ ...settings, mapLng: Number(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Numbers (comma separated)</label>
          <input
            type="text"
            value={settings.phones.join(', ')}
            onChange={(e) => setSettings({ ...settings, phones: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Addresses (comma separated)</label>
          <input
            type="text"
            value={settings.emails.join(', ')}
            onChange={(e) => setSettings({ ...settings, emails: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number (with country code)</label>
          <input
            type="text"
            value={settings.whatsappNumber}
            onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Office Timings</label>
          <input
            type="text"
            value={settings.officeTimings}
            onChange={(e) => setSettings({ ...settings, officeTimings: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-slate-100 pt-5">
        <h3 className="font-display text-base font-bold text-slate-950">NTA Pulse Integration &amp; Promotional Banner</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target 360 NTA Pulse Platform URL (Internal path or https:// URL)
            </label>
            <input
              type="text"
              value={settings.ntaPulseUrl || ''}
              onChange={(e) => setSettings({ ...settings, ntaPulseUrl: e.target.value })}
              placeholder="/student or https://ntapulse.target360institute.example"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
          <div className="md:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(settings.promoBannerEnabled)}
                onChange={(e) => setSettings({ ...settings, promoBannerEnabled: e.target.checked })}
              />
              Display Top Announcement Strip Above Header
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement Strip Text</label>
            <input
              type="text"
              value={settings.promoBannerText || ''}
              onChange={(e) => setSettings({ ...settings, promoBannerText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement CTA Label</label>
            <input
              type="text"
              value={settings.promoBannerCtaLabel || ''}
              onChange={(e) => setSettings({ ...settings, promoBannerCtaLabel: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement CTA Link</label>
            <input
              type="text"
              value={settings.promoBannerCtaHref || ''}
              onChange={(e) => setSettings({ ...settings, promoBannerCtaHref: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-slate-100 pt-5">
        <h3 className="font-display text-base font-bold text-slate-950">Social Media Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="url"
            value={settings.socialLinks?.youtube || ''}
            onChange={(e) =>
              setSettings({ ...settings, socialLinks: { ...settings.socialLinks, youtube: e.target.value } })
            }
            placeholder="YouTube URL"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="url"
            value={settings.socialLinks?.instagram || ''}
            onChange={(e) =>
              setSettings({ ...settings, socialLinks: { ...settings.socialLinks, instagram: e.target.value } })
            }
            placeholder="Instagram URL"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="url"
            value={settings.socialLinks?.linkedin || ''}
            onChange={(e) =>
              setSettings({ ...settings, socialLinks: { ...settings.socialLinks, linkedin: e.target.value } })
            }
            placeholder="LinkedIn URL"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-slate-100 pt-5">
        <h3 className="font-display text-base font-bold text-slate-950">SEO, Sitemap, Robots.txt &amp; Legal Pages</h3>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.sitemapEnabled}
              onChange={(e) => setSettings({ ...settings, sitemapEnabled: e.target.checked })}
            />
            Enable Dynamic XML Sitemap
          </label>
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-blue-700 font-semibold hover:underline">
            View /sitemap.xml
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="text-blue-700 font-semibold hover:underline">
            View /robots.txt
          </a>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Robots.txt Configuration</label>
          <textarea
            rows={4}
            value={settings.robotsTxt}
            onChange={(e) => setSettings({ ...settings, robotsTxt: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Copyright &amp; Legal Copy</label>
          <input
            type="text"
            value={settings.footerText}
            onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Privacy Policy Text (/privacy-policy)</label>
            <textarea
              rows={4}
              value={settings.privacyPolicyText || ''}
              onChange={(e) => setSettings({ ...settings, privacyPolicyText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Terms &amp; Conditions Text (/terms)</label>
            <textarea
              rows={4}
              value={settings.termsText || ''}
              onChange={(e) => setSettings({ ...settings, termsText: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
      >
        <Save className="w-4 h-4" />
        {saving ? 'Saving...' : 'Save Website & SEO Settings'}
      </button>
    </form>
  );
}

interface StaffUserRow {
  id: string;
  email: string;
  fullName: string;
  roleKey: RoleKey;
  customPermissions: string[];
  isSuspended: boolean;
  lastLoginAt: string | null;
}

export function AdminUsersPanel() {
  const [users, setUsers] = useState<StaffUserRow[]>([]);
  const [allPerms, setAllPerms] = useState<string[]>([]);
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    roleKey: 'counsellor' as RoleKey,
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<string | null>(null);
  const [resetPass, setResetPass] = useState('');

  async function load() {
    const res = await apiRequest<{ users: StaffUserRow[]; allPermissions: string[] }>('/api/admin/users');
    setUsers(res.users);
    setAllPerms(res.allPermissions);
  }

  useEffect(() => {
    void load();
  }, []);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(form) });
      setForm({ email: '', fullName: '', roleKey: 'counsellor', password: '' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create user.');
    }
  }

  async function toggleSuspend(u: StaffUserRow) {
    await apiRequest(`/api/admin/users/${u.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        fullName: u.fullName,
        roleKey: u.roleKey,
        customPermissions: u.customPermissions,
        isSuspended: !u.isSuspended,
      }),
    });
    await load();
  }

  async function changeRole(u: StaffUserRow, roleKey: RoleKey) {
    await apiRequest(`/api/admin/users/${u.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        fullName: u.fullName,
        roleKey,
        customPermissions: u.customPermissions,
        isSuspended: u.isSuspended,
      }),
    });
    await load();
  }

  async function toggleCustomPerm(u: StaffUserRow, perm: string) {
    const exists = u.customPermissions.includes(perm);
    const next = exists ? u.customPermissions.filter((p) => p !== perm) : [...u.customPermissions, perm];
    await apiRequest(`/api/admin/users/${u.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        fullName: u.fullName,
        roleKey: u.roleKey,
        customPermissions: next,
        isSuspended: u.isSuspended,
      }),
    });
    await load();
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget || resetPass.length < 8) return;
    await apiRequest(`/api/admin/users/${resetTarget}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword: resetPass }),
    });
    setResetTarget(null);
    setResetPass('');
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createUser} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-950">Create Staff or Admin Account</h3>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Full Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={form.roleKey}
            onChange={(e) => setForm({ ...form, roleKey: e.target.value as RoleKey })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="super_admin">Super Admin</option>
            <option value="website_admin">Website Administrator</option>
            <option value="admission_manager">Admission Manager</option>
            <option value="academic_manager">Academic Manager</option>
            <option value="faculty">Faculty</option>
            <option value="counsellor">Counsellor</option>
          </select>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Temporary Password (8+ chars)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold">
          <Plus className="w-3.5 h-3.5" /> Create User
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        {users.map((u) => (
          <div key={u.id} className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  {u.fullName} <span className="font-mono text-xs text-slate-500">({u.email})</span>
                </p>
                <p className="text-xs text-slate-500">
                  Status: {u.isSuspended ? 'Suspended' : 'Active'} · Last login:{' '}
                  {u.lastLoginAt ? u.lastLoginAt.slice(0, 16).replace('T', ' ') : 'Never'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={u.roleKey}
                  onChange={(e) => changeRole(u, e.target.value as RoleKey)}
                  className="rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="website_admin">Website Administrator</option>
                  <option value="admission_manager">Admission Manager</option>
                  <option value="academic_manager">Academic Manager</option>
                  <option value="faculty">Faculty</option>
                  <option value="counsellor">Counsellor</option>
                  <option value="student">Student</option>
                </select>
                <button
                  type="button"
                  onClick={() => setResetTarget(u.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                >
                  <KeyRound className="w-3.5 h-3.5" /> Reset Access
                </button>
                <button
                  type="button"
                  onClick={() => toggleSuspend(u)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold ${
                    u.isSuspended ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> {u.isSuspended ? 'Restore' : 'Suspend'}
                </button>
              </div>
            </div>

            {u.roleKey !== 'super_admin' && u.roleKey !== 'student' && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-500 mb-1.5">Extra Granular Permissions:</p>
                <div className="flex flex-wrap gap-2">
                  {allPerms.map((p) => (
                    <label key={p} className="inline-flex items-center gap-1 text-[11px] text-slate-700">
                      <input
                        type="checkbox"
                        checked={u.customPermissions.includes(p)}
                        onChange={() => toggleCustomPerm(u, p)}
                      />
                      {p}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {resetTarget && (
        <form onSubmit={handleReset} className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center gap-3">
          <input
            type="password"
            required
            minLength={8}
            value={resetPass}
            onChange={(e) => setResetPass(e.target.value)}
            placeholder="Enter new 8+ character password"
            className="flex-1 min-w-[220px] rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold">
            Confirm Password Reset
          </button>
          <button type="button" onClick={() => setResetTarget(null)} className="text-xs text-slate-700 underline">
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}

export function AdminStudentsIntegrationsPanel() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [readiness, setReadiness] = useState<{ rfidConfigured: boolean; ntaPulseConfigured: boolean } | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    studentCode: '',
    phone: '',
    parentName: '',
    parentPhone: '',
    courseId: '',
    rfidCardUid: '',
    ntaPulseExternalId: '',
    portalPassword: '',
  });
  const [rfidInput, setRfidInput] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const [stRes, cRes] = await Promise.all([
      apiRequest<{ students: StudentRecord[]; readiness: { rfidConfigured: boolean; ntaPulseConfigured: boolean } }>('/api/admin/students'),
      apiRequest<CourseItem[]>('/api/admin/courses'),
    ]);
    setStudents(stRes.students);
    setReadiness(stRes.readiness);
    setCourses(cRes);
  }

  useEffect(() => {
    void load();
  }, []);

  async function addStudent(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      await apiRequest('/api/admin/students', { method: 'POST', body: JSON.stringify(form) });
      setForm({
        fullName: '',
        email: '',
        studentCode: '',
        phone: '',
        parentName: '',
        parentPhone: '',
        courseId: '',
        rfidCardUid: '',
        ntaPulseExternalId: '',
        portalPassword: '',
      });
      await load();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to register student.');
    }
  }

  async function mapRfid(studentId: string) {
    const cardUid = rfidInput[studentId];
    if (!cardUid) return;
    await apiRequest(`/api/admin/students/${studentId}/rfid`, {
      method: 'POST',
      body: JSON.stringify({ cardUid }),
    });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <h3 className="font-display text-sm font-bold text-slate-950">RFID Attendance API Readiness</h3>
          <p className="text-xs text-slate-600">
            Status: <span className="font-mono font-semibold">{readiness?.rfidConfigured ? 'RFID_API_KEY Active' : 'Pending RFID_API_KEY in .env'}</span>
          </p>
          <p className="text-xs font-mono bg-slate-50 p-2 rounded border border-slate-200">
            POST /api/integrations/rfid/events (Header: x-rfid-device-key)
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <h3 className="font-display text-sm font-bold text-slate-950">NTA Pulse Examination Sync Readiness</h3>
          <p className="text-xs text-slate-600">
            Status: <span className="font-mono font-semibold">{readiness?.ntaPulseConfigured ? 'NTA_PULSE_API_SECRET Active' : 'Pending NTA_PULSE_API_SECRET in .env'}</span>
          </p>
          <p className="text-xs font-mono bg-slate-50 p-2 rounded border border-slate-200">
            POST /api/integrations/nta-pulse/sync-results (Header: x-nta-pulse-secret)
          </p>
        </div>
      </div>

      <form onSubmit={addStudent} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-950">Enroll Student &amp; Map Hardware / NTA Pulse IDs</h3>
        {err && <p className="text-xs text-red-600">{err}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Student Full Name *"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Student Email *"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={form.studentCode}
            onChange={(e) => setForm({ ...form, studentCode: e.target.value })}
            placeholder="Student Code (e.g. T360-2026-001)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
          <select
            value={form.courseId}
            onChange={(e) => setForm({ ...form, courseId: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="">Assign Course...</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <input
            type="text"
            value={form.rfidCardUid}
            onChange={(e) => setForm({ ...form, rfidCardUid: e.target.value })}
            placeholder="RFID Card UID (Optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
          />
          <input
            type="password"
            minLength={8}
            value={form.portalPassword}
            onChange={(e) => setForm({ ...form, portalPassword: e.target.value })}
            placeholder="Student Portal Password (8+ chars)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-700 text-white text-xs font-semibold">
          Enroll Student
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Student Code</th>
              <th className="px-4 py-3 font-semibold">Name &amp; Email</th>
              <th className="px-4 py-3 font-semibold">Course</th>
              <th className="px-4 py-3 font-semibold">RFID Card UID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-slate-500 text-center">
                  No students enrolled yet. Enroll students above to enable Student Portal login and RFID mapping.
                </td>
              </tr>
            ) : (
              students.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-blue-700">{s.studentCode}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{s.fullName}</p>
                    <p className="text-slate-500">{s.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.courseTitle || 'Unassigned'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        defaultValue={s.rfidCardUid || ''}
                        onChange={(e) => setRfidInput({ ...rfidInput, [s.id]: e.target.value })}
                        placeholder="Card UID"
                        className="rounded border border-slate-300 px-2 py-1 text-xs font-mono w-32"
                      />
                      <button
                        type="button"
                        onClick={() => mapRfid(s.id)}
                        className="px-2.5 py-1 rounded bg-slate-900 text-white text-[11px] font-semibold"
                      >
                        Bind
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminLogsPanel() {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);

  useEffect(() => {
    void apiRequest<ActivityLogItem[]>('/api/admin/logs').then(setLogs);
  }, []);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-semibold">Timestamp</th>
            <th className="px-4 py-3 font-semibold">Account</th>
            <th className="px-4 py-3 font-semibold">Role</th>
            <th className="px-4 py-3 font-semibold">Action</th>
            <th className="px-4 py-3 font-semibold">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {logs.map((l) => (
            <tr key={l.id}>
              <td className="px-4 py-2.5 font-mono text-slate-500 whitespace-nowrap">
                {l.createdAt.slice(0, 19).replace('T', ' ')}
              </td>
              <td className="px-4 py-2.5 font-medium text-slate-900">{l.actorEmail}</td>
              <td className="px-4 py-2.5 font-mono text-slate-600">{l.actorRole}</td>
              <td className="px-4 py-2.5 font-mono text-blue-700">{l.action}</td>
              <td className="px-4 py-2.5 text-slate-700">{l.details || l.entityType}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
