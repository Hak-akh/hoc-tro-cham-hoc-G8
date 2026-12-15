import React from 'react';

export const ChillBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none no-print"
    >
      {/* Subtle vivid pastel rainbow aurora orbs for chill ambient mood against crisp #fdfdfd paper */}
      <div
        className="animate-chill-drift absolute -top-28 -left-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{
          background: 'radial-gradient(circle, #ff7c00 0%, #ffd000 55%, transparent 75%)',
        }}
      />
      <div
        className="animate-chill-float absolute top-1/4 -right-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{
          animationDelay: '1.8s',
          background: 'radial-gradient(circle, #00c896 0%, #00a3ff 60%, transparent 78%)',
        }}
      />
      <div
        className="animate-chill-drift absolute -bottom-24 left-1/3 h-80 w-80 rounded-full opacity-20 blur-3xl"
        style={{
          animationDelay: '3.2s',
          background: 'radial-gradient(circle, #ff4d6d 0%, #a855f7 55%, transparent 78%)',
        }}
      />

      {/* Cute floating hand-drawn sketchnote doodles (tangerine, stars, clouds, pencil) */}
      <svg
        className="animate-chill-float absolute top-24 left-[6%] h-12 w-12 opacity-35 hidden md:block"
        style={{ animationDelay: '0.5s' }}
        viewBox="0 0 64 64"
        fill="none"
      >
        {/* Cute tangerine doodle */}
        <circle cx="32" cy="36" r="18" fill="#ff9e3d" stroke="#0a6962" strokeWidth="2.5" />
        <path d="M32 18 C32 12, 39 10, 44 13 C41 18, 36 19, 32 18 Z" fill="#10b981" stroke="#0a6962" strokeWidth="2" />
        <path d="M32 18 L32 12" stroke="#0a6962" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="25" cy="31" r="2.2" fill="#fff7ed" />
      </svg>

      <svg
        className="animate-chill-float absolute top-40 right-[8%] h-14 w-14 opacity-30 hidden lg:block"
        style={{ animationDelay: '2.1s' }}
        viewBox="0 0 64 64"
        fill="none"
      >
        {/* Fluffy sketchnote cloud */}
        <path
          d="M16 44 H48 C53 44 56 40 56 35 C56 30.5 52.5 27 48 27 C46.5 20 40 16 33 17 C27 18 23 22 22 27 C17 27 12 30.5 12 36 C12 40.5 13.5 44 16 44 Z"
          fill="#e0f2fe"
          stroke="#0a6962"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        className="animate-chill-float absolute bottom-28 left-[9%] h-10 w-10 opacity-35 hidden lg:block"
        style={{ animationDelay: '1.2s' }}
        viewBox="0 0 48 48"
        fill="none"
      >
        {/* Sparkle 4-point star */}
        <path
          d="M24 4 L28 20 L44 24 L28 28 L24 44 L20 28 L4 24 L20 20 Z"
          fill="#fde047"
          stroke="#ff7c00"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        className="animate-chill-float absolute bottom-20 right-[7%] h-12 w-12 opacity-30 hidden md:block"
        style={{ animationDelay: '2.8s' }}
        viewBox="0 0 64 64"
        fill="none"
      >
        {/* Cute mini Học trò chăm học silhouette head doodle */}
        <ellipse cx="32" cy="36" rx="20" ry="15" fill="#d6a574" stroke="#0a6962" strokeWidth="2.2" />
        <circle cx="17" cy="24" r="5" fill="#c28e5c" stroke="#0a6962" strokeWidth="2" />
        <circle cx="47" cy="24" r="5" fill="#c28e5c" stroke="#0a6962" strokeWidth="2" />
        <circle cx="24" cy="34" r="2" fill="#0a6962" />
        <circle cx="40" cy="34" r="2" fill="#0a6962" />
        <path d="M28 41 Q32 45 36 41" stroke="#0a6962" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="18" r="6" fill="#ff7c00" stroke="#0a6962" strokeWidth="2" />
      </svg>
    </div>
  );
};
