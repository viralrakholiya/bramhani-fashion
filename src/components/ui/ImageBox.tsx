'use client';

import { useState } from 'react';
import Image, { type ImageProps } from 'next/image';
import { cn } from '@/lib/utils';

const DEFAULT_FALLBACK = '/images/products/placeholder.jpg';

export interface ImageBoxProps
  extends Omit<ImageProps, 'fill' | 'src' | 'alt' | 'width' | 'height'> {
  src?: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  imageClassName?: string;
  imageStyle?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * Reusable responsive image box wrapping next/image `fill` inside a guaranteed
 * `relative` container with automatic fallback on load error.
 */
export function ImageBox({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  className,
  imageClassName,
  imageStyle,
  children,
  ...props
}: ImageBoxProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = !src || failedSrc === src ? fallbackSrc : src;

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <Image
        src={resolvedSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        style={imageStyle}
        onError={() => {
          if (src && failedSrc !== src) {
            setFailedSrc(src);
          }
        }}
        className={cn('object-cover', imageClassName)}
        {...props}
      />
      {children}
    </div>
  );
}
