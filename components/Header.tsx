'use client';

import MerckLogo from '@/components/MerckLogo';

interface HeaderProps {
  onHomeClick: () => void;
  className?: string;
}

export default function Header({ onHomeClick, className = '' }: HeaderProps) {
  return (
    <header
      className={`w-full py-5 px-4 flex items-center justify-between bg-merck-teal select-none ${className}`}
    >
      <button
        type="button"
        onClick={onHomeClick}
        className="px-5 py-4 border border-white/30 rounded-lg text-white transition-all active:scale-95"
        aria-label="Return to Start Screen"
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 13 15"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M-1.94758e-05 14.26V5.76L6.13998 9.53674e-07L12.28 5.76V14.26H-1.94758e-05ZM1.41998 12.84H10.86V6.22L6.13998 1.8L1.41998 6.22V12.84Z" fill="currentColor" />
        </svg>
      </button>

      <div className="flex justify-center items-center">
        <button
          type="button"
          onClick={onHomeClick}
          aria-label="Return to Start Screen"
        ><MerckLogo width={160} /></button>
      </div>

      <div className="px-5 py-4 border border-transparent rounded-lg" aria-hidden="true">
        <div className="w-4 h-4"></div>
      </div>
    </header>
  );
}