'use client';

import { ReactNode } from 'react';

interface BottomBarProps {
  children: ReactNode;
  className?: string;
}

export default function BottomBar({
  children,
  className = '',
}: BottomBarProps) {
  return (
    <footer
      className={`w-full p-10 flex justify-center items-center bg-merck-blue select-none ${className}`}
    >
      {children}
    </footer>
  );
}