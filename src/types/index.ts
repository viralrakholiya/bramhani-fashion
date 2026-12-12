export * from './product';
export * from './cart';
export * from './order';

export interface Review {
  id: string;
  productId: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  verifiedPurchase: boolean;
  sizePurchased?: string;
  createdAt: string;
}

export interface MegaMenuLink {
  label: string;
  href: string;
  badge?: string;
}

export interface MegaMenuColumn {
  title: string;
  links: MegaMenuLink[];
}

export interface MenuItem {
  id: string;
  label: string;
  href: string;
  featuredImage?: {
    src: string;
    alt: string;
    title: string;
    href: string;
  };
  columns?: MegaMenuColumn[];
}

export interface StaticPageContent {
  slug: string;
  title: string;
  subtitle: string;
  seoTitle?: string;
  seoDesc?: string;
  updatedAt: string;
  sections: {
    heading: string;
    body: string[];
  }[];
  faqs?: {
    question: string;
    answer: string;
  }[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readTime: string;
  image: string;
  author: string;
  content: string[];
}
