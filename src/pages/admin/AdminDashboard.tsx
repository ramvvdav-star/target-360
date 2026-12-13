import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Home,
  BookOpen,
  GraduationCap,
  Award,
  Bell,
  Image as ImageIcon,
  Settings,
  Shield,
  History,
  LogOut,
  Search,
  ExternalLink,
  Menu,
  X,
  CreditCard,
  Library,
} from 'lucide-react';
import { apiRequest, getAuthToken, setAuthToken } from '../../lib/api.ts';
import { useInstitute } from '../../context/InstituteContext.tsx';
import { BrandMark } from '../../components/BrandMark.tsx';
import type { AuthUser } from '../../types/institute.ts';
import { AdminOverviewTab, type OverviewPayload } from './AdminOverviewTab.tsx';
import { AdminEnquiriesTab } from './AdminEnquiriesTab.tsx';
import { AdminHomepagePanel, AdminPagesPanel } from './AdminCmsTab.tsx';
import { AdminCoursesPanel, AdminFacultyPanel, AdminResultsPanel } from './AdminAcademicsTab.tsx';
import { AdminGalleryPanel, AdminNoticesPanel, AdminResourcesPanel } from './AdminMediaNoticesTab.tsx';
import {
  AdminLogsPanel,
  AdminSettingsPanel,
  AdminStudentsIntegrationsPanel,
  AdminUsersPanel,
} from './AdminSystemTab.tsx';

type AdminTabKey =
  | 'overview'
  | 'enquiries'
  | 'homepage'
  | 'pages'
  | 'courses'
  | 'resources'
  | 'faculty'
  | 'results'
  | 'notices'
  | 'gallery'
  | 'students'
  | 'settings'
  | 'users'
  | 'logs';

