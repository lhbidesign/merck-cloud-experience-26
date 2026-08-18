'use client';

import Image from 'next/image';

interface MerckLogoProps {
  width?: number;
  className?: string;
  priority?: boolean;
  alt?: string;
}

export default function MerckLogo({
  width = 450,
  className = '',
  priority = true,
  alt = 'Merck Logo',
}: MerckLogoProps) {
  return (
    <div
      className={`relative aspect-[450/132] ${className}`}
      style={width ? { width: `${width}px` } : undefined}
    >
      <Image
        src="/merck-logo.png"
        alt={alt}
        fill
        priority={priority}
        sizes={width ? `${width}px` : '(max-width: 768px) 250px, 450px'}
        className="object-contain"
      />
    </div>
  );
}