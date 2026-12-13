import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { data } = useInstitute();
  const settings = data?.settings;

  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms & Conditions';
  const content = isPrivacy
    ? settings?.privacyPolicyText ||
      'Target 360 Institute collects student and parent details solely for academic counselling, batch admissions, RFID attendance alerts, and examination analytics. All text is editable via Website Settings.'
    : settings?.termsText ||
      'Admission to Target 360 Institute programs is governed by official batch enrollment terms issued at the Academic Counselling Desk. All text is editable via Website Settings.';

  return (
    <PublicLayout pageTitle={title} pageDescription={`${title} for Target 360 Institute.`}>
      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p className="text-xs font-semibold text-blue-300">Institutional Governance</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
        </div>
      </section>

      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">{content}</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold text-blue-700">
          <Link to="/" className="hover:underline">Back to Home</Link>
          <Link to="/contact" className="hover:underline">Contact Admissions Desk</Link>
        </div>
      </section>
    </PublicLayout>
  );
}
