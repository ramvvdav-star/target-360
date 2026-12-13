import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, BookOpen, Bell, CreditCard, Award, FileText } from 'lucide-react';
import { apiRequest, getAuthToken, setAuthToken } from '../lib/api.ts';
import { BrandMark } from '../components/BrandMark.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';
import type { AttendanceEventRecord, AuthUser, ExamResultRecord, NoticeItem } from '../types/institute.ts';

interface StudentDashboardPayload {
  student: {
    id: string;
    studentCode: string;
    fullName: string;
    email: string;
    phone: string;
    parentName: string;
    parentPhone: string;
    courseTitle: string | null;
    courseDuration: string | null;
    batchName: string | null;
    batchSchedule: string | null;
    rfidCardUid: string | null;
    ntaPulseExternalId: string | null;
    enrollmentStatus: string;
  };
  attendance: AttendanceEventRecord[];
  examResults: ExamResultRecord[];
  notices: NoticeItem[];
  readiness: {
    rfidConfigured: boolean;
    ntaPulseConfigured: boolean;
  };
}

export function StudentPortalPage() {
  const { data: publicData } = useInstitute();
  const [payload, setPayload] = useState<StudentDashboardPayload | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function fetchDashboard() {
    try {
      const dash = await apiRequest<StudentDashboardPayload>('/api/student/dashboard');
      setPayload(dash);
    } catch {
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (getAuthToken()) {
      void fetchDashboard();
    } else {
      setLoading(false);
    }
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, portal: 'student' }),
      });
      setAuthToken(res.token);
      await fetchDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setPayload(null);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
        Loading Student Portal...
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="min-h-screen bg-[#0B1528] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <BrandMark name={publicData?.settings.instituteName} logoUrl={publicData?.settings.logoUrl} darkText />
            <h1 className="font-display text-2xl font-bold text-slate-950 pt-2">Student Portal Sign In</h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Access your enrolled batch schedule, official notices, RFID campus attendance logs, and Target 360 NTA Pulse examination results.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Student Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-xs text-slate-500">
            Student portal credentials are issued upon admission enrollment by the Academic Desk.
          </p>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/" className="hover:text-slate-900 font-medium">Public Website</Link>
            <Link to="/admissions" className="hover:text-slate-900 font-medium">New Admission Enquiry</Link>
          </div>
        </div>
      </div>
    );
  }

  const { student, attendance, examResults, notices } = payload;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <Link to="/">
            <BrandMark name={publicData?.settings.instituteName} logoUrl={publicData?.settings.logoUrl} darkText />
          </Link>
          <div className="flex items-center gap-4 text-xs">
            <span className="hidden sm:inline font-mono text-slate-600">{student.studentCode}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 font-semibold hover:bg-slate-100"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="rounded-2xl bg-[#0B1528] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-blue-300">
              {student.studentCode} · {student.enrollmentStatus}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">{student.fullName}</h1>
            <p className="text-sm text-slate-300">
              {student.courseTitle || 'Course Pending Assignment'}
              {student.batchName ? ` · ${student.batchName}` : ''}
            </p>
          </div>
          <div className="text-xs text-slate-300 space-y-1 font-mono">
            <p>RFID Card: {student.rfidCardUid || 'Not Mapped Yet'}</p>
            <p>NTA Pulse ID: {student.ntaPulseExternalId || student.studentCode}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Course & Study Materials */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-slate-950 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-700" /> Enrolled Course &amp; Batch
              </h2>
              <div className="text-xs space-y-1.5 text-slate-600">
                <p><strong className="text-slate-900">Course:</strong> {student.courseTitle || 'Unassigned'}</p>
                <p><strong className="text-slate-900">Batch:</strong> {student.batchName || 'Unassigned'}</p>
                <p><strong className="text-slate-900">Schedule:</strong> {student.batchSchedule || 'Confirmed at Academic Desk'}</p>
                <p><strong className="text-slate-900">Parent Contact:</strong> {student.parentName || '—'} {student.parentPhone}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-slate-950 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-700" /> Study Materials &amp; NTA Pulse
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Practice sheets and CBT test modules connect to the dedicated Target 360 NTA Pulse examination engine via student identity synchronization.
              </p>
              <Link to="/notices" className="inline-block text-xs font-semibold text-blue-700 hover:underline">
                View Official Academic Notices
              </Link>
            </div>
          </div>

          {/* Real Examination Results & RFID Attendance */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-950 flex items-center gap-2">
                  <Award className="w-4 h-4 text-blue-700" /> NTA Pulse Examination Results
                </h2>
                <span className="font-mono text-[11px] text-slate-500">
                  {payload.readiness.ntaPulseConfigured ? 'Integration Connected' : 'Awaiting NTA Pulse Sync'}
                </span>
              </div>
              {examResults.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
                  No examination scores have been synchronized yet. Live test scores appear here automatically once pushed by the Target 360 NTA Pulse examination platform.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 font-semibold">Examination</th>
                        <th className="py-2 font-semibold">Date</th>
                        <th className="py-2 font-semibold text-right">Score</th>
                        <th className="py-2 font-semibold text-right">Percentile</th>
                        <th className="py-2 font-semibold text-right">Batch Rank</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {examResults.map((r) => (
                        <tr key={r.id}>
                          <td className="py-2.5 font-semibold text-slate-900">{r.examTitle}</td>
                          <td className="py-2.5 font-mono text-slate-500">{r.examDate}</td>
                          <td className="py-2.5 font-mono text-right">{r.obtainedMarks} / {r.maxMarks}</td>
                          <td className="py-2.5 font-mono text-right">{r.percentile ?? '—'}</td>
                          <td className="py-2.5 font-mono text-right">{r.rankInBatch ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-950 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-700" /> RFID Campus Attendance Overview
                </h2>
                <span className="font-mono text-[11px] text-slate-500">
                  {payload.readiness.rfidConfigured ? 'Gateway Active' : 'Awaiting Hardware Gateway'}
                </span>
              </div>
              {attendance.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
                  No RFID tap records recorded yet. Entry and exit events appear automatically after hardware readers transmit verified card scans to the campus attendance API.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 font-semibold">Event</th>
                        <th className="py-2 font-semibold">Campus Gate</th>
                        <th className="py-2 font-semibold">Reader</th>
                        <th className="py-2 font-semibold text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attendance.map((a) => (
                        <tr key={a.id}>
                          <td className="py-2.5 font-semibold text-slate-900">{a.eventType}</td>
                          <td className="py-2.5 text-slate-600">{a.campusGate || 'Main Gate'}</td>
                          <td className="py-2.5 font-mono text-slate-500">{a.readerId}</td>
                          <td className="py-2.5 font-mono text-right text-slate-600">
                            {a.recordedAt.slice(0, 19).replace('T', ' ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-slate-950 flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-700" /> Recent Institute Notices
              </h2>
              <div className="divide-y divide-slate-100">
                {notices.slice(0, 4).map((n) => (
                  <div key={n.id} className="py-3 text-xs space-y-1">
                    <p className="font-semibold text-slate-900">{n.title}</p>
                    <p className="text-slate-600">{n.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
