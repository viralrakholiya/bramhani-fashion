'use client';

import { MessageCircle } from 'lucide-react';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';

export function WhatsAppButton() {
  const siteConfig = useSiteConfig();
  if (!siteConfig.features.whatsappButton || !siteConfig.contact.whatsappNumber) {
    return null;
  }

  const url = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    siteConfig.contact.whatsappPrefill
  )}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 left-4 lg:bottom-5 lg:left-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-editorial transition-transform duration-200 hover:scale-105 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" />
    </a>
  );
}
