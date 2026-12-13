import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useInstitute } from '../context/InstituteContext.tsx';
import { saveLocalEnquiry } from '../data/staticPortalData.ts';

export function AdmissionForm({
  defaultCourse = '',
  source = 'admission_form',
  compact = false,
}: {
  defaultCourse?: string;
  source?: 'admission_form' | 'contact_form';
  compact?: boolean;
}) {
  const { data } = useInstitute();
  const courses = data?.courses || [];

  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [courseInterested, setCourseInterested] = useState(
    defaultCourse || courses[0]?.title || 'JEE Main Integrated Program'
  );
  const [currentClass, setCurrentClass] = useState('Class XI');
  const [preferredBatch, setPreferredBatch] = useState('Morning Batch');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = studentName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedPhone.length < 7 || !trimmedEmail.includes('@')) {
      setError('Please provide a valid name, phone number, and email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = saveLocalEnquiry({
        studentName: trimmedName,
        parentName: parentName.trim(),
        phone: trimmedPhone,
        email: trimmedEmail,
        courseInterested,
        currentClass,
        preferredBatch,
        message: message.trim(),
        source,
      });
      setReferenceCode(res.referenceCode);
      setStudentName('');
      setParentName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceCode) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8 text-slate-900">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-950">
              {source === 'contact_form' ? 'Message Received' : 'Admission Enquiry Submitted'}
            </h3>
            <p className="text-sm text-slate-700 mt-1">
              Thank you for contacting Target 360 Institute. Our academic counselling desk will follow up with you shortly.
            </p>
            <p className="mt-3 text-xs font-mono text-emerald-800">
              Reference ID: {referenceCode}
            </p>
            <button
              type="button"
              onClick={() => setReferenceCode(null)}
              className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {source === 'contact_form' ? 'Full Name *' : 'Student Name *'}
          </label>
          <input
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g. Aarav Kulkarni"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
        {!compact && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Parent / Guardian Name
            </label>
            <input
              type="text"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
              placeholder="e.g. Rajesh Kulkarni"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone Number *</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {source === 'admission_form' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Course Interested In</label>
            <select
              value={courseInterested}
              onChange={(e) => setCourseInterested(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
              <option value="General Academic Counselling">General Academic Counselling</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Class</label>
            <select
              value={currentClass}
              onChange={(e) => setCurrentClass(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option>Class VIII</option>
              <option>Class IX</option>
              <option>Class X</option>
              <option>Class XI</option>
              <option>Class XII</option>
              <option>Class XII Passed / Dropper</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Batch</label>
            <select
              value={preferredBatch}
              onChange={(e) => setPreferredBatch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option>Morning Batch</option>
              <option>Afternoon / Evening Batch</option>
              <option>Weekend Foundation Batch</option>
              <option>Hybrid Classroom</option>
            </select>
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          {source === 'contact_form' ? 'Your Message *' : 'Questions or Academic Notes'}
        </label>
        <textarea
          rows={compact ? 3 : 4}
          required={source === 'contact_form'}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share target exam year, preferred counselling time, or specific questions..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {source === 'contact_form' ? 'Send Message' : 'Submit Admission Enquiry'}
      </button>
    </form>
  );
}
