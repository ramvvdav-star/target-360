import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { db, getIntegrationReadiness, logActivity } from './db.ts';
import {
  ALL_PERMISSIONS,
  ROLE_DEFAULT_PERMISSIONS,
  checkRateLimit,
  getEffectivePermissions,
  hashPassword,
  resolveSafeUploadPath,
  safeTimingEqual,
  sanitizeText,
  sanitizeUrl,
  verifyPassword,
} from './security.ts';
import type { AuthUser, RoleKey } from '../src/types/institute.ts';

interface AuthedRequest extends Request {
  user?: AuthUser;
}

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.ip || 'unknown';
}

function loadUserByToken(token: string): AuthUser | null {
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.full_name, u.role_key, u.custom_permissions_json, u.is_suspended, u.student_code, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as
    | {
        id: string;
        email: string;
        full_name: string;
        role_key: RoleKey;
        custom_permissions_json: string;
        is_suspended: number;
        student_code: string | null;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  if (row.is_suspended) return null;

  const customPerms = parseJson<string[]>(row.custom_permissions_json, []);
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    roleKey: row.role_key,
    permissions: getEffectivePermissions(row.role_key, customPerms),
    isSuspended: Boolean(row.is_suspended),
    studentCode: row.student_code,
  };
}

function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7);
  db.prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(
    token,
    userId,
    expires.toISOString(),
    now.toISOString()
  );
  return token;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const user = loadUserByToken(token);
  if (!user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.user = user;
  next();
}

function requirePermission(permission: string) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (req.user.roleKey === 'student') {
      res.status(403).json({ error: 'Administrator access required' });
      return;
    }
    if (req.user.roleKey === 'super_admin' || req.user.permissions.includes(permission)) {
      next();
      return;
    }
    res.status(403).json({ error: `Missing permission: ${permission}` });
  };
}

function mapCourse(row: Record<string, unknown>) {
  const batches = db
    .prepare('SELECT * FROM batches WHERE course_id = ? ORDER BY start_date ASC')
    .all(row.id as string) as Record<string, unknown>[];
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    tagline: row.tagline,
    description: row.description,
    duration: row.duration,
    eligibility: row.eligibility,
    subjects: parseJson<string[]>(row.subjects_json, []),
    curriculum: parseJson<{ module: string; topics: string[] }[]>(row.curriculum_json, []),
    features: parseJson<string[]>(row.features_json, []),
    objectives: parseJson<string[]>(row.objectives_json, []),
    methodology: String(row.methodology || ''),
    academicSchedule: String(row.academic_schedule || ''),
    assessmentMethodology: String(row.assessment_methodology || ''),
    faqs: parseJson<{ q: string; a: string }[]>(row.faqs_json, []),
    facultyIds: parseJson<string[]>(row.faculty_ids_json, []),
    imageUrl: row.image_url,
    isPublished: Boolean(row.is_published),
    isFeatured: Boolean(row.is_featured),
    displayOrder: row.display_order,
    batches: batches.map((b) => ({
      id: b.id,
      courseId: b.course_id,
      name: b.name,
      targetYear: b.target_year,
      schedule: b.schedule,
      mode: b.mode,
      startDate: b.start_date,
      capacity: b.capacity,
      status: b.status,
    })),
  };
}

function mapSettings(row: Record<string, unknown>) {
  return {
    instituteName: row.institute_name,
    tagline: row.tagline,
    logoUrl: row.logo_url,
    faviconUrl: row.favicon_url,
    address: row.address,
    mapLat: row.map_lat,
    mapLng: row.map_lng,
    mapPlaceLabel: row.map_place_label,
    phones: parseJson<string[]>(row.phones_json, []),
    emails: parseJson<string[]>(row.emails_json, []),
    whatsappNumber: row.whatsapp_number,
    officeTimings: row.office_timings,
    socialLinks: parseJson<Record<string, string>>(row.social_links_json, {}),
    themePrimary: row.theme_primary,
    themeAccent: row.theme_accent,
    footerText: row.footer_text,
    robotsTxt: row.robots_txt,
    sitemapEnabled: Boolean(row.sitemap_enabled),
    ntaPulseUrl: String(row.nta_pulse_url || '/student'),
    promoBannerEnabled: Boolean(row.promo_banner_enabled),
    promoBannerText: String(row.promo_banner_text || ''),
    promoBannerCtaLabel: String(row.promo_banner_cta_label || ''),
    promoBannerCtaHref: String(row.promo_banner_cta_href || '/admissions'),
    privacyPolicyText: String(row.privacy_policy_text || ''),
    termsText: String(row.terms_text || ''),
  };
}

