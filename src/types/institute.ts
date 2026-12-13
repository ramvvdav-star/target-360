export type RoleKey =
  | 'super_admin'
  | 'website_admin'
  | 'admission_manager'
  | 'academic_manager'
  | 'faculty'
  | 'counsellor'
  | 'student';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Follow-up Required'
  | 'Admission Completed'
  | 'Not Interested';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  roleKey: RoleKey;
  permissions: string[];
  isSuspended: boolean;
  studentCode?: string | null;
}

export interface SiteSettings {
  instituteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  address: string;
  mapLat: number;
  mapLng: number;
  mapPlaceLabel: string;
  phones: string[];
  emails: string[];
  whatsappNumber: string;
  officeTimings: string;
  socialLinks: {
    youtube?: string;
    instagram?: string;
    linkedin?: string;
    facebook?: string;
    twitter?: string;
  };
  themePrimary: string;
  themeAccent: string;
  footerText: string;
  robotsTxt: string;
  sitemapEnabled: boolean;
  ntaPulseUrl: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  promoBannerCtaLabel: string;
  promoBannerCtaHref: string;
  privacyPolicyText: string;
  termsText: string;
}

export interface HomepageSectionConfig {
  id: string;
  sectionKey: string;
  title: string;
  isEnabled: boolean;
  sortOrder: number;
  config: Record<string, unknown>;
}

export interface CmsPageSection {
  id: string;
  type: 'text_block' | 'split_media' | 'feature_list' | 'cta_banner';
  heading: string;
  body: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  heroImage: string;
  sections: CmsPageSection[];
  status: 'published' | 'draft' | 'scheduled';
  publishAt?: string | null;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
  ogImage: string;
  noIndex: boolean;
  updatedAt: string;
}

export interface BatchItem {
  id: string;
  courseId: string;
  name: string;
  targetYear: string;
  schedule: string;
  mode: string;
  startDate: string;
  capacity: number;
  status: 'Open' | 'Fast Filling' | 'Closed' | 'Upcoming';
}

export interface CourseFaqItem {
  q: string;
  a: string;
}

export interface CourseItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  duration: string;
  eligibility: string;
  subjects: string[];
  curriculum: { module: string; topics: string[] }[];
  features: string[];
  objectives: string[];
  methodology: string;
  academicSchedule: string;
  assessmentMethodology: string;
  faqs: CourseFaqItem[];
  facultyIds: string[];
  imageUrl: string;
  isPublished: boolean;
  isFeatured: boolean;
  displayOrder: number;
  batches?: BatchItem[];
}

export interface StudyResourceItem {
  id: string;
  title: string;
  category: string;
  examTrack: string;
  description: string;
  resourceType: 'PDF' | 'Guide' | 'TestLink' | 'Video';
  resourceUrl: string;
  isPublished: boolean;
  createdAt: string;
}

export interface FacultyItem {
  id: string;
  slug: string;
  name: string;
  designation: string;
  qualifications: string;
  subjects: string[];
  experienceYears: number;
  bio: string;
  photoUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
}

export interface AchievementItem {
  id: string;
  studentName: string;
  examName: string;
  rankOrScore: string;
  academicYear: string;
  courseName: string;
  testimonial: string;
  photoUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface TestimonialItem {
  id: string;
  studentName: string;
  batchLabel: string;
  outcome: string;
  quote: string;
  photoUrl: string;
  isPublished: boolean;
}

export interface NoticeItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  attachmentUrl: string;
  isImportant: boolean;
  showOnHomepage: boolean;
  publishDate: string;
  status: 'published' | 'scheduled' | 'draft';
}

export interface GalleryMediaItem {
  id: string;
  albumId: string;
  mediaType: 'image' | 'video';
  url: string;
  caption: string;
  sortOrder: number;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  category: string;
  description: string;
  coverUrl: string;
  isPublished: boolean;
  media: GalleryMediaItem[];
}

export interface EnquiryFollowup {
  id: string;
  enquiryId: string;
  note: string;
  callOutcome: string;
  followupDate: string | null;
  recordedByName: string;
  createdAt: string;
}

export interface EnquiryItem {
  id: string;
  studentName: string;
  parentName: string;
  phone: string;
  email: string;
  courseInterested: string;
  currentClass: string;
  preferredBatch: string;
  message: string;
  source: string;
  status: EnquiryStatus;
  assignedTo: string | null;
  assignedToName?: string | null;
  nextFollowupDate: string | null;
  createdAt: string;
  updatedAt: string;
  followups?: EnquiryFollowup[];
}

export interface ActivityLogItem {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  ipAddress: string;
  createdAt: string;
}

export interface StudentRecord {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  parentName: string;
  parentPhone: string;
  courseId: string | null;
  courseTitle?: string | null;
  batchId: string | null;
  batchName?: string | null;
  ntaPulseExternalId: string | null;
  rfidCardUid?: string | null;
  enrollmentStatus: string;
  createdAt: string;
}

export interface AttendanceEventRecord {
  id: string;
  studentId: string;
  cardUid: string;
  eventType: 'ENTRY' | 'EXIT';
  readerId: string;
  campusGate: string;
  recordedAt: string;
  parentNotified: boolean;
}

export interface ExamResultRecord {
  id: string;
  studentId: string;
  ntaPulseExamId: string;
  examTitle: string;
  examDate: string;
  maxMarks: number;
  obtainedMarks: number;
  percentile: number | null;
  rankInBatch: number | null;
  subjectBreakdown: Record<string, number>;
  syncedAt: string;
}
