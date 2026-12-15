import React, { useState } from 'react';
import { CAPYBARA_ASSETS, CapybaraPose } from '../data/assets';

interface CapybaraAvatarProps {
  pose: CapybaraPose;
  alt: string;
  className?: string;
}

export const CapybaraAvatar: React.FC<CapybaraAvatarProps> = ({ pose, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 via-amber-50 to-teal-50 border-2 border-[#0a6962]/20 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg className="h-16 w-16" viewBox="0 0 64 64" fill="none">
          <ellipse cx="32" cy="38" rx="22" ry="17" fill="#d9a066" stroke="#0a6962" strokeWidth="2.5" />
          <circle cx="16" cy="24" r="5.5" fill="#c2884f" stroke="#0a6962" strokeWidth="2" />
          <circle cx="48" cy="24" r="5.5" fill="#c2884f" stroke="#0a6962" strokeWidth="2" />
          <circle cx="24" cy="35" r="2.2" fill="#1e293b" />
          <circle cx="40" cy="35" r="2.2" fill="#1e293b" />
          <path d="M28 43 Q32 47 36 43" stroke="#0a6962" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="17" r="7" fill="#ff7c00" stroke="#0a6962" strokeWidth="2" />
        </svg>
        <span className="mt-1 text-xs font-semibold text-[#0a6962]">Học trò chăm học</span>
      </div>
    );
  }

  return (
    <img
      src={CAPYBARA_ASSETS[pose]}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover select-none ${className}`}
    />
  );
};
