import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout.tsx';

export function NotFoundPage() {
  return (
    <PublicLayout pageTitle="404 Not Found">
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <p className="font-mono text-sm font-semibold text-blue-700">404</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950">Page Not Found</h1>
        <p className="text-slate-600 text-sm sm:text-base">
          The page you requested could not be found or has been moved.
        </p>
        <div className="pt-2 flex items-center justify-center gap-4">
          <Link to="/" className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold">
            Back to Homepage
          </Link>
          <Link to="/courses" className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold">
            Explore Courses
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
