export interface AnnouncementItem {
  id: string;
  text: string;
  href?: string;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterSeoGroup {
  title: string;
  links: FooterLink[];
}

export interface SocialLink {
  platform: 'instagram' | 'facebook' | 'pinterest' | 'youtube' | 'twitter';
  href: string;
  label: string;
}

export type HomeSectionKey =
  | 'hero'
  | 'usp'
  | 'categories'
  | 'newArrivals'
  | 'promoBanner'
  | 'bestsellers'
  | 'occasions'
  | 'featured'
  | 'carousel'
  | 'testimonials'
  | 'instagram'
  | 'newsletter';

export interface SiteConfig {
  brand: {
    name: string;
    shortName: string;
    tagline: string;
    description: string;
    logoLight: string;
    logoDark: string;
    favicon?: string;
    ogImage: string;
    logoPosition: 'left' | 'center';
  };
  currency: {
    code: string;
    symbol: string;
    locale: string;
  };
  shipping: {
    freeThreshold: number;
    standardFee: number;
    expressFee: number;
    codFee: number;
    codEnabled?: boolean;
    defaultEstimatedDays?: string;
  };
  payments: {
    codEnabled: boolean;
    onlineEnabled: boolean;
    provider: 'razorpay' | 'stripe' | 'cashfree' | 'phonepe' | 'custom';
    upiEnabled: boolean;
  };
  contact: {
    email: string;
    phone: string;
    whatsappNumber: string;
    whatsappPrefill: string;
    address: string;
    hours: string;
  };
  announcements: AnnouncementItem[];
  features: {
    wishlist: boolean;
    reviews: boolean;
    pincodeChecker: boolean;
    whatsappButton: boolean;
    newsletter: boolean;
    blog: boolean;
    quickView?: boolean;
  };
  homeSectionOrder: HomeSectionKey[];
  footerColumns: FooterColumn[];
  footerSeoGroups: FooterSeoGroup[];
  socialLinks: SocialLink[];
  paymentIcons: { name: string; src: string }[];
  defaultSeo: {
    titleTemplate: string;
    defaultTitle: string;
    defaultDescription: string;
  };
}

export const siteConfig: SiteConfig = {
  brand: {
    name: 'Your Store',
    shortName: 'Store',
    tagline: 'Timeless silhouettes crafted for everyday elegance',
    description:
      'Thoughtfully crafted apparel and everyday wardrobe essentials designed for comfort, quality, and modern style.',
    logoLight: '',
    logoDark: '',
    favicon: '/images/brand/favicon.ico',
    ogImage: '/images/brand/og-image.jpg',
    logoPosition: 'center',
  },
  currency: {
    code: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
  shipping: {
    freeThreshold: 1999,
    standardFee: 99,
    expressFee: 199,
    codFee: 0,
    codEnabled: true,
    defaultEstimatedDays: '4–6 business days',
  },
  payments: {
    codEnabled: true,
    onlineEnabled: false,
    provider: 'razorpay',
    upiEnabled: false,
  },
  contact: {
    email: 'support@example.com',
    phone: '',
    whatsappNumber: '',
    whatsappPrefill: 'Hi, I need help choosing an item or checking an order.',
    address: '',
    hours: 'Mon – Sat, 10:00 AM – 7:00 PM',
  },
  announcements: [
    {
      id: 'free-shipping',
      text: 'Complimentary shipping on qualifying orders',
      href: '/collections/all',
    },
    {
      id: 'new-arrivals',
      text: 'Explore our latest seasonal arrivals — Shop the collection',
      href: '/collections/new-arrivals',
    },
    {
      id: 'subscribe-updates',
      text: 'Subscribe to our newsletter for new arrivals, restocks & updates',
      href: '/collections/new-arrivals',
    },
  ],
  features: {
    wishlist: true,
    reviews: true,
    pincodeChecker: true,
    whatsappButton: true,
    newsletter: true,
    blog: true,
    quickView: true,
  },
  homeSectionOrder: [
    'hero',
    'usp',
    'categories',
    'newArrivals',
    'promoBanner',
    'bestsellers',
    'occasions',
    'featured',
    'testimonials',
    'instagram',
    'newsletter',
  ],
  footerColumns: [
    {
      title: 'Shop',
      links: [
        { label: 'New Arrivals', href: '/collections/new-arrivals' },
        { label: 'Bestsellers', href: '/collections/bestsellers' },
        { label: 'Featured', href: '/collections/featured' },
        { label: 'All Products', href: '/collections/all' },
      ],
    },
    {
      title: 'Customer Care',
      links: [
        { label: 'Track Your Order', href: '/track-order' },
        { label: 'Shipping & Delivery', href: '/pages/shipping' },
        { label: 'Returns & Exchanges', href: '/pages/returns' },
        { label: 'FAQs', href: '/pages/faq' },
        { label: 'Contact Us', href: '/pages/contact' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/pages/about' },
        { label: 'The Journal', href: '/blog' },
        { label: 'Privacy Policy', href: '/pages/privacy' },
        { label: 'Terms & Conditions', href: '/pages/terms' },
      ],
    },
  ],
  footerSeoGroups: [],
  socialLinks: [],
  paymentIcons: [
    { name: 'UPI', src: '/images/payments/upi.svg' },
    { name: 'Visa', src: '/images/payments/visa.svg' },
    { name: 'Razorpay', src: '/images/payments/razorpay.svg' },
    { name: 'Cash on Delivery', src: '/images/payments/cod.svg' },
  ],
  defaultSeo: {
    titleTemplate: '%s | Your Store',
    defaultTitle: 'Your Store — Curated Apparel & Essentials',
    defaultDescription:
      'Shop curated apparel, seasonal arrivals, and everyday essentials crafted for comfort and lasting quality.',
  },
};
