'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ImageBox } from '@/components/ui/ImageBox';
import { cn } from '@/lib/utils';

export interface ProductGalleryProps {
  images: string[];
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const safeImages = images.length
    ? images
    : ['/images/products/placeholder.jpg'];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isLightboxZoomed, setIsLightboxZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxPan, setLightboxPan] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const goPrev = useCallback(() => {
    setActiveIndex(
      (prev) => (prev - 1 + safeImages.length) % safeImages.length
    );
  }, [safeImages.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % safeImages.length);
  }, [safeImages.length]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
        setIsLightboxZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isLightboxOpen, goPrev, goNext]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleLightboxMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isLightboxZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLightboxPan({ x, y });
  };

  const openLightbox = () => {
    setIsLightboxZoomed(false);
    setIsLightboxOpen(true);
  };

  return (
    <>
      <div className="lg:sticky lg:top-24 flex flex-col-reverse sm:flex-row gap-4">
        {/* Thumbnails */}
        <div className="flex sm:flex-col gap-2.5 overflow-x-auto no-scrollbar sm:w-20 shrink-0">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              className={cn(
                'relative aspect-[3/4] w-16 sm:w-full shrink-0 overflow-hidden rounded-theme border bg-surface transition-all',
                activeIndex === idx
                  ? 'border-primary ring-1 ring-primary'
                  : 'border-border opacity-70 hover:opacity-100'
              )}
            >
              <ImageBox
                src={src}
                alt={`${title} thumbnail ${idx + 1}`}
                sizes="80px"
                className="h-full w-full"
                imageClassName="object-top"
              />
            </button>
          ))}
        </div>

        {/* Main Gallery Stage */}
        <div className="relative flex-1">
          <div
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseMove={handleMouseMove}
            onClick={openLightbox}
            className="group relative aspect-[3/4] w-full cursor-zoom-in overflow-hidden rounded-theme bg-surface"
          >
            <ImageBox
              src={safeImages[activeIndex]}
              alt={title}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-full w-full"
              imageStyle={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
              imageClassName={cn(
                'object-top transition-transform duration-300 ease-out',
                isHovering && 'scale-150 motion-reduce:scale-100'
              )}
            />

            {/* Top-left Zoom In icon */}
            <button
              type="button"
              aria-label="Open full-screen gallery zoom"
              onClick={(e) => {
                e.stopPropagation();
                openLightbox();
              }}
              className="absolute left-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/95 text-foreground shadow-editorial ring-1 ring-foreground/10 transition-transform hover:scale-105 hover:text-primary"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            {/* Slide counter badge top-right */}
            {safeImages.length > 1 && (
              <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-foreground shadow-xs">
                {activeIndex + 1} / {safeImages.length}
              </span>
            )}

            {/* Left / Right Slide Arrows directly on main stage */}
            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous product image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-editorial transition-all hover:bg-primary hover:text-primary-foreground sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next product image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-editorial transition-all hover:bg-primary hover:text-primary-foreground sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Fancybox-style Full-Screen Lightbox Portaled to document.body above all headers */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isLightboxOpen && (
              <div
                className="fixed inset-0 z-[100] flex flex-col bg-foreground/95 text-background backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-label={`${title} gallery lightbox`}
              >
                {/* Top Toolbar */}
                <div className="flex items-center justify-between px-4 sm:px-8 py-4 border-b border-background/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="rounded-full bg-background/10 px-3 py-1 text-xs font-medium tracking-wider">
                      {activeIndex + 1} / {safeImages.length}
                    </span>
                    <p className="hidden sm:block truncate text-sm text-background/75">
                      {title}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsLightboxZoomed((z) => !z)}
                      aria-label={isLightboxZoomed ? 'Zoom out' : 'Zoom in'}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-background/20 bg-background/10 px-3.5 text-xs font-medium text-background hover:bg-background/20 transition-colors"
                    >
                      {isLightboxZoomed ? (
                        <>
                          <ZoomOut className="h-4 w-4" />
                          <span>Reset Zoom</span>
                        </>
                      ) : (
                        <>
                          <ZoomIn className="h-4 w-4" />
                          <span>Zoom In</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsLightboxOpen(false);
                        setIsLightboxZoomed(false);
                      }}
                      aria-label="Close gallery"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-background/20 bg-background/10 text-background hover:bg-background/20 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Main Center Stage */}
                <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
                  {safeImages.length > 1 && (
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous image"
                      className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-background/20 bg-foreground/80 text-background hover:bg-background hover:text-foreground transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  )}

                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0.5, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    onMouseMove={handleLightboxMove}
                    onClick={() => setIsLightboxZoomed((z) => !z)}
                    className={cn(
                      'relative aspect-[3/4] h-full max-h-[75vh] w-auto max-w-full overflow-hidden rounded-theme bg-foreground',
                      isLightboxZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                    )}
                  >
                    <ImageBox
                      src={safeImages[activeIndex]}
                      alt={`${title} view ${activeIndex + 1}`}
                      sizes="90vh"
                      className="h-full w-full"
                      imageStyle={{
                        transformOrigin: `${lightboxPan.x}% ${lightboxPan.y}%`,
                      }}
                      imageClassName={cn(
                        'object-top transition-transform duration-300 ease-out',
                        isLightboxZoomed && 'scale-[2] motion-reduce:scale-100'
                      )}
                    />
                  </motion.div>

                  {safeImages.length > 1 && (
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next image"
                      className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-background/20 bg-foreground/80 text-background hover:bg-background hover:text-foreground transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  )}
                </div>

                {/* Bottom Thumbnail Strip */}
                {safeImages.length > 1 && (
                  <div className="flex items-center justify-center gap-2.5 border-t border-background/10 px-4 py-3 overflow-x-auto">
                    {safeImages.map((src, idx) => (
                      <button
                        key={`lb-${src}-${idx}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={cn(
                          'relative h-16 w-12 shrink-0 overflow-hidden rounded-theme border transition-all',
                          activeIndex === idx
                            ? 'border-background ring-2 ring-background/50 opacity-100'
                            : 'border-background/20 opacity-50 hover:opacity-90'
                        )}
                      >
                        <ImageBox
                          src={src}
                          alt={`Thumbnail ${idx + 1}`}
                          sizes="48px"
                          className="h-full w-full"
                          imageClassName="object-top"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
