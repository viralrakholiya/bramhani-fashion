'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useUIStore } from '@/store/ui';

const emptySubscribe = () => () => {};

export function AnnouncementBar() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isVisible = useUIStore((s) => s.isAnnouncementVisible);
  const dismiss = useUIStore((s) => s.dismissAnnouncement);
  const [index, setIndex] = useState(0);
  const siteConfig = useSiteConfig();
  const messages = siteConfig.announcements;

  const shouldShow = hydrated ? isVisible : true;

  useEffect(() => {
    if (!shouldShow || messages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [shouldShow, messages.length]);

  if (!shouldShow || messages.length === 0) return null;

  const current = messages[index];

  return (
    <div className="relative bg-primary text-primary-foreground">
      <div className="mx-auto flex h-9 max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() =>
            setIndex((prev) => (prev - 1 + messages.length) % messages.length)
          }
          aria-label="Previous announcement"
          className="hidden sm:inline-flex h-6 w-6 items-center justify-center opacity-75 hover:opacity-100 transition-opacity"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex-1 overflow-hidden text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="truncate px-2 text-[11px] font-medium uppercase tracking-[0.14em]"
            >
              {current.href ? (
                <Link
                  href={current.href}
                  className="hover:underline underline-offset-4"
                >
                  {current.text}
                </Link>
              ) : (
                <span>{current.text}</span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % messages.length)}
            aria-label="Next announcement"
            className="hidden sm:inline-flex h-6 w-6 items-center justify-center opacity-75 hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close announcement bar"
            className="inline-flex h-6 w-6 items-center justify-center opacity-75 hover:opacity-100 transition-opacity"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
