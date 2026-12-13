import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AchievementItem,
  CourseItem,
  FacultyItem,
  GalleryAlbum,
  HomepageSectionConfig,
  NoticeItem,
  SiteSettings,
  StudyResourceItem,
  TestimonialItem,
} from '../types/institute.ts';
import { apiRequest } from '../lib/api.ts';

export interface PublishedPageSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
}

interface PublicBootstrapPayload {
  settings: SiteSettings;
  homepageSections: HomepageSectionConfig[];
  courses: CourseItem[];
  faculty: FacultyItem[];
  achievements: AchievementItem[];
  testimonials: TestimonialItem[];
  notices: NoticeItem[];
  gallery: GalleryAlbum[];
  publishedPages: PublishedPageSummary[];
  studyResources: StudyResourceItem[];
}

interface InstituteContextValue {
  data: PublicBootstrapPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const InstituteContext = createContext<InstituteContextValue>({
  data: null,
  loading: true,
  error: null,
  refresh: async () => {},
});

export function InstituteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicBootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const payload = await apiRequest<PublicBootstrapPayload>('/api/public/bootstrap');
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load institute portal data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <InstituteContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </InstituteContext.Provider>
  );
}

export function useInstitute() {
  return useContext(InstituteContext);
}
