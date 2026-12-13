import crypto from 'node:crypto';
import path from 'node:path';
import type { RoleKey } from '../src/types/institute.ts';

export const ALL_PERMISSIONS = [
  'dashboard.view',
  'cms.manage',
  'homepage.manage',
  'courses.manage',
  'faculty.manage',
  'results.manage',
  'enquiries.view',
  'enquiries.manage',
  'notices.manage',
  'gallery.manage',
  'settings.manage',
  'seo.manage',
  'users.manage',
  'logs.view',
  'students.manage',
  'integrations.manage',
] as const;

export const ROLE_DEFAULT_PERMISSIONS: Record<RoleKey, string[]> = {
  super_admin: [...ALL_PERMISSIONS],
  website_admin: [
    'dashboard.view',
    'cms.manage',
    'homepage.manage',
    'courses.manage',
    'faculty.manage',
    'results.manage',
    'notices.manage',
    'gallery.manage',
    'settings.manage',
    'seo.manage',
  ],
  admission_manager: [
    'dashboard.view',
    'enquiries.view',
    'enquiries.manage',
    'notices.manage',
    'students.manage',
  ],
  academic_manager: [
    'dashboard.view',
    'courses.manage',
    'faculty.manage',
    'results.manage',
    'notices.manage',
    'students.manage',
  ],
  faculty: ['dashboard.view', 'notices.manage', 'results.manage'],
  counsellor: ['dashboard.view', 'enquiries.view', 'enquiries.manage'],
  student: [],
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function sanitizeText(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function resolveSafeUploadPath(uploadsDir: string, filename: string): string | null {
  const cleanName = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!cleanName || cleanName === '.' || cleanName === '..') return null;
  const resolvedBase = path.resolve(uploadsDir);
  const resolvedTarget = path.resolve(resolvedBase, cleanName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }
  return resolvedTarget;
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
}

export function getEffectivePermissions(roleKey: RoleKey, customPermissions: string[]): string[] {
  if (roleKey === 'super_admin') return [...ALL_PERMISSIONS];
  const base = ROLE_DEFAULT_PERMISSIONS[roleKey] ?? [];
  const merged = new Set([...base, ...customPermissions]);
  return Array.from(merged);
}