function csvSafeCell(value: unknown): string {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function createApiRouter() {
  const router = express.Router();

  // ---------------- AUTHENTICATION ----------------
  router.get('/auth/status', (_req, res) => {
    const superAdminCount = (
      db.prepare("SELECT COUNT(*) as c FROM users WHERE role_key = 'super_admin'").get() as { c: number }
    ).c;
    const passcodeConfigured = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());
    res.json({
      needsBootstrap: superAdminCount === 0 && !passcodeConfigured,
      passcodeConfigured,
      superAdminCount,
    });
  });

  router.post('/auth/bootstrap', (req, res) => {
    const passcodeConfigured = Boolean(process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim());
    const existingSuperAdmin = (
      db.prepare("SELECT COUNT(*) as c FROM users WHERE role_key = 'super_admin'").get() as { c: number }
    ).c;

    if (passcodeConfigured || existingSuperAdmin > 0) {
      res.status(403).json({ error: 'Bootstrap setup is already completed or locked by environment configuration.' });
      return;
    }

    const fullName = sanitizeText(req.body?.fullName, 120);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!fullName || !email.includes('@') || password.length < 8) {
      res.status(400).json({ error: 'Provide a valid full name, email, and a password of at least 8 characters.' });
      return;
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, email, full_name, role_key, custom_permissions_json, password_hash, is_suspended, created_at, updated_at)
      VALUES (?, ?, ?, 'super_admin', '[]', ?, 0, ?, ?)
    `).run(id, email, fullName, hashPassword(password), now, now);

    const token = createSession(id);
    logActivity({
      actorEmail: email,
      actorRole: 'super_admin',
      action: 'BOOTSTRAP_SUPER_ADMIN',
      entityType: 'users',
      entityId: id,
      details: 'Claimed initial Super Admin account',
      ipAddress: getClientIp(req),
    });

    res.json({
      token,
      user: {
        id,
        email,
        fullName,
        roleKey: 'super_admin',
        permissions: [...ALL_PERMISSIONS],
        isSuspended: false,
      },
    });
  });

  router.post('/auth/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait one minute.' });
      return;
    }

    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const portal = req.body?.portal === 'student' ? 'student' : 'admin';

    const envPasscode = process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim();
    if (portal === 'admin' && envPasscode && password && safeTimingEqual(password, envPasscode)) {
      let adminUser = db
        .prepare("SELECT * FROM users WHERE role_key = 'super_admin' LIMIT 1")
        .get() as Record<string, unknown> | undefined;
      const now = new Date().toISOString();
      if (!adminUser) {
        const id = crypto.randomUUID();
        const fallbackEmail = email && email.includes('@') ? email : 'admin@target360institute.local';
        db.prepare(`
          INSERT INTO users (id, email, full_name, role_key, custom_permissions_json, password_hash, is_suspended, last_login_at, created_at, updated_at)
          VALUES (?, ?, 'Super Administrator', 'super_admin', '[]', ?, 0, ?, ?, ?)
        `).run(id, fallbackEmail, hashPassword(password), now, now, now);
        adminUser = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown>;
      }
      const token = createSession(adminUser.id as string);
      logActivity({
        actorEmail: adminUser.email as string,
        actorRole: 'super_admin',
        action: 'LOGIN',
        entityType: 'auth',
        details: 'Admin login via configured passcode',
        ipAddress: ip,
      });
      res.json({
        token,
        user: {
          id: adminUser.id,
          email: adminUser.email,
          fullName: adminUser.full_name,
          roleKey: 'super_admin',
          permissions: [...ALL_PERMISSIONS],
          isSuspended: false,
        },
      });
      return;
    }

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
      | {
          id: string;
          email: string;
          full_name: string;
          role_key: RoleKey;
          custom_permissions_json: string;
          password_hash: string;
          is_suspended: number;
          student_code: string | null;
        }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    if (row.is_suspended) {
      res.status(403).json({ error: 'This account has been suspended. Contact the Super Admin.' });
      return;
    }

    if (portal === 'admin' && row.role_key === 'student') {
      res.status(403).json({ error: 'Student accounts cannot access the Admin Console.' });
      return;
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, row.id);
    const token = createSession(row.id);

    if (row.role_key !== 'student') {
      logActivity({
        actorEmail: row.email,
        actorRole: row.role_key,
        action: 'LOGIN',
        entityType: 'auth',
        details: `Signed in as ${row.role_key}`,
        ipAddress: ip,
      });
    }

    const customPerms = parseJson<string[]>(row.custom_permissions_json, []);
    res.json({
      token,
      user: {
        id: row.id,
        email: row.email,
        fullName: row.full_name,
        roleKey: row.role_key,
        permissions: getEffectivePermissions(row.role_key, customPerms),
        isSuspended: false,
        studentCode: row.student_code,
      },
    });
  });

  router.get('/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.user });
  });

  router.post('/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    }
    res.json({ ok: true });
  });

  router.post('/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as
      | { password_hash: string }
      | undefined;
    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      hashPassword(newPassword),
      new Date().toISOString(),
      req.user!.id
    );
    res.json({ ok: true });
  });

  // ---------------- PUBLIC WEBSITE ----------------
  router.get('/public/bootstrap', (_req, res) => {
    const settingsRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
    const homepageRows = db
      .prepare('SELECT * FROM homepage_sections WHERE is_enabled = 1 ORDER BY sort_order ASC')
      .all() as Record<string, unknown>[];
    const courseRows = db
      .prepare('SELECT * FROM courses WHERE is_published = 1 ORDER BY display_order ASC')
      .all() as Record<string, unknown>[];
    const facultyRows = db
      .prepare('SELECT * FROM faculty WHERE is_published = 1 ORDER BY display_order ASC')
      .all() as Record<string, unknown>[];
    const achRows = db
      .prepare('SELECT * FROM achievements WHERE is_published = 1 ORDER BY academic_year DESC, created_at DESC')
      .all() as Record<string, unknown>[];
    const testRows = db
      .prepare('SELECT * FROM testimonials WHERE is_published = 1 ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    const nowIso = new Date().toISOString();
    const noticeRows = db
      .prepare(
        "SELECT * FROM notices WHERE (status = 'published' OR (status = 'scheduled' AND publish_date <= ?)) ORDER BY is_important DESC, publish_date DESC"
      )
      .all(nowIso) as Record<string, unknown>[];
    const albumRows = db
      .prepare('SELECT * FROM gallery_albums WHERE is_published = 1 ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    const pageRows = db
      .prepare(
        "SELECT id, slug, title, subtitle, seo_title, seo_description FROM pages WHERE status = 'published' OR (status = 'scheduled' AND publish_at <= ?)"
      )
      .all(nowIso) as Record<string, unknown>[];
    const resourceRows = db
      .prepare('SELECT * FROM study_resources WHERE is_published = 1 ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];

    res.json({
      settings: mapSettings(settingsRow),
      homepageSections: homepageRows.map((h) => ({
        id: h.id,
        sectionKey: h.section_key,
        title: h.title,
        isEnabled: Boolean(h.is_enabled),
        sortOrder: h.sort_order,
        config: parseJson<Record<string, unknown>>(h.config_json, {}),
      })),
      courses: courseRows.map(mapCourse),
      faculty: facultyRows.map((f) => ({
        id: f.id,
        slug: f.slug,
        name: f.name,
        designation: f.designation,
        qualifications: f.qualifications,
        subjects: parseJson<string[]>(f.subjects_json, []),
        experienceYears: f.experience_years,
        bio: f.bio,
        photoUrl: f.photo_url,
        isFeatured: Boolean(f.is_featured),
        isPublished: Boolean(f.is_published),
        displayOrder: f.display_order,
      })),
      achievements: achRows.map((a) => ({
        id: a.id,
        studentName: a.student_name,
        examName: a.exam_name,
        rankOrScore: a.rank_or_score,
        academicYear: a.academic_year,
        courseName: a.course_name,
        testimonial: a.testimonial,
        photoUrl: a.photo_url,
        isFeatured: Boolean(a.is_featured),
        isPublished: Boolean(a.is_published),
      })),
      testimonials: testRows.map((t) => ({
        id: t.id,
        studentName: t.student_name,
        batchLabel: t.batch_label,
        outcome: t.outcome,
        quote: t.quote,
        photoUrl: t.photo_url,
        isPublished: Boolean(t.is_published),
      })),
      notices: noticeRows.map((n) => ({
        id: n.id,
        title: n.title,
        category: n.category,
        summary: n.summary,
        content: n.content,
        attachmentUrl: n.attachment_url,
        isImportant: Boolean(n.is_important),
        showOnHomepage: Boolean(n.show_on_homepage),
        publishDate: n.publish_date,
        status: n.status,
      })),
      gallery: albumRows.map((alb) => {
        const media = db
          .prepare('SELECT * FROM gallery_media WHERE album_id = ? ORDER BY sort_order ASC')
          .all(alb.id as string) as Record<string, unknown>[];
        return {
          id: alb.id,
          title: alb.title,
          category: alb.category,
          description: alb.description,
          coverUrl: alb.cover_url,
          isPublished: Boolean(alb.is_published),
          media: media.map((m) => ({
            id: m.id,
            albumId: m.album_id,
            mediaType: m.media_type,
            url: m.url,
            caption: m.caption,
            sortOrder: m.sort_order,
          })),
        };
      }),
      publishedPages: pageRows.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        seoTitle: p.seo_title,
        seoDescription: p.seo_description,
      })),
      studyResources: resourceRows.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        examTrack: r.exam_track,
        description: r.description,
        resourceType: r.resource_type,
        resourceUrl: r.resource_url,
        isPublished: Boolean(r.is_published),
        createdAt: r.created_at,
      })),
    });
  });

  router.get('/public/pages/:slug', (req: AuthedRequest, res) => {
    const slug = sanitizeText(req.params.slug, 100).toLowerCase();
    const row = db.prepare('SELECT * FROM pages WHERE slug = ?').get(slug) as
      | Record<string, unknown>
      | undefined;
    if (!row) {
      res.status(404).json({ error: 'Page not found' });
      return;
    }

    const isPreview = req.query.preview === '1';
    if (isPreview) {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const user = loadUserByToken(token);
      if (!user || user.roleKey === 'student') {
        res.status(403).json({ error: 'Preview requires authenticated staff session' });
        return;
      }
    } else {
      const nowIso = new Date().toISOString();
      const isLive =
        row.status === 'published' ||
        (row.status === 'scheduled' && typeof row.publish_at === 'string' && row.publish_at <= nowIso);
      if (!isLive) {
        res.status(404).json({ error: 'Page not published' });
        return;
      }
    }

    res.json({
      id: row.id,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle,
      heroImage: row.hero_image,
      sections: parseJson(row.sections_json, []),
      status: row.status,
      publishAt: row.publish_at,
      seoTitle: row.seo_title,
      seoDescription: row.seo_description,
      seoKeywords: row.seo_keywords,
      canonicalUrl: row.canonical_url,
      ogImage: row.og_image,
      noIndex: Boolean(row.no_index),
      updatedAt: row.updated_at,
    });
  });

  router.post('/public/track', (req, res) => {
    const pagePath = sanitizeText(req.body?.path, 200) || '/';
    const visitDate = new Date().toISOString().slice(0, 10);
    db.prepare(`
      INSERT INTO visitor_analytics (visit_date, page_path, views_count)
      VALUES (?, ?, 1)
      ON CONFLICT(visit_date, page_path) DO UPDATE SET views_count = views_count + 1
    `).run(visitDate, pagePath);
    res.json({ ok: true });
  });

  router.post('/public/enquiries', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`enquiry:${ip}`, 10, 10 * 60_000)) {
      res.status(429).json({ error: 'Submission limit reached. Please try again in a few minutes.' });
      return;
    }

    const studentName = sanitizeText(req.body?.studentName, 140);
    const parentName = sanitizeText(req.body?.parentName, 140);
    const phone = sanitizeText(req.body?.phone, 40);
    const email = sanitizeText(req.body?.email, 160);
    const courseInterested = sanitizeText(req.body?.courseInterested, 160) || 'General Counselling';
    const currentClass = sanitizeText(req.body?.currentClass, 60);
    const preferredBatch = sanitizeText(req.body?.preferredBatch, 100);
    const message = sanitizeText(req.body?.message, 2000);
    const source = req.body?.source === 'contact_form' ? 'contact_form' : 'admission_form';

    if (!studentName || phone.length < 7 || !email.includes('@')) {
      res.status(400).json({ error: 'Please provide a valid student name, phone number, and email address.' });
      return;
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO enquiries (id, student_name, parent_name, phone, email, course_interested, current_class, preferred_batch, message, source, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)
    `).run(id, studentName, parentName, phone, email, courseInterested, currentClass, preferredBatch, message, source, now, now);

    res.status(201).json({
      id,
      referenceCode: `T360-${id.slice(0, 8).toUpperCase()}`,
      message: 'Enquiry received. Our Academic Counselling team will reach out shortly.',
    });
  });

  // ---------------- ADMIN OVERVIEW ----------------
  router.get('/admin/overview', requireAuth, requirePermission('dashboard.view'), (_req, res) => {
    const totalEnquiries = (db.prepare('SELECT COUNT(*) as c FROM enquiries').get() as { c: number }).c;
    const newEnquiries = (db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'").get() as { c: number }).c;
    const pendingFollowups = (
      db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status IN ('Follow-up Required', 'Contacted', 'Interested')").get() as { c: number }
    ).c;
    const totalStudents = (db.prepare('SELECT COUNT(*) as c FROM students').get() as { c: number }).c;
    const activeCourses = (db.prepare('SELECT COUNT(*) as c FROM courses WHERE is_published = 1').get() as { c: number }).c;
    const activeBatches = (db.prepare("SELECT COUNT(*) as c FROM batches WHERE status IN ('Open', 'Fast Filling')").get() as { c: number }).c;
    const totalFaculty = (db.prepare('SELECT COUNT(*) as c FROM faculty WHERE is_published = 1').get() as { c: number }).c;
    const publishedNotices = (db.prepare("SELECT COUNT(*) as c FROM notices WHERE status = 'published'").get() as { c: number }).c;

    const statusBreakdown = db
      .prepare('SELECT status as name, COUNT(*) as value FROM enquiries GROUP BY status')
      .all() as { name: string; value: number }[];

    const courseBreakdown = db
      .prepare('SELECT course_interested as course, COUNT(*) as count FROM enquiries GROUP BY course_interested ORDER BY count DESC LIMIT 6')
      .all() as { course: string; count: number }[];

    const visitorTrend = db
      .prepare('SELECT visit_date as date, SUM(views_count) as views FROM visitor_analytics GROUP BY visit_date ORDER BY visit_date DESC LIMIT 14')
      .all() as { date: string; views: number }[];

    const recentLogs = db
      .prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 12')
      .all() as Record<string, unknown>[];

    res.json({
      kpis: {
        totalEnquiries,
        newEnquiries,
        pendingFollowups,
        totalStudents,
        activeCourses,
        activeBatches,
        totalFaculty,
        publishedNotices,
      },
      statusBreakdown,
      courseBreakdown,
      visitorTrend: visitorTrend.reverse(),
      recentLogs: recentLogs.map((l) => ({
        id: l.id,
        actorEmail: l.actor_email,
        actorRole: l.actor_role,
        action: l.action,
        entityType: l.entity_type,
        entityId: l.entity_id,
        details: l.details,
        ipAddress: l.ip_address,
        createdAt: l.created_at,
      })),
      integrationReadiness: getIntegrationReadiness(),
    });
  });

  // ---------------- FILE UPLOAD ----------------
  router.post('/admin/upload', requireAuth, (req: AuthedRequest, res) => {
    const filename = sanitizeText(req.body?.filename, 120);
    const mimeType = sanitizeText(req.body?.mimeType, 80);
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';

    const allowedTypes: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/svg+xml': '.svg',
      'application/pdf': '.pdf',
    };

    const ext = allowedTypes[mimeType];
    if (!ext || !dataBase64) {
      res.status(400).json({ error: 'Only JPG, PNG, WebP, SVG, or PDF uploads are permitted.' });
      return;
    }

    const base64Clean = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'File must be between 1 byte and 5 MB.' });
      return;
    }

    const baseSafe = path
      .basename(filename || 'asset', path.extname(filename || ''))
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const finalName = `${baseSafe || 'upload'}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
    const targetPath = resolveSafeUploadPath(UPLOADS_DIR, finalName);
    if (!targetPath) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    const url = `/uploads/${finalName}`;
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPLOAD_MEDIA',
      entityType: 'uploads',
      entityId: finalName,
      details: `Uploaded ${mimeType} (${Math.round(buffer.length / 1024)} KB)`,
      ipAddress: getClientIp(req),
    });

    res.status(201).json({ url, filename: finalName });
  });

  // ---------------- CMS PAGES ----------------
  router.get('/admin/pages', requireAuth, requirePermission('cms.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM pages ORDER BY updated_at DESC').all() as Record<string, unknown>[];
    res.json(
      rows.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        heroImage: p.hero_image,
        sections: parseJson(p.sections_json, []),
        status: p.status,
        publishAt: p.publish_at,
        seoTitle: p.seo_title,
        seoDescription: p.seo_description,
        seoKeywords: p.seo_keywords,
        canonicalUrl: p.canonical_url,
        ogImage: p.og_image,
        noIndex: Boolean(p.no_index),
        updatedAt: p.updated_at,
      }))
    );
  });

  router.post('/admin/pages', requireAuth, requirePermission('cms.manage'), (req: AuthedRequest, res) => {
    const title = sanitizeText(req.body?.title, 180);
    const rawSlug = sanitizeText(req.body?.slug, 100) || title;
    const slug = rawSlug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
    if (!title || !slug) {
      res.status(400).json({ error: 'Title and valid slug are required.' });
      return;
    }
    const existing = db.prepare('SELECT id FROM pages WHERE slug = ?').get(slug);
    if (existing) {
      res.status(409).json({ error: 'A page with this URL slug already exists.' });
      return;
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO pages (id, slug, title, subtitle, hero_image, sections_json, status, publish_at, seo_title, seo_description, seo_keywords, canonical_url, og_image, no_index, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      slug,
      title,
      sanitizeText(req.body?.subtitle, 400),
      sanitizeUrl(req.body?.heroImage),
      JSON.stringify(Array.isArray(req.body?.sections) ? req.body.sections : []),
      ['published', 'draft', 'scheduled'].includes(req.body?.status) ? req.body.status : 'draft',
      sanitizeText(req.body?.publishAt, 60) || null,
      sanitizeText(req.body?.seoTitle, 160) || title,
      sanitizeText(req.body?.seoDescription, 320),
      sanitizeText(req.body?.seoKeywords, 300),
      sanitizeUrl(req.body?.canonicalUrl),
      sanitizeUrl(req.body?.ogImage),
      req.body?.noIndex ? 1 : 0,
      now
    );

    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_PAGE',
      entityType: 'pages',
      entityId: id,
      details: `Created page /p/${slug}`,
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id, slug });
  });

  router.put('/admin/pages/:id', requireAuth, requirePermission('cms.manage'), (req: AuthedRequest, res) => {
    const id = req.params.id;
    const title = sanitizeText(req.body?.title, 180);
    const slug = sanitizeText(req.body?.slug, 100).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
    if (!title || !slug) {
      res.status(400).json({ error: 'Title and slug are required.' });
      return;
    }
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE pages SET
        slug = ?, title = ?, subtitle = ?, hero_image = ?, sections_json = ?,
        status = ?, publish_at = ?, seo_title = ?, seo_description = ?,
        seo_keywords = ?, canonical_url = ?, og_image = ?, no_index = ?, updated_at = ?
      WHERE id = ?
    `).run(
      slug,
      title,
      sanitizeText(req.body?.subtitle, 400),
      sanitizeUrl(req.body?.heroImage),
      JSON.stringify(Array.isArray(req.body?.sections) ? req.body.sections : []),
      ['published', 'draft', 'scheduled'].includes(req.body?.status) ? req.body.status : 'draft',
      sanitizeText(req.body?.publishAt, 60) || null,
      sanitizeText(req.body?.seoTitle, 160),
      sanitizeText(req.body?.seoDescription, 320),
      sanitizeText(req.body?.seoKeywords, 300),
      sanitizeUrl(req.body?.canonicalUrl),
      sanitizeUrl(req.body?.ogImage),
      req.body?.noIndex ? 1 : 0,
      now,
      id
    );

    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPDATE_PAGE',
      entityType: 'pages',
      entityId: id,
      details: `Updated page /p/${slug} (${req.body?.status})`,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.delete('/admin/pages/:id', requireAuth, requirePermission('cms.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM pages WHERE id = ?').run(req.params.id);
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'DELETE_PAGE',
      entityType: 'pages',
      entityId: req.params.id,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  // ---------------- HOMEPAGE SECTIONS ----------------
  router.get('/admin/homepage', requireAuth, requirePermission('homepage.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM homepage_sections ORDER BY sort_order ASC').all() as Record<string, unknown>[];
    res.json(
      rows.map((h) => ({
        id: h.id,
        sectionKey: h.section_key,
        title: h.title,
        isEnabled: Boolean(h.is_enabled),
        sortOrder: h.sort_order,
        config: parseJson<Record<string, unknown>>(h.config_json, {}),
      }))
    );
  });

  router.put('/admin/homepage/:id', requireAuth, requirePermission('homepage.manage'), (req: AuthedRequest, res) => {
    const now = new Date().toISOString();
    db.prepare(`
      UPDATE homepage_sections SET title = ?, is_enabled = ?, config_json = ?, updated_at = ?
      WHERE id = ?
    `).run(
      sanitizeText(req.body?.title, 120),
      req.body?.isEnabled ? 1 : 0,
      JSON.stringify(req.body?.config && typeof req.body.config === 'object' ? req.body.config : {}),
      now,
      req.params.id
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPDATE_HOMEPAGE_SECTION',
      entityType: 'homepage_sections',
      entityId: req.params.id,
      details: `Updated ${sanitizeText(req.body?.title, 120)}`,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.post('/admin/homepage/reorder', requireAuth, requirePermission('homepage.manage'), (req: AuthedRequest, res) => {
    const orderedIds = Array.isArray(req.body?.orderedIds) ? (req.body.orderedIds as string[]) : [];
    const stmt = db.prepare('UPDATE homepage_sections SET sort_order = ? WHERE id = ?');
    orderedIds.forEach((id, idx) => stmt.run(idx + 1, id));
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'REORDER_HOMEPAGE',
      entityType: 'homepage_sections',
      details: 'Reordered homepage sections',
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  // ---------------- COURSES & BATCHES ----------------
  router.get('/admin/courses', requireAuth, requirePermission('courses.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM courses ORDER BY display_order ASC').all() as Record<string, unknown>[];
    res.json(rows.map(mapCourse));
  });

  router.post('/admin/courses', requireAuth, requirePermission('courses.manage'), (req: AuthedRequest, res) => {
    const title = sanitizeText(req.body?.title, 160);
    const slug = (sanitizeText(req.body?.slug, 100) || title)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!title || !slug) {
      res.status(400).json({ error: 'Course title and slug are required.' });
      return;
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO courses (
        id, slug, title, category, tagline, description, duration, eligibility,
        subjects_json, curriculum_json, features_json, objectives_json, methodology,
        academic_schedule, assessment_methodology, faqs_json, faculty_ids_json,
        image_url, is_published, is_featured, display_order, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      slug,
      title,
      sanitizeText(req.body?.category, 80) || 'Engineering',
      sanitizeText(req.body?.tagline, 240),
      sanitizeText(req.body?.description, 3000),
      sanitizeText(req.body?.duration, 100),
      sanitizeText(req.body?.eligibility, 200),
      JSON.stringify(Array.isArray(req.body?.subjects) ? req.body.subjects : []),
      JSON.stringify(Array.isArray(req.body?.curriculum) ? req.body.curriculum : []),
      JSON.stringify(Array.isArray(req.body?.features) ? req.body.features : []),
      JSON.stringify(Array.isArray(req.body?.objectives) ? req.body.objectives : []),
      sanitizeText(req.body?.methodology, 3000),
      sanitizeText(req.body?.academicSchedule, 2000),
      sanitizeText(req.body?.assessmentMethodology, 2000),
      JSON.stringify(Array.isArray(req.body?.faqs) ? req.body.faqs : []),
      JSON.stringify(Array.isArray(req.body?.facultyIds) ? req.body.facultyIds : []),
      sanitizeUrl(req.body?.imageUrl),
      req.body?.isPublished ? 1 : 0,
      req.body?.isFeatured ? 1 : 0,
      Number(req.body?.displayOrder) || 10,
      now
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_COURSE',
      entityType: 'courses',
      entityId: id,
      details: title,
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id, slug });
  });

  router.put('/admin/courses/:id', requireAuth, requirePermission('courses.manage'), (req: AuthedRequest, res) => {
    const title = sanitizeText(req.body?.title, 160);
    const slug = sanitizeText(req.body?.slug, 100).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
    if (!title || !slug) {
      res.status(400).json({ error: 'Course title and slug are required.' });
      return;
    }
    db.prepare(`
      UPDATE courses SET
        slug = ?, title = ?, category = ?, tagline = ?, description = ?,
        duration = ?, eligibility = ?, subjects_json = ?, curriculum_json = ?,
        features_json = ?, objectives_json = ?, methodology = ?,
        academic_schedule = ?, assessment_methodology = ?, faqs_json = ?,
        faculty_ids_json = ?, image_url = ?, is_published = ?, is_featured = ?,
        display_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      slug,
      title,
      sanitizeText(req.body?.category, 80),
      sanitizeText(req.body?.tagline, 240),
      sanitizeText(req.body?.description, 3000),
      sanitizeText(req.body?.duration, 100),
      sanitizeText(req.body?.eligibility, 200),
      JSON.stringify(Array.isArray(req.body?.subjects) ? req.body.subjects : []),
      JSON.stringify(Array.isArray(req.body?.curriculum) ? req.body.curriculum : []),
      JSON.stringify(Array.isArray(req.body?.features) ? req.body.features : []),
      JSON.stringify(Array.isArray(req.body?.objectives) ? req.body.objectives : []),
      sanitizeText(req.body?.methodology, 3000),
      sanitizeText(req.body?.academicSchedule, 2000),
      sanitizeText(req.body?.assessmentMethodology, 2000),
      JSON.stringify(Array.isArray(req.body?.faqs) ? req.body.faqs : []),
      JSON.stringify(Array.isArray(req.body?.facultyIds) ? req.body.facultyIds : []),
      sanitizeUrl(req.body?.imageUrl),
      req.body?.isPublished ? 1 : 0,
      req.body?.isFeatured ? 1 : 0,
      Number(req.body?.displayOrder) || 1,
      new Date().toISOString(),
      req.params.id
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPDATE_COURSE',
      entityType: 'courses',
      entityId: req.params.id,
      details: title,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.delete('/admin/courses/:id', requireAuth, requirePermission('courses.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'DELETE_COURSE',
      entityType: 'courses',
      entityId: req.params.id,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.post('/admin/courses/:courseId/batches', requireAuth, requirePermission('courses.manage'), (req: AuthedRequest, res) => {
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO batches (id, course_id, name, target_year, schedule, mode, start_date, capacity, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      req.params.courseId,
      sanitizeText(req.body?.name, 120),
      sanitizeText(req.body?.targetYear, 40),
      sanitizeText(req.body?.schedule, 120),
      sanitizeText(req.body?.mode, 80) || 'Offline Classroom',
      sanitizeText(req.body?.startDate, 40),
      Number(req.body?.capacity) || 60,
      sanitizeText(req.body?.status, 40) || 'Open'
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_BATCH',
      entityType: 'batches',
      entityId: id,
      details: sanitizeText(req.body?.name, 120),
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  router.delete('/admin/batches/:id', requireAuth, requirePermission('courses.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM batches WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  // ---------------- FACULTY ----------------
  router.get('/admin/faculty', requireAuth, requirePermission('faculty.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM faculty ORDER BY display_order ASC').all() as Record<string, unknown>[];
    res.json(
      rows.map((f) => ({
        id: f.id,
        slug: f.slug,
        name: f.name,
        designation: f.designation,
        qualifications: f.qualifications,
        subjects: parseJson<string[]>(f.subjects_json, []),
        experienceYears: f.experience_years,
        bio: f.bio,
        photoUrl: f.photo_url,
        isFeatured: Boolean(f.is_featured),
        isPublished: Boolean(f.is_published),
        displayOrder: f.display_order,
      }))
    );
  });

  router.post('/admin/faculty', requireAuth, requirePermission('faculty.manage'), (req: AuthedRequest, res) => {
    const name = sanitizeText(req.body?.name, 140);
    const slug = (sanitizeText(req.body?.slug, 100) || name)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!name || !slug) {
      res.status(400).json({ error: 'Faculty name is required.' });
      return;
    }
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO faculty (id, slug, name, designation, qualifications, subjects_json, experience_years, bio, photo_url, is_featured, is_published, display_order, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      `${slug}-${id.slice(0, 4)}`,
      name,
      sanitizeText(req.body?.designation, 140),
      sanitizeText(req.body?.qualifications, 200),
      JSON.stringify(Array.isArray(req.body?.subjects) ? req.body.subjects : []),
      Number(req.body?.experienceYears) || 0,
      sanitizeText(req.body?.bio, 2000),
      sanitizeUrl(req.body?.photoUrl),
      req.body?.isFeatured ? 1 : 0,
      req.body?.isPublished ? 1 : 0,
      Number(req.body?.displayOrder) || 10,
      new Date().toISOString()
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_FACULTY',
      entityType: 'faculty',
      entityId: id,
      details: name,
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  router.put('/admin/faculty/:id', requireAuth, requirePermission('faculty.manage'), (req: AuthedRequest, res) => {
    const name = sanitizeText(req.body?.name, 140);
    db.prepare(`
      UPDATE faculty SET
        name = ?, designation = ?, qualifications = ?, subjects_json = ?,
        experience_years = ?, bio = ?, photo_url = ?, is_featured = ?,
        is_published = ?, display_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      name,
      sanitizeText(req.body?.designation, 140),
      sanitizeText(req.body?.qualifications, 200),
      JSON.stringify(Array.isArray(req.body?.subjects) ? req.body.subjects : []),
      Number(req.body?.experienceYears) || 0,
      sanitizeText(req.body?.bio, 2000),
      sanitizeUrl(req.body?.photoUrl),
      req.body?.isFeatured ? 1 : 0,
      req.body?.isPublished ? 1 : 0,
      Number(req.body?.displayOrder) || 1,
      new Date().toISOString(),
      req.params.id
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPDATE_FACULTY',
      entityType: 'faculty',
      entityId: req.params.id,
      details: name,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.delete('/admin/faculty/:id', requireAuth, requirePermission('faculty.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM faculty WHERE id = ?').run(req.params.id);
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'DELETE_FACULTY',
      entityType: 'faculty',
      entityId: req.params.id,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  // ---------------- RESULTS & TESTIMONIALS ----------------
  router.get('/admin/achievements', requireAuth, requirePermission('results.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM achievements ORDER BY academic_year DESC, created_at DESC').all() as Record<string, unknown>[];
    res.json(
      rows.map((a) => ({
        id: a.id,
        studentName: a.student_name,
        examName: a.exam_name,
        rankOrScore: a.rank_or_score,
        academicYear: a.academic_year,
        courseName: a.course_name,
        testimonial: a.testimonial,
        photoUrl: a.photo_url,
        isFeatured: Boolean(a.is_featured),
        isPublished: Boolean(a.is_published),
      }))
    );
  });

  router.post('/admin/achievements', requireAuth, requirePermission('results.manage'), (req: AuthedRequest, res) => {
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO achievements (id, student_name, exam_name, rank_or_score, academic_year, course_name, testimonial, photo_url, is_featured, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      sanitizeText(req.body?.studentName, 140),
      sanitizeText(req.body?.examName, 120),
      sanitizeText(req.body?.rankOrScore, 120),
      sanitizeText(req.body?.academicYear, 20),
      sanitizeText(req.body?.courseName, 140),
      sanitizeText(req.body?.testimonial, 1000),
      sanitizeUrl(req.body?.photoUrl),
      req.body?.isFeatured ? 1 : 0,
      req.body?.isPublished ? 1 : 0,
      new Date().toISOString()
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_ACHIEVEMENT',
      entityType: 'achievements',
      entityId: id,
      details: sanitizeText(req.body?.studentName, 140),
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  router.put('/admin/achievements/:id', requireAuth, requirePermission('results.manage'), (req: AuthedRequest, res) => {
    db.prepare(`
      UPDATE achievements SET
        student_name = ?, exam_name = ?, rank_or_score = ?, academic_year = ?,
        course_name = ?, testimonial = ?, photo_url = ?, is_featured = ?, is_published = ?
      WHERE id = ?
    `).run(
      sanitizeText(req.body?.studentName, 140),
      sanitizeText(req.body?.examName, 120),
      sanitizeText(req.body?.rankOrScore, 120),
      sanitizeText(req.body?.academicYear, 20),
      sanitizeText(req.body?.courseName, 140),
      sanitizeText(req.body?.testimonial, 1000),
      sanitizeUrl(req.body?.photoUrl),
      req.body?.isFeatured ? 1 : 0,
      req.body?.isPublished ? 1 : 0,
      req.params.id
    );
    res.json({ ok: true });
  });

  router.delete('/admin/achievements/:id', requireAuth, requirePermission('results.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM achievements WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  router.get('/admin/testimonials', requireAuth, requirePermission('results.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM testimonials ORDER BY created_at DESC').all() as Record<string, unknown>[];
    res.json(
      rows.map((t) => ({
        id: t.id,
        studentName: t.student_name,
        batchLabel: t.batch_label,
        outcome: t.outcome,
        quote: t.quote,
        photoUrl: t.photo_url,
        isPublished: Boolean(t.is_published),
      }))
    );
  });

  router.post('/admin/testimonials', requireAuth, requirePermission('results.manage'), (req: AuthedRequest, res) => {
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO testimonials (id, student_name, batch_label, outcome, quote, photo_url, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      sanitizeText(req.body?.studentName, 140),
      sanitizeText(req.body?.batchLabel, 140),
      sanitizeText(req.body?.outcome, 140),
      sanitizeText(req.body?.quote, 1000),
      sanitizeUrl(req.body?.photoUrl),
      req.body?.isPublished ? 1 : 0,
      new Date().toISOString()
    );
    res.status(201).json({ id });
  });

  router.delete('/admin/testimonials/:id', requireAuth, requirePermission('results.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM testimonials WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  // ---------------- ENQUIRY CRM ----------------
  router.get('/admin/enquiries', requireAuth, requirePermission('enquiries.view'), (req, res) => {
    const q = sanitizeText(req.query.q, 100).toLowerCase();
    const status = sanitizeText(req.query.status, 60);
    const course = sanitizeText(req.query.course, 140);
    const dateFrom = sanitizeText(req.query.dateFrom, 30);
    const dateTo = sanitizeText(req.query.dateTo, 30);

    const rows = db
      .prepare(
        `SELECT e.*, u.full_name as assigned_to_name
         FROM enquiries e
         LEFT JOIN users u ON u.id = e.assigned_to
         ORDER BY e.created_at DESC`
      )
      .all() as Record<string, unknown>[];

    const filtered = rows.filter((r) => {
      if (status && status !== 'All' && r.status !== status) return false;
      if (course && course !== 'All' && r.course_interested !== course) return false;
      if (dateFrom && String(r.created_at).slice(0, 10) < dateFrom) return false;
      if (dateTo && String(r.created_at).slice(0, 10) > dateTo) return false;
      if (q) {
        const hay = `${r.student_name} ${r.parent_name} ${r.phone} ${r.email} ${r.course_interested}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const result = filtered.map((e) => {
      const followups = db
        .prepare('SELECT * FROM enquiry_followups WHERE enquiry_id = ? ORDER BY created_at DESC')
        .all(e.id as string) as Record<string, unknown>[];
      return {
        id: e.id,
        studentName: e.student_name,
        parentName: e.parent_name,
        phone: e.phone,
        email: e.email,
        courseInterested: e.course_interested,
        currentClass: e.current_class,
        preferredBatch: e.preferred_batch,
        message: e.message,
        source: e.source,
        status: e.status,
        assignedTo: e.assigned_to,
        assignedToName: e.assigned_to_name,
        nextFollowupDate: e.next_followup_date,
        createdAt: e.created_at,
        updatedAt: e.updated_at,
        followups: followups.map((f) => ({
          id: f.id,
          enquiryId: f.enquiry_id,
          note: f.note,
          callOutcome: f.call_outcome,
          followupDate: f.followup_date,
          recordedByName: f.recorded_by_name,
          createdAt: f.created_at,
        })),
      };
    });

    res.json(result);
  });

  router.get('/admin/enquiries/export', requireAuth, requirePermission('enquiries.view'), (_req, res) => {
    const rows = db
      .prepare(
        `SELECT e.*, u.full_name as assigned_to_name
         FROM enquiries e
         LEFT JOIN users u ON u.id = e.assigned_to
         ORDER BY e.created_at DESC`
      )
      .all() as Record<string, unknown>[];

    const headers = [
      'ID',
      'Student Name',
      'Parent Name',
      'Phone',
      'Email',
      'Course Interested',
      'Current Class',
      'Preferred Batch',
      'Status',
      'Assigned Counsellor',
      'Next Followup',
      'Created At',
      'Message',
    ];
    const lines = [
      headers.join(','),
      ...rows.map((r) =>
        [
          r.id,
          r.student_name,
          r.parent_name,
          r.phone,
          r.email,
          r.course_interested,
          r.current_class,
          r.preferred_batch,
          r.status,
          r.assigned_to_name || 'Unassigned',
          r.next_followup_date || '',
          r.created_at,
          r.message,
        ]
          .map(csvSafeCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="target360_enquiries.csv"');
    res.send(lines.join('\n'));
  });

  router.put('/admin/enquiries/:id', requireAuth, requirePermission('enquiries.manage'), (req: AuthedRequest, res) => {
    const validStatuses = [
      'New',
      'Contacted',
      'Interested',
      'Follow-up Required',
      'Admission Completed',
      'Not Interested',
    ];
    const status = validStatuses.includes(req.body?.status) ? req.body.status : 'New';
    const assignedTo = sanitizeText(req.body?.assignedTo, 80) || null;
    const nextFollowupDate = sanitizeText(req.body?.nextFollowupDate, 30) || null;
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE enquiries SET status = ?, assigned_to = ?, next_followup_date = ?, updated_at = ?
      WHERE id = ?
    `).run(status, assignedTo, nextFollowupDate, now, req.params.id);

    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPDATE_ENQUIRY',
      entityType: 'enquiries',
      entityId: req.params.id,
      details: `Status -> ${status}`,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.post('/admin/enquiries/:id/followups', requireAuth, requirePermission('enquiries.manage'), (req: AuthedRequest, res) => {
    const note = sanitizeText(req.body?.note, 1500);
    if (!note) {
      res.status(400).json({ error: 'Follow-up note is required.' });
      return;
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const followupDate = sanitizeText(req.body?.followupDate, 30) || null;
    const callOutcome = sanitizeText(req.body?.callOutcome, 120);

    db.prepare(`
      INSERT INTO enquiry_followups (id, enquiry_id, note, call_outcome, followup_date, recorded_by, recorded_by_name, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.params.id, note, callOutcome, followupDate, req.user!.id, req.user!.fullName, now);

    if (followupDate) {
      db.prepare('UPDATE enquiries SET next_followup_date = ?, updated_at = ? WHERE id = ?').run(
        followupDate,
        now,
        req.params.id
      );
    }

    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'ADD_FOLLOWUP',
      entityType: 'enquiries',
      entityId: req.params.id,
      details: callOutcome || 'Added follow-up note',
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  // ---------------- NOTICES ----------------
  router.get('/admin/notices', requireAuth, requirePermission('notices.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM notices ORDER BY publish_date DESC').all() as Record<string, unknown>[];
    res.json(
      rows.map((n) => ({
        id: n.id,
        title: n.title,
        category: n.category,
        summary: n.summary,
        content: n.content,
        attachmentUrl: n.attachment_url,
        isImportant: Boolean(n.is_important),
        showOnHomepage: Boolean(n.show_on_homepage),
        publishDate: n.publish_date,
        status: n.status,
      }))
    );
  });

  router.post('/admin/notices', requireAuth, requirePermission('notices.manage'), (req: AuthedRequest, res) => {
    const id = crypto.randomUUID();
    const title = sanitizeText(req.body?.title, 200);
    if (!title) {
      res.status(400).json({ error: 'Notice title is required.' });
      return;
    }
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO notices (id, title, category, summary, content, attachment_url, is_important, show_on_homepage, publish_date, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      title,
      sanitizeText(req.body?.category, 60) || 'General',
      sanitizeText(req.body?.summary, 400),
      sanitizeText(req.body?.content, 4000),
      sanitizeUrl(req.body?.attachmentUrl),
      req.body?.isImportant ? 1 : 0,
      req.body?.showOnHomepage ? 1 : 0,
      sanitizeText(req.body?.publishDate, 60) || now,
      ['published', 'scheduled', 'draft'].includes(req.body?.status) ? req.body.status : 'published',
      now
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_NOTICE',
      entityType: 'notices',
      entityId: id,
      details: title,
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  router.put('/admin/notices/:id', requireAuth, requirePermission('notices.manage'), (req: AuthedRequest, res) => {
    db.prepare(`
      UPDATE notices SET
        title = ?, category = ?, summary = ?, content = ?, attachment_url = ?,
        is_important = ?, show_on_homepage = ?, publish_date = ?, status = ?
      WHERE id = ?
    `).run(
      sanitizeText(req.body?.title, 200),
      sanitizeText(req.body?.category, 60),
      sanitizeText(req.body?.summary, 400),
      sanitizeText(req.body?.content, 4000),
      sanitizeUrl(req.body?.attachmentUrl),
      req.body?.isImportant ? 1 : 0,
      req.body?.showOnHomepage ? 1 : 0,
      sanitizeText(req.body?.publishDate, 60) || new Date().toISOString(),
      ['published', 'scheduled', 'draft'].includes(req.body?.status) ? req.body.status : 'published',
      req.params.id
    );
    res.json({ ok: true });
  });

  router.delete('/admin/notices/:id', requireAuth, requirePermission('notices.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM notices WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  // ---------------- GALLERY ----------------
  router.get('/admin/gallery', requireAuth, requirePermission('gallery.manage'), (_req, res) => {
    const albums = db.prepare('SELECT * FROM gallery_albums ORDER BY created_at DESC').all() as Record<string, unknown>[];
    res.json(
      albums.map((alb) => {
        const media = db
          .prepare('SELECT * FROM gallery_media WHERE album_id = ? ORDER BY sort_order ASC')
          .all(alb.id as string) as Record<string, unknown>[];
        return {
          id: alb.id,
          title: alb.title,
          category: alb.category,
          description: alb.description,
          coverUrl: alb.cover_url,
          isPublished: Boolean(alb.is_published),
          media: media.map((m) => ({
            id: m.id,
            albumId: m.album_id,
            mediaType: m.media_type,
            url: m.url,
            caption: m.caption,
            sortOrder: m.sort_order,
          })),
        };
      })
    );
  });

  router.post('/admin/gallery/albums', requireAuth, requirePermission('gallery.manage'), (req: AuthedRequest, res) => {
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO gallery_albums (id, title, category, description, cover_url, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      sanitizeText(req.body?.title, 140),
      sanitizeText(req.body?.category, 60) || 'Campus',
      sanitizeText(req.body?.description, 500),
      sanitizeUrl(req.body?.coverUrl),
      req.body?.isPublished ? 1 : 0,
      new Date().toISOString()
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_ALBUM',
      entityType: 'gallery_albums',
      entityId: id,
      details: sanitizeText(req.body?.title, 140),
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  router.delete('/admin/gallery/albums/:id', requireAuth, requirePermission('gallery.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM gallery_albums WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  router.post('/admin/gallery/media', requireAuth, requirePermission('gallery.manage'), (req: AuthedRequest, res) => {
    const albumId = sanitizeText(req.body?.albumId, 80);
    const url = sanitizeUrl(req.body?.url);
    if (!albumId || !url) {
      res.status(400).json({ error: 'Album ID and valid media URL are required.' });
      return;
    }
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO gallery_media (id, album_id, media_type, url, caption, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      id,
      albumId,
      req.body?.mediaType === 'video' ? 'video' : 'image',
      url,
      sanitizeText(req.body?.caption, 200),
      Number(req.body?.sortOrder) || 1
    );
    res.status(201).json({ id });
  });

  router.delete('/admin/gallery/media/:id', requireAuth, requirePermission('gallery.manage'), (req: AuthedRequest, res) => {
    db.prepare('DELETE FROM gallery_media WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  });

  // ---------------- STUDY RESOURCES ----------------
  router.get('/admin/resources', requireAuth, requirePermission('courses.manage'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM study_resources ORDER BY created_at DESC').all() as Record<string, unknown>[];
    res.json(
      rows.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        examTrack: r.exam_track,
        description: r.description,
        resourceType: r.resource_type,
        resourceUrl: r.resource_url,
        isPublished: Boolean(r.is_published),
        createdAt: r.created_at,
      }))
    );
  });

  router.post('/admin/resources', requireAuth, requirePermission('courses.manage'), (req: AuthedRequest, res) => {
    const title = sanitizeText(req.body?.title, 200);
    if (!title) {
      res.status(400).json({ error: 'Resource title is required.' });
      return;
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const allowedTypes = ['PDF', 'Guide', 'TestLink', 'Video'];
    const resourceType = allowedTypes.includes(req.body?.resourceType) ? req.body.resourceType : 'Guide';
    db.prepare(`
      INSERT INTO study_resources (id, title, category, exam_track, description, resource_type, resource_url, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      title,
      sanitizeText(req.body?.category, 80) || 'Study Material',
      sanitizeText(req.body?.examTrack, 80) || 'JEE & NEET',
      sanitizeText(req.body?.description, 1500),
      resourceType,
      sanitizeUrl(req.body?.resourceUrl),
      req.body?.isPublished ? 1 : 0,
      now
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_RESOURCE',
      entityType: 'study_resources',
      entityId: id,
      details: title,
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  router.put('/admin/resources/:id', requireAuth, requirePermission('courses.manage'), (req: AuthedRequest, res) => {
    const allowedTypes = ['PDF', 'Guide', 'TestLink', 'Video'];
    const resourceType = allowedTypes.includes(req.body?.resourceType) ? req.body.resourceType : 'Guide';
    db.prepare(`
      UPDATE study_resources SET
        title = ?, category = ?, exam_track = ?, description = ?,
        resource_type = ?, resource_url = ?, is_published = ?
      WHERE id = ?
    `).run(
      sanitizeText(req.body?.title, 200),
      sanitizeText(req.body?.category, 80),
      sanitizeText(req.body?.examTrack, 80),
      sanitizeText(req.body?.description, 1500),
      resourceType,
      sanitizeUrl(req.body?.resourceUrl),
      req.body?.isPublished ? 1 : 0,
      req.params.id
    );
    res.json({ ok: true });
  });

  router.delete('/admin/resources/:id', requireAuth, requirePermission('courses.manage'), (_req: AuthedRequest, res) => {
    db.prepare('DELETE FROM study_resources WHERE id = ?').run(_req.params.id);
    res.json({ ok: true });
  });

  // ---------------- SETTINGS & SEO ----------------
  router.get('/admin/settings', requireAuth, requirePermission('settings.manage'), (_req, res) => {
    const row = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
    res.json(mapSettings(row));
  });

  router.put('/admin/settings', requireAuth, requirePermission('settings.manage'), (req: AuthedRequest, res) => {
    db.prepare(`
      UPDATE site_settings SET
        institute_name = ?, tagline = ?, logo_url = ?, favicon_url = ?, address = ?,
        map_lat = ?, map_lng = ?, map_place_label = ?, phones_json = ?, emails_json = ?,
        whatsapp_number = ?, office_timings = ?, social_links_json = ?, theme_primary = ?,
        theme_accent = ?, footer_text = ?, robots_txt = ?, sitemap_enabled = ?,
        nta_pulse_url = ?, promo_banner_enabled = ?, promo_banner_text = ?,
        promo_banner_cta_label = ?, promo_banner_cta_href = ?,
        privacy_policy_text = ?, terms_text = ?, updated_at = ?
      WHERE id = 1
    `).run(
      sanitizeText(req.body?.instituteName, 140) || 'TARGET 360 INSTITUTE',
      sanitizeText(req.body?.tagline, 200),
      sanitizeUrl(req.body?.logoUrl),
      sanitizeUrl(req.body?.faviconUrl),
      sanitizeText(req.body?.address, 400),
      Number(req.body?.mapLat) || 28.6139,
      Number(req.body?.mapLng) || 77.209,
      sanitizeText(req.body?.mapPlaceLabel, 140),
      JSON.stringify(Array.isArray(req.body?.phones) ? req.body.phones : []),
      JSON.stringify(Array.isArray(req.body?.emails) ? req.body.emails : []),
      sanitizeText(req.body?.whatsappNumber, 40),
      sanitizeText(req.body?.officeTimings, 160),
      JSON.stringify(req.body?.socialLinks && typeof req.body.socialLinks === 'object' ? req.body.socialLinks : {}),
      sanitizeText(req.body?.themePrimary, 20) || '#0B1528',
      sanitizeText(req.body?.themeAccent, 20) || '#2563EB',
      sanitizeText(req.body?.footerText, 500),
      sanitizeText(req.body?.robotsTxt, 2000),
      req.body?.sitemapEnabled ? 1 : 0,
      sanitizeUrl(req.body?.ntaPulseUrl) || '/student',
      req.body?.promoBannerEnabled ? 1 : 0,
      sanitizeText(req.body?.promoBannerText, 240),
      sanitizeText(req.body?.promoBannerCtaLabel, 60),
      sanitizeUrl(req.body?.promoBannerCtaHref) || '/admissions',
      sanitizeText(req.body?.privacyPolicyText, 8000),
      sanitizeText(req.body?.termsText, 8000),
      new Date().toISOString()
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPDATE_SETTINGS',
      entityType: 'site_settings',
      entityId: '1',
      details: 'Updated website, NTA Pulse, banner & SEO settings',
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  // ---------------- USERS & ROLES ----------------
  router.get('/admin/users', requireAuth, requirePermission('users.manage'), (_req, res) => {
    const rows = db
      .prepare('SELECT id, email, full_name, role_key, custom_permissions_json, is_suspended, student_code, last_login_at, created_at FROM users ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    res.json({
      users: rows.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.full_name,
        roleKey: u.role_key,
        customPermissions: parseJson<string[]>(u.custom_permissions_json, []),
        isSuspended: Boolean(u.is_suspended),
        studentCode: u.student_code,
        lastLoginAt: u.last_login_at,
        createdAt: u.created_at,
      })),
      roles: Object.keys(ROLE_DEFAULT_PERMISSIONS).map((key) => ({
        key,
        defaultPermissions: ROLE_DEFAULT_PERMISSIONS[key as RoleKey],
      })),
      allPermissions: [...ALL_PERMISSIONS],
    });
  });

  router.get('/admin/counsellors', requireAuth, requirePermission('enquiries.view'), (_req, res) => {
    const rows = db
      .prepare("SELECT id, full_name, role_key FROM users WHERE role_key != 'student' AND is_suspended = 0")
      .all() as { id: string; full_name: string; role_key: string }[];
    res.json(rows.map((r) => ({ id: r.id, fullName: r.full_name, roleKey: r.role_key })));
  });

  router.post('/admin/users', requireAuth, requirePermission('users.manage'), (req: AuthedRequest, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const fullName = sanitizeText(req.body?.fullName, 140);
    const roleKey = sanitizeText(req.body?.roleKey, 40) as RoleKey;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const customPermissions = Array.isArray(req.body?.customPermissions) ? req.body.customPermissions : [];

    if (!email.includes('@') || !fullName || !ROLE_DEFAULT_PERMISSIONS[roleKey] || password.length < 8) {
      res.status(400).json({ error: 'Valid email, name, role, and 8+ character password are required.' });
      return;
    }

    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (exists) {
      res.status(409).json({ error: 'Email already exists.' });
      return;
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, email, full_name, role_key, custom_permissions_json, password_hash, is_suspended, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(id, email, fullName, roleKey, JSON.stringify(customPermissions), hashPassword(password), now, now);

    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_USER',
      entityType: 'users',
      entityId: id,
      details: `${email} (${roleKey})`,
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id });
  });

  router.put('/admin/users/:id', requireAuth, requirePermission('users.manage'), (req: AuthedRequest, res) => {
    const roleKey = sanitizeText(req.body?.roleKey, 40) as RoleKey;
    if (!ROLE_DEFAULT_PERMISSIONS[roleKey]) {
      res.status(400).json({ error: 'Invalid role.' });
      return;
    }
    const isSuspended = req.body?.isSuspended ? 1 : 0;
    if (req.params.id === req.user!.id && isSuspended) {
      res.status(400).json({ error: 'You cannot suspend your own active Super Admin session.' });
      return;
    }
    const customPermissions = Array.isArray(req.body?.customPermissions) ? req.body.customPermissions : [];
    db.prepare(`
      UPDATE users SET full_name = ?, role_key = ?, custom_permissions_json = ?, is_suspended = ?, updated_at = ?
      WHERE id = ?
    `).run(
      sanitizeText(req.body?.fullName, 140),
      roleKey,
      JSON.stringify(customPermissions),
      isSuspended,
      new Date().toISOString(),
      req.params.id
    );
    if (isSuspended) {
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(req.params.id);
    }
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'UPDATE_USER',
      entityType: 'users',
      entityId: req.params.id,
      details: `Role -> ${roleKey}, Suspended -> ${Boolean(isSuspended)}`,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.post('/admin/users/:id/reset-password', requireAuth, requirePermission('users.manage'), (req: AuthedRequest, res) => {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      hashPassword(newPassword),
      new Date().toISOString(),
      req.params.id
    );
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(req.params.id);
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'RESET_PASSWORD',
      entityType: 'users',
      entityId: req.params.id,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  // ---------------- ACTIVITY LOGS ----------------
  router.get('/admin/logs', requireAuth, requirePermission('logs.view'), (_req, res) => {
    const rows = db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 200').all() as Record<string, unknown>[];
    res.json(
      rows.map((l) => ({
        id: l.id,
        actorEmail: l.actor_email,
        actorRole: l.actor_role,
        action: l.action,
        entityType: l.entity_type,
        entityId: l.entity_id,
        details: l.details,
        ipAddress: l.ip_address,
        createdAt: l.created_at,
      }))
    );
  });

  // ---------------- STUDENTS, RFID & NTA PULSE ADMIN ----------------
  router.get('/admin/students', requireAuth, requirePermission('students.manage'), (_req, res) => {
    const rows = db
      .prepare(
        `SELECT s.*, c.title as course_title, b.name as batch_name, r.card_uid as rfid_card_uid
         FROM students s
         LEFT JOIN courses c ON c.id = s.course_id
         LEFT JOIN batches b ON b.id = s.batch_id
         LEFT JOIN student_rfid_cards r ON r.student_id = s.id AND r.is_active = 1
         ORDER BY s.created_at DESC`
      )
      .all() as Record<string, unknown>[];

    res.json({
      students: rows.map((s) => ({
        id: s.id,
        studentCode: s.student_code,
        fullName: s.full_name,
        email: s.email,
        phone: s.phone,
        parentName: s.parent_name,
        parentPhone: s.parent_phone,
        courseId: s.course_id,
        courseTitle: s.course_title,
        batchId: s.batch_id,
        batchName: s.batch_name,
        ntaPulseExternalId: s.nta_pulse_external_id,
        rfidCardUid: s.rfid_card_uid,
        enrollmentStatus: s.enrollment_status,
        createdAt: s.created_at,
      })),
      readiness: getIntegrationReadiness(),
    });
  });

  router.post('/admin/students', requireAuth, requirePermission('students.manage'), (req: AuthedRequest, res) => {
    const fullName = sanitizeText(req.body?.fullName, 140);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const studentCode = sanitizeText(req.body?.studentCode, 40).toUpperCase() || `T360-${Date.now().toString().slice(-6)}`;
    const portalPassword = typeof req.body?.portalPassword === 'string' ? req.body.portalPassword : '';

    if (!fullName || !email.includes('@')) {
      res.status(400).json({ error: 'Student full name and valid email are required.' });
      return;
    }

    const exists = db.prepare('SELECT id FROM students WHERE email = ? OR student_code = ?').get(email, studentCode);
    if (exists) {
      res.status(409).json({ error: 'Student with this email or student code already exists.' });
      return;
    }

    const now = new Date().toISOString();
    let userId: string | null = null;
    if (portalPassword.length >= 8) {
      userId = crypto.randomUUID();
      db.prepare(`
        INSERT INTO users (id, email, full_name, role_key, custom_permissions_json, password_hash, is_suspended, student_code, created_at, updated_at)
        VALUES (?, ?, ?, 'student', '[]', ?, 0, ?, ?, ?)
      `).run(userId, email, fullName, hashPassword(portalPassword), studentCode, now, now);
    }

    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO students (id, student_code, user_id, full_name, email, phone, parent_name, parent_phone, course_id, batch_id, nta_pulse_external_id, enrollment_status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?)
    `).run(
      id,
      studentCode,
      userId,
      fullName,
      email,
      sanitizeText(req.body?.phone, 40),
      sanitizeText(req.body?.parentName, 140),
      sanitizeText(req.body?.parentPhone, 40),
      sanitizeText(req.body?.courseId, 80) || null,
      sanitizeText(req.body?.batchId, 80) || null,
      sanitizeText(req.body?.ntaPulseExternalId, 80) || null,
      now
    );

    const rfidUid = sanitizeText(req.body?.rfidCardUid, 64);
    if (rfidUid) {
      db.prepare('INSERT INTO student_rfid_cards (id, student_id, card_uid, is_active, assigned_at) VALUES (?, ?, ?, 1, ?)').run(
        crypto.randomUUID(),
        id,
        rfidUid,
        now
      );
    }

    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'CREATE_STUDENT',
      entityType: 'students',
      entityId: id,
      details: `${studentCode} (${fullName})`,
      ipAddress: getClientIp(req),
    });

    res.status(201).json({ id, studentCode });
  });

  router.post('/admin/students/:id/rfid', requireAuth, requirePermission('students.manage'), (req: AuthedRequest, res) => {
    const cardUid = sanitizeText(req.body?.cardUid, 64);
    if (!cardUid) {
      res.status(400).json({ error: 'RFID Card UID is required.' });
      return;
    }
    db.prepare('UPDATE student_rfid_cards SET is_active = 0 WHERE student_id = ?').run(req.params.id);
    db.prepare('INSERT INTO student_rfid_cards (id, student_id, card_uid, is_active, assigned_at) VALUES (?, ?, ?, 1, ?)').run(
      crypto.randomUUID(),
      req.params.id,
      cardUid,
      new Date().toISOString()
    );
    logActivity({
      actorEmail: req.user!.email,
      actorRole: req.user!.roleKey,
      action: 'MAP_RFID_CARD',
      entityType: 'student_rfid_cards',
      entityId: req.params.id,
      details: `Mapped RFID card ${cardUid}`,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  });

  router.get('/admin/attendance', requireAuth, requirePermission('students.manage'), (_req, res) => {
    const rows = db
      .prepare(
        `SELECT a.*, s.student_code, s.full_name
         FROM attendance_events a
         JOIN students s ON s.id = a.student_id
         ORDER BY a.recorded_at DESC
         LIMIT 100`
      )
      .all() as Record<string, unknown>[];
    res.json({
      events: rows,
      rfidConfigured: Boolean(process.env.RFID_API_KEY),
    });
  });

  router.get('/admin/exam-results', requireAuth, requirePermission('students.manage'), (_req, res) => {
    const rows = db
      .prepare(
        `SELECT e.*, s.student_code, s.full_name
         FROM examination_results e
         JOIN students s ON s.id = e.student_id
         ORDER BY e.exam_date DESC
         LIMIT 100`
      )
      .all() as Record<string, unknown>[];
    res.json({
      results: rows.map((r) => ({
        ...r,
        subjectBreakdown: parseJson(r.subject_breakdown_json, {}),
      })),
      ntaPulseConfigured: Boolean(process.env.NTA_PULSE_API_SECRET),
    });
  });

  // ---------------- STUDENT PORTAL ----------------
  router.get('/student/dashboard', requireAuth, (req: AuthedRequest, res) => {
    const student = db
      .prepare(
        `SELECT s.*, c.title as course_title, c.duration as course_duration, b.name as batch_name, b.schedule as batch_schedule, r.card_uid as rfid_card_uid
         FROM students s
         LEFT JOIN courses c ON c.id = s.course_id
         LEFT JOIN batches b ON b.id = s.batch_id
         LEFT JOIN student_rfid_cards r ON r.student_id = s.id AND r.is_active = 1
         WHERE s.user_id = ? OR s.email = ?
         LIMIT 1`
      )
      .get(req.user!.id, req.user!.email) as Record<string, unknown> | undefined;

    if (!student) {
      res.status(404).json({ error: 'No enrolled student profile linked to this account.' });
      return;
    }

    const attendance = db
      .prepare('SELECT * FROM attendance_events WHERE student_id = ? ORDER BY recorded_at DESC LIMIT 30')
      .all(student.id as string) as Record<string, unknown>[];

    const examResults = db
      .prepare('SELECT * FROM examination_results WHERE student_id = ? ORDER BY exam_date DESC LIMIT 20')
      .all(student.id as string) as Record<string, unknown>[];

    const notices = db
      .prepare("SELECT * FROM notices WHERE status = 'published' ORDER BY is_important DESC, publish_date DESC LIMIT 10")
      .all() as Record<string, unknown>[];

    res.json({
      student: {
        id: student.id,
        studentCode: student.student_code,
        fullName: student.full_name,
        email: student.email,
        phone: student.phone,
        parentName: student.parent_name,
        parentPhone: student.parent_phone,
        courseTitle: student.course_title,
        courseDuration: student.course_duration,
        batchName: student.batch_name,
        batchSchedule: student.batch_schedule,
        rfidCardUid: student.rfid_card_uid,
        ntaPulseExternalId: student.nta_pulse_external_id,
        enrollmentStatus: student.enrollment_status,
      },
      attendance: attendance.map((a) => ({
        id: a.id,
        studentId: a.student_id,
        cardUid: a.card_uid,
        eventType: a.event_type,
        readerId: a.reader_id,
        campusGate: a.campus_gate,
        recordedAt: a.recorded_at,
        parentNotified: Boolean(a.parent_notified),
      })),
      examResults: examResults.map((e) => ({
        id: e.id,
        studentId: e.student_id,
        ntaPulseExamId: e.nta_pulse_exam_id,
        examTitle: e.exam_title,
        examDate: e.exam_date,
        maxMarks: e.max_marks,
        obtainedMarks: e.obtained_marks,
        percentile: e.percentile,
        rankInBatch: e.rank_in_batch,
        subjectBreakdown: parseJson(e.subject_breakdown_json, {}),
        syncedAt: e.synced_at,
      })),
      notices: notices.map((n) => ({
        id: n.id,
        title: n.title,
        category: n.category,
        summary: n.summary,
        content: n.content,
        publishDate: n.publish_date,
        isImportant: Boolean(n.is_important),
      })),
      readiness: getIntegrationReadiness(),
    });
  });

  // ---------------- HARDWARE RFID & NTA PULSE APIS ----------------
  router.post('/integrations/rfid/events', (req, res) => {
    const expectedKey = process.env.RFID_API_KEY?.trim();
    if (!expectedKey) {
      res.status(503).json({
        error: 'RFID gateway not configured. Set RFID_API_KEY in server environment variables.',
      });
      return;
    }
    const providedKey = String(req.headers['x-rfid-device-key'] || '');
    if (!providedKey || !safeTimingEqual(providedKey, expectedKey)) {
      res.status(401).json({ error: 'Invalid RFID reader credentials.' });
      return;
    }

    const cardUid = sanitizeText(req.body?.cardUid, 64);
    const eventType = req.body?.eventType === 'EXIT' ? 'EXIT' : 'ENTRY';
    const readerId = sanitizeText(req.body?.readerId, 80);
    const campusGate = sanitizeText(req.body?.campusGate, 80);

    if (!cardUid || !readerId) {
      res.status(400).json({ error: 'cardUid and readerId are required.' });
      return;
    }

    const cardRow = db
      .prepare('SELECT student_id FROM student_rfid_cards WHERE card_uid = ? AND is_active = 1')
      .get(cardUid) as { student_id: string } | undefined;

    if (!cardRow) {
      res.status(404).json({ error: 'Unmapped or inactive RFID card UID.' });
      return;
    }

    const id = crypto.randomUUID();
    const recordedAt = sanitizeText(req.body?.recordedAt, 60) || new Date().toISOString();
    db.prepare(`
      INSERT INTO attendance_events (id, student_id, card_uid, event_type, reader_id, campus_gate, recorded_at, parent_notified)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    `).run(id, cardRow.student_id, cardUid, eventType, readerId, campusGate, recordedAt);

    res.status(201).json({ id, studentId: cardRow.student_id, eventType, recordedAt });
  });

  router.post('/integrations/nta-pulse/sync-results', (req, res) => {
    const expectedSecret = process.env.NTA_PULSE_API_SECRET?.trim();
    if (!expectedSecret) {
      res.status(503).json({
        error: 'NTA Pulse API integration not configured. Set NTA_PULSE_API_SECRET in server environment variables.',
      });
      return;
    }
    const provided = String(req.headers['x-nta-pulse-secret'] || '');
    if (!provided || !safeTimingEqual(provided, expectedSecret)) {
      res.status(401).json({ error: 'Unauthorized NTA Pulse webhook call.' });
      return;
    }

    const studentCode = sanitizeText(req.body?.studentCode, 60);
    const externalId = sanitizeText(req.body?.ntaPulseExternalId, 80);
    const examId = sanitizeText(req.body?.examId, 80);
    const examTitle = sanitizeText(req.body?.examTitle, 200);
    const examDate = sanitizeText(req.body?.examDate, 40);
    const maxMarks = Number(req.body?.maxMarks);
    const obtainedMarks = Number(req.body?.obtainedMarks);

    if ((!studentCode && !externalId) || !examId || !examTitle || Number.isNaN(maxMarks) || Number.isNaN(obtainedMarks)) {
      res.status(400).json({ error: 'Invalid NTA Pulse payload.' });
      return;
    }

    const student = db
      .prepare('SELECT id FROM students WHERE student_code = ? OR nta_pulse_external_id = ?')
      .get(studentCode, externalId) as { id: string } | undefined;

    if (!student) {
      res.status(404).json({ error: 'Student identity not matched in Target 360 database.' });
      return;
    }

    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO examination_results (id, student_id, nta_pulse_exam_id, exam_title, exam_date, max_marks, obtained_marks, percentile, rank_in_batch, subject_breakdown_json, synced_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      student.id,
      examId,
      examTitle,
      examDate || new Date().toISOString().slice(0, 10),
      maxMarks,
      obtainedMarks,
      req.body?.percentile != null ? Number(req.body.percentile) : null,
      req.body?.rankInBatch != null ? Number(req.body.rankInBatch) : null,
      JSON.stringify(req.body?.subjectBreakdown || {}),
      new Date().toISOString()
    );

    res.status(201).json({ id, studentId: student.id });
  });

  return router;
}

export function registerSeoRoutes(app: express.Application) {
  app.get('/robots.txt', (_req, res) => {
    const row = db.prepare('SELECT robots_txt FROM site_settings WHERE id = 1').get() as { robots_txt: string } | undefined;
    res.type('text/plain').send(row?.robots_txt || 'User-agent: *\nAllow: /\nDisallow: /admin');
  });

  app.get('/sitemap.xml', (req, res) => {
    const settings = db.prepare('SELECT sitemap_enabled FROM site_settings WHERE id = 1').get() as
      | { sitemap_enabled: number }
      | undefined;
    if (settings && !settings.sitemap_enabled) {
      res.status(404).send('Sitemap disabled');
      return;
    }

    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/about',
      '/courses',
      '/faculty',
      '/results',
      '/study-resources',
      '/gallery',
      '/notices',
      '/contact',
      '/admissions',
      '/privacy-policy',
      '/terms',
    ];
    const courses = db.prepare('SELECT slug FROM courses WHERE is_published = 1').all() as { slug: string }[];
    const pages = db.prepare("SELECT slug FROM pages WHERE status = 'published' AND no_index = 0").all() as { slug: string }[];

    const urls = [
      ...staticPaths.map((p) => `${baseUrl}${p}`),
      ...courses.map((c) => `${baseUrl}/courses/${c.slug}`),
      ...pages.filter((p) => p.slug !== 'about').map((p) => `${baseUrl}/p/${p.slug}`),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });
}
