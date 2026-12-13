import { CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { AdmissionForm } from '../components/AdmissionForm.tsx';

export function AdmissionsPage() {
  const steps = [
    { step: '01', title: 'Submit Online Enquiry', detail: 'Complete the student & parent enquiry form with target course and preferred batch.' },
    { step: '02', title: 'Academic Counselling Call', detail: 'An Admissions Counsellor reviews your current class and shares verified batch & fee schedules.' },
    { step: '03', title: 'Diagnostic Assessment', detail: 'Optional scholarship & readiness evaluation to place the student in the right peer cohort.' },
    { step: '04', title: 'Enrollment & Portal Onboarding', detail: 'Receive Student Code, RFID card mapping readiness, and NTA Pulse examination access.' },
  ];

  return (
    <PublicLayout
      pageTitle="Admission Enquiry"
      pageDescription="Apply for admission to Target 360 Institute JEE Main, JEE Advanced, NEET UG, and Foundation batches."
    >
      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-blue-300">Admissions 2026–27</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Admission Enquiry</h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Every submission is recorded directly in our admissions CRM for timely follow-up by our counselling team.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <h2 className="font-display text-2xl font-bold text-slate-950">How Admissions Work</h2>
          <div className="space-y-4">
            {steps.map((s) => (
              <div key={s.step} className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5">
                <span className="font-mono text-xs font-semibold text-blue-700">{s.step}</span>
                <h3 className="font-display text-base font-bold text-slate-950">{s.title}</h3>
                <p className="text-sm text-slate-600">{s.detail}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm text-slate-700 space-y-2">
            <p className="font-semibold text-slate-950 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-700" /> Verified Institutional Policy
            </p>
            <p>
              Fee structures, scholarship slabs, and hostel assistance details are issued directly in writing by the Admissions Desk upon counselling.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-slate-950 mb-5">Student Enquiry Details</h2>
          <AdmissionForm source="admission_form" />
        </div>
      </section>
    </PublicLayout>
  );
}
