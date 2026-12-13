import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  STATIC_BOOTSTRAP_DATA,
  type PublicBootstrapPayload,
  type PublishedPageSummary,
} from '../data/staticPortalData.ts';

export type { PublishedPageSummary, PublicBootstrapPayload };

interface InstituteContextValue {
  data: PublicBootstrapPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const InstituteContext = createContext<InstituteContextValue>({
  data: STATIC_BOOTSTRAP_DATA,
  loading: false,
  error: null,
  refresh: async () => {},
});

export function InstituteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicBootstrapPayload | null>(STATIC_BOOTSTRAP_DATA);

  const refresh = useCallback(async () => {
    setData({ ...STATIC_BOOTSTRAP_DATA });
  }, []);

  return (
    <InstituteContext.Provider value={{ data, loading: false, error: null, refresh }}>
      {children}
    </InstituteContext.Provider>
  );
}

export function useInstitute() {
  return useContext(InstituteContext);
}