export function AdminDashboard() {
  const { data: publicData, refresh: refreshPublic } = useInstitute();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    needsBootstrap: boolean;
    passcodeConfigured: boolean;
  } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');

  // Auth form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      const ov = await apiRequest<OverviewPayload>('/api/admin/overview');
      setOverview(ov);
    } catch {
      // user may lack overview permission
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const status = await apiRequest<{ needsBootstrap: boolean; passcodeConfigured: boolean }>('/api/auth/status');
        setAuthStatus(status);
        if (getAuthToken()) {
          const me = await apiRequest<{ user: AuthUser }>('/api/auth/me');
          if (me.user.roleKey !== 'student') {
            setUser(me.user);
          }
        }
      } catch {
        setAuthToken(null);
      } finally {
        setCheckingAuth(false);
      }
    }
    void init();
  }, []);

  useEffect(() => {
    if (user) {
      void loadOverview();
    }
  }, [user, loadOverview]);

  async function handleBootstrap(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/bootstrap', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password }),
      });
      setAuthToken(res.token);
      setUser(res.user);
      setAuthStatus({ needsBootstrap: false, passcodeConfigured: false });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to claim Super Admin account.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, portal: 'admin' }),
      });
      setAuthToken(res.token);
      setUser(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
    setOverview(null);
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  if (!user) {
    const isBootstrap = Boolean(authStatus?.needsBootstrap);
    return (
      <div className="min-h-screen bg-[#0B1528] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <BrandMark name={publicData?.settings.instituteName} logoUrl={publicData?.settings.logoUrl} darkText />
            <h1 className="font-display text-2xl font-bold text-slate-950 pt-2">
              {isBootstrap ? 'First-Run Super Admin Setup' : 'Super Admin & Staff Console'}
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isBootstrap
                ? 'Claim the initial Super Admin account for this Target 360 Institute deployment. This one-time setup locks permanently once claimed.'
                : 'Sign in with your authorized Target 360 staff credentials. Public registration is disabled.'}
            </p>
          </div>

          {authError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800" role="alert">
              {authError}
            </div>
          )}

          <form onSubmit={isBootstrap ? handleBootstrap : handleLogin} className="space-y-4">
            {isBootstrap && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Director / Super Admin Name"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {authStatus?.passcodeConfigured ? 'Staff Email (Optional if using Passcode)' : 'Work Email'}
              </label>
              <input
                type="email"
                required={!authStatus?.passcodeConfigured}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@target360institute.example"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isBootstrap ? 'Create Password (min. 8 characters)' : 'Password or Admin Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={isBootstrap ? 8 : 4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors"
            >
              {authSubmitting
                ? 'Authenticating...'
                : isBootstrap
                ? 'Create Super Admin & Enter Dashboard'
                : 'Sign In to Admin Console'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/" className="hover:text-slate-900 font-medium">
              Back to Public Website
            </Link>
            <Link to="/student" className="hover:text-slate-900 font-medium">
              Student Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { key: AdminTabKey; label: string; perm: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Dashboard Overview', perm: 'dashboard.view', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'enquiries', label: 'Enquiry CRM', perm: 'enquiries.view', icon: <Users className="w-4 h-4" /> },
    { key: 'homepage', label: 'Homepage Builder', perm: 'homepage.manage', icon: <Home className="w-4 h-4" /> },
    { key: 'pages', label: 'Website Pages CMS', perm: 'cms.manage', icon: <FileText className="w-4 h-4" /> },
    { key: 'courses', label: 'Courses & Batches', perm: 'courses.manage', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'resources', label: 'Study Resources', perm: 'courses.manage', icon: <Library className="w-4 h-4" /> },
    { key: 'faculty', label: 'Faculty Profiles', perm: 'faculty.manage', icon: <GraduationCap className="w-4 h-4" /> },
    { key: 'results', label: 'Results & Toppers', perm: 'results.manage', icon: <Award className="w-4 h-4" /> },
    { key: 'notices', label: 'Notices & Alerts', perm: 'notices.manage', icon: <Bell className="w-4 h-4" /> },
    { key: 'gallery', label: 'Gallery Manager', perm: 'gallery.manage', icon: <ImageIcon className="w-4 h-4" /> },
    { key: 'students', label: 'Students, RFID & NTA Pulse', perm: 'students.manage', icon: <CreditCard className="w-4 h-4" /> },
    { key: 'settings', label: 'Website & SEO Settings', perm: 'settings.manage', icon: <Settings className="w-4 h-4" /> },
    { key: 'users', label: 'Users & Permissions', perm: 'users.manage', icon: <Shield className="w-4 h-4" /> },
    { key: 'logs', label: 'Activity Logs', perm: 'logs.view', icon: <History className="w-4 h-4" /> },
  ];

  const allowedNav = navItems.filter(
    (item) =>
      (user.roleKey === 'super_admin' || user.permissions.includes(item.perm)) &&
      (!navSearch || item.label.toLowerCase().includes(navSearch.toLowerCase()))
  );

  const currentTitle = navItems.find((n) => n.key === activeTab)?.label || 'Admin Console';

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0B1528] text-slate-200 flex flex-col border-r border-slate-800 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <BrandMark name="TARGET 360 CMS" darkText={false} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {allowedNav.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2 text-xs">
          <p className="font-semibold text-white truncate">{user.fullName}</p>
          <p className="font-mono text-[11px] text-blue-300 truncate">{user.roleKey}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="truncate">
              <p className="text-[11px] text-slate-500">Admin Console / {currentTitle}</p>
              <h1 className="font-display text-base sm:text-lg font-bold text-slate-950 truncate">{currentTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:block relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Jump to module..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs w-44 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Bell className="w-3.5 h-3.5" />
                <span className="font-mono">{overview?.kpis.newEnquiries ?? 0}</span>
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white shadow-xl p-4 space-y-2 z-50 text-xs">
                  <p className="font-semibold text-slate-950">Admission &amp; System Summary</p>
                  <p className="text-slate-600">
                    New enquiries awaiting review: <strong className="font-mono">{overview?.kpis.newEnquiries ?? 0}</strong>
                  </p>
                  <p className="text-slate-600">
                    Pending follow-ups: <strong className="font-mono">{overview?.kpis.pendingFollowups ?? 0}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('enquiries');
                      setNotifOpen(false);
                    }}
                    className="w-full py-1.5 rounded-lg bg-blue-700 text-white font-semibold"
                  >
                    Open Enquiry CRM
                  </button>
                </div>
              )}
            </div>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold whitespace-nowrap"
            >
              View Site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && <AdminOverviewTab overview={overview} />}
          {activeTab === 'enquiries' && <AdminEnquiriesTab onRefreshOverview={loadOverview} />}
          {activeTab === 'homepage' && <AdminHomepagePanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'pages' && <AdminPagesPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'courses' && <AdminCoursesPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'resources' && <AdminResourcesPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'faculty' && <AdminFacultyPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'results' && <AdminResultsPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'notices' && <AdminNoticesPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'gallery' && <AdminGalleryPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'students' && <AdminStudentsIntegrationsPanel />}
          {activeTab === 'settings' && <AdminSettingsPanel onPublicRefresh={refreshPublic} />}
          {activeTab === 'users' && <AdminUsersPanel />}
          {activeTab === 'logs' && <AdminLogsPanel />}
        </main>
      </div>
    </div>
  );
}
