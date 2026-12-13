import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout.tsx';
import { CampusMap } from '../components/CampusMap.tsx';
import { AdmissionForm } from '../components/AdmissionForm.tsx';
import { useInstitute } from '../context/InstituteContext.tsx';

export function ContactPage() {
  const { data } = useInstitute();
  const settings = data?.settings;
  const whatsappClean = (settings?.whatsappNumber || '919800036000').replace(/[^0-9]/g, '');

  return (
    <PublicLayout
      pageTitle="Contact Us"
      pageDescription="Visit Target 360 Institute campus, check office timings, view Google Map directions, or message our admissions team."
    >
      <section className="bg-[#0B1528] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-blue-300">Campus &amp; Helpdesk</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Contact Us</h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Connect with our academic counsellors by phone, WhatsApp, email, or in person at our campus.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
            <MapPin className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-base font-bold text-slate-950">Campus Address</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{settings?.address}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
            <Phone className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-base font-bold text-slate-950">Phone Numbers</h2>
            <div className="space-y-1 text-sm text-slate-600 tabular-nums">
              {(settings?.phones || []).map((ph, idx) => (
                <p key={idx}>{ph}</p>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
            <Mail className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-base font-bold text-slate-950">Email Addresses</h2>
            <div className="space-y-1 text-sm text-slate-600">
              {(settings?.emails || []).map((em, idx) => (
                <a key={idx} href={`mailto:${em}`} className="block hover:text-blue-700 truncate">
                  {em}
                </a>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <Clock className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-base font-bold text-slate-950">Office Timings</h2>
            <p className="text-sm text-slate-600">{settings?.officeTimings}</p>
            <a
              href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent('Hello Target 360 Institute, I have an enquiry.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Enquiry
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-slate-950">Campus Location</h2>
            <CampusMap
              lat={settings?.mapLat || 28.6139}
              lng={settings?.mapLng || 77.209}
              label={settings?.mapPlaceLabel || 'Target 360 Institute'}
              address={settings?.address || ''}
            />
          </div>
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-slate-950">Send Us a Message</h2>
            <AdmissionForm source="contact_form" compact />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
