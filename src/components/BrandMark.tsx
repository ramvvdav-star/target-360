import { useState } from 'react';
import { BookOpen } from 'lucide-react';

export function BrandMark({
  logoUrl,
  name,
  darkText = true,
}: {
  logoUrl?: string;
  name?: string;
  darkText?: boolean;
}) {
  const displayName = name || 'TARGET 360 INSTITUTE';
  if (logoUrl) {
    return (
      <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <img
          src={logoUrl}
          alt={displayName}
          referrerPolicy="no-referrer"
          className="h-8 w-auto object-contain rounded"
        />
        <span
          className={`font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${
            darkText ? 'text-slate-950' : 'text-white'
          }`}
        >
          {displayName}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="8" fill="#0B1528" />
        <circle cx="18" cy="18" r="10.5" stroke="#3B82F6" strokeWidth="2" />
        <circle cx="18" cy="18" r="5.5" stroke="#93C5FD" strokeWidth="1.75" />
        <circle cx="18" cy="18" r="2.2" fill="#F59E0B" />
        <path d="M18 4.5V8.5M18 27.5V31.5M4.5 18H8.5M27.5 18H31.5" stroke="#60A5FA" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      <span
        className={`font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${
          darkText ? 'text-slate-950' : 'text-white'
        }`}
      >
        {displayName}
      </span>
    </span>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-slate-200 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-8 h-8 text-blue-400 mb-2" strokeWidth={1.5} />
        <span className="font-display text-sm font-semibold tracking-tight text-white">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
