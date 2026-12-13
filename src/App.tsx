import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { InstituteProvider } from './context/InstituteContext.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { CoursesPage } from './pages/CoursesPage.tsx';
import { CourseDetailPage } from './pages/CourseDetailPage.tsx';
import { FacultyPage } from './pages/FacultyPage.tsx';
import { FacultyDetailPage } from './pages/FacultyDetailPage.tsx';
import { ResultsPage } from './pages/ResultsPage.tsx';
import { GalleryPage } from './pages/GalleryPage.tsx';
import { NoticesPage } from './pages/NoticesPage.tsx';
import { StudyResourcesPage } from './pages/StudyResourcesPage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdmissionsPage } from './pages/AdmissionsPage.tsx';
import { CustomCmsPage } from './pages/CustomCmsPage.tsx';
import { StudentPortalPage } from './pages/StudentPortalPage.tsx';
import { AdminDashboard } from './pages/admin/AdminDashboard.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  return (
    <InstituteProvider>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
          <Route path="/faculty" element={<FacultyPage />} />
          <Route path="/faculty/:slug" element={<FacultyDetailPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/study-resources" element={<StudyResourcesPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/notices" element={<NoticesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admissions" element={<AdmissionsPage />} />
          <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="/p/:slug" element={<CustomCmsPage />} />
          <Route path="/student" element={<StudentPortalPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </InstituteProvider>
  );
}
