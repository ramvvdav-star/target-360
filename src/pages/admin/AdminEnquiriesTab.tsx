import React, { useCallback, useEffect, useState } from 'react';
import { Download, Search, MessageSquarePlus } from 'lucide-react';
import { apiRequest, getAuthToken } from '../../lib/api.ts';
import type { EnquiryItem, EnquiryStatus } from '../../types/institute.ts';

const STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Interested',
  'Follow-up Required',
  'Admission Completed',
  'Not Interested',
];

export function AdminEnquiriesTab({ onRefreshOverview }: { onRefreshOverview: () => void }) {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [counsellors, setCounsellors] = useState<{ id: string; fullName: string; roleKey: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selected, setSelected] = useState<EnquiryItem | null>(null);
  const [noteText, setNoteText] = useState('');
  const [callOutcome, setCallOutcome] = useState('Connected — Shared Batch Details');
  const [followupDate, setFollowupDate] = useState('');
  const [saving, setSaving] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (courseFilter !== 'All') params.set('course', courseFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const [list, staff] = await Promise.all([
        apiRequest<EnquiryItem[]>(`/api/admin/enquiries?${params.toString()}`),
        apiRequest<{ id: string; fullName: string; roleKey: string }[]>('/api/admin/counsellors'),
      ]);
      setEnquiries(list);
      setCounsellors(staff);
      if (selected) {
        const updated = list.find((i) => i.id === selected.id) || null;
        setSelected(updated);
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, courseFilter, dateFrom, dateTo, selected]);

  useEffect(() => {
    void loadEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, courseFilter, dateFrom, dateTo]);

  async function updateEnquiry(item: EnquiryItem, patch: Partial<EnquiryItem>) {
    await apiRequest(`/api/admin/enquiries/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        status: patch.status ?? item.status,
        assignedTo: patch.assignedTo !== undefined ? patch.assignedTo : item.assignedTo,
        nextFollowupDate: patch.nextFollowupDate !== undefined ? patch.nextFollowupDate : item.nextFollowupDate,
      }),
    });
    await loadEnquiries();
    onRefreshOverview();
  }

  async function addFollowup(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteText.trim()) return;
    setSaving(true);
    try {
      await apiRequest(`/api/admin/enquiries/${selected.id}/followups`, {
        method: 'POST',
        body: JSON.stringify({
          note: noteText,
          callOutcome,
          followupDate: followupDate || null,
        }),
      });
      setNoteText('');
      await loadEnquiries();
      onRefreshOverview();
    } finally {
      setSaving(false);
    }
  }

  async function handleExportCsv() {
    const token = getAuthToken();
    const res = await fetch('/api/admin/enquiries/export', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'target360_enquiries.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const courseOptions = ['All', ...Array.from(new Set(enquiries.map((e) => e.courseInterested)))];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, phone, email..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
          >
            {courseOptions.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Courses' : c}</option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="From date"
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="To date"
            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white"
          />
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          {loading ? (
            <div className="p-8 text-sm text-slate-500">Loading enquiries...</div>
          ) : enquiries.length === 0 ? (
            <div className="p-8 text-sm text-slate-500">No enquiries match the active filters.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="px-4 py-3 font-semibold">Course</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Counsellor</th>
                    <th className="px-4 py-3 font-semibold text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelected(item)}
                      className={`cursor-pointer hover:bg-slate-50 transition-colors ${
                        selected?.id === item.id ? 'bg-blue-50/70' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-950">{item.studentName}</p>
                        <p className="text-slate-500 font-mono">{item.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{item.courseInterested}</td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={item.status}
                          onChange={(e) => updateEnquiry(item, { status: e.target.value as EnquiryStatus })}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={item.assignedTo || ''}
                          onChange={(e) => updateEnquiry(item, { assignedTo: e.target.value || null })}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="">Unassigned</option>
                          {counsellors.map((c) => (
                            <option key={c.id} value={c.id}>{c.fullName}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-500 whitespace-nowrap">
                        {item.createdAt.slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          {!selected ? (
            <p className="text-sm text-slate-500">Select an enquiry row to view details, assign follow-up dates, and log call outcomes.</p>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-4 space-y-1">
                <p className="font-mono text-xs text-blue-700">
                  T360-{selected.id.slice(0, 8).toUpperCase()} · {selected.source}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-950">{selected.studentName}</h3>
                <p className="text-xs text-slate-600">
                  Parent: {selected.parentName || '—'} · Class: {selected.currentClass || '—'} · Batch: {selected.preferredBatch || '—'}
                </p>
                <p className="text-xs text-slate-600 font-mono">
                  {selected.phone} · {selected.email}
                </p>
                {selected.message && (
                  <p className="text-xs text-slate-700 bg-slate-50 rounded-lg p-3 mt-2">{selected.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Next Follow-up Date</label>
                <input
                  type="date"
                  value={selected.nextFollowupDate || ''}
                  onChange={(e) => updateEnquiry(selected, { nextFollowupDate: e.target.value || null })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>

              <form onSubmit={addFollowup} className="space-y-3 border-t border-slate-100 pt-4">
                <h4 className="font-display text-sm font-bold text-slate-950 flex items-center gap-1.5">
                  <MessageSquarePlus className="w-4 h-4 text-blue-700" /> Record Call Outcome &amp; Note
                </h4>
                <select
                  value={callOutcome}
                  onChange={(e) => setCallOutcome(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  <option>Connected — Shared Batch Details</option>
                  <option>Counselling Visit Scheduled</option>
                  <option>Call Back Requested</option>
                  <option>No Answer / Voicemail</option>
                  <option>Admission Fee Paid / Completed</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write follow-up conversation notes..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={followupDate}
                    onChange={(e) => setFollowupDate(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                  >
                    {saving ? 'Saving...' : 'Save Follow-up'}
                  </button>
                </div>
              </form>

              <div className="border-t border-slate-100 pt-4 space-y-2.5 max-h-60 overflow-y-auto">
                <h4 className="text-xs font-semibold text-slate-700">Follow-up History</h4>
                {(selected.followups || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No follow-ups logged yet.</p>
                ) : (
                  (selected.followups || []).map((f) => (
                    <div key={f.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between text-slate-500">
                        <span className="font-semibold text-slate-800">{f.callOutcome}</span>
                        <span className="font-mono">{f.createdAt.slice(0, 10)}</span>
                      </div>
                      <p className="text-slate-700">{f.note}</p>
                      <p className="text-[11px] text-slate-500">By {f.recordedByName}</p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
