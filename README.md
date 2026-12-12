# Bramhani Fashion — Reusable Editorial Storefront

A production-grade, white-label fashion e-commerce storefront built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Zustand**, **Framer Motion**, **Embla Carousel**, and **React Hook Form + Zod**.

Designed as a reusable storefront template for any fashion category (kurtis, sarees, menswear, kidswear, jewellery, footwear) with zero hardcoded brand colors, menus, or categories inside UI components.

---

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 1. How to Change Brand Colors, Button Shape, Logo & Fonts

### Brand Colors & Button Style
Open [`src/config/theme.ts`](src/config/theme.ts) and edit `defaultTheme`:

- **`colors.primary`**: Replace `#7A1F2B` with your logo's primary hex color, and adjust `colors.primaryHover` accordingly. Because `src/app/layout.tsx` calls `getTheme()` and injects CSS variables (`--color-primary`, `--color-surface`, etc.) mapped in [`tailwind.config.ts`](tailwind.config.ts), the entire site updates from this single place.
- **`buttonStyle`**: Switch between `'square' | 'rounded' | 'pill'` to restyle every `<Button>` and form input globally.
- **Future Admin/Database Theme**: Update `getTheme()` in [`src/config/theme.ts`](src/config/theme.ts) to fetch theme JSON from your database or CMS—`src/app/layout.tsx` already awaits `getTheme()` on every render.

### Store Name, Logo, Currency & Feature Toggles
Open [`src/config/site.ts`](src/config/site.ts):

- **`brand`**: Change `name`, `tagline`, `logoLight`, `logoDark`, and `logoPosition` (`'center'` or `'left'`).
- **Logos**: Replace `public/images/brand/logo.svg`, `logo-dark.svg`, `favicon.ico`, and `og-image.jpg`.
- **`currency` & `shipping`**: Change currency (`INR` / `en-IN` or `USD` / `en-US`), `freeThreshold`, and `standardFee`.
- **`features`**: Toggle `wishlist`, `reviews`, `pincodeChecker`, `whatsappButton`, `newsletter`, and `blog` with `true` or `false`.

### Fonts
Fonts are loaded via `next/font/google` in [`src/app/layout.tsx`](src/app/layout.tsx) (`Playfair_Display` for headings via `--font-heading` and `Inter` for body via `--font-body`). Swap the Google font imports in `src/app/layout.tsx` to change storefront typography without editing any component.

---

## 2. How to Edit Menus, Home Sections & Collection Filters

- **Header Navigation & Mega Menu**: Edit [`src/data/menu.json`](src/data/menu.json) to add or reorder top-level menu items, multi-column sublinks, badges, and featured mega-menu editorial cards.
- **Home Page Content & Section Order**:
  - Edit content (hero slides, USP items, category tiles, promo banner, occasion tiles, testimonials, Instagram gallery) in [`src/data/home.json`](src/data/home.json).
  - Reorder or remove sections by editing `homeSectionOrder` in [`src/config/site.ts`](src/config/site.ts).
- **Collections & Configurable Filters**: Edit [`src/data/collections.json`](src/data/collections.json). Each collection defines its own `filterGroups` array (`color`, `category`, `fabric`, `occasion`, `pattern`, `price`, `size`, `style`, `sleeveLength`, `neck`, `availability`, `discount`), so kurta collections can show `Sleeve Length` and `Neckline` while footwear shows `Shoe Size (EU)`.

---

## 3. How to Connect a Real Database (Prisma / Postgres / MySQL)

All components and pages read data exclusively through functions in `src/services/`:

- [`src/services/products.ts`](src/services/products.ts) (`getProducts`, `getProductBySlug`, `getAvailableFilters`, `getRelatedProducts`, `getHomeProductCarousels`)
- [`src/services/collections.ts`](src/services/collections.ts) (`getCollections`, `getCollectionBySlug`)
- [`src/services/orders.ts`](src/services/orders.ts) (`getOrders`, `getOrderByIdOrNumber`)
- [`src/services/reviews.ts`](src/services/reviews.ts) (`getReviewsByProductId`, `getRatingBreakdown`)
- [`src/services/content.ts`](src/services/content.ts) (`getMenu`, `getHomeContent`, `getStaticPage`, `getBlogPosts`)

To connect Prisma or Drizzle:
1. Define your schema matching the interfaces in `src/types/`.
2. Replace the JSON imports inside `src/services/*.ts` with database queries keeping the same return signatures.
3. Update `src/app/api/checkout/route.ts` and `src/app/api/pincode/route.ts` to persist orders and query your courier serviceability API.
4. No React components or route pages need to change.

---

## 4. How to Add a New Page

### Content / Policy Page (No Code Required)
Add an entry to [`src/data/pages.json`](src/data/pages.json) with a unique `slug`, `title`, `subtitle`, and `sections`. It is automatically statically generated at `/pages/<slug>` and included in `/sitemap.xml`.

### Custom Route Page
Create `src/app/(shop)/your-route/page.tsx` using `<Container>`, `<Breadcrumb>`, and `buildMetadata()` from `src/lib/seo.ts`.

---

## 5. Transactional Emails (Nodemailer)

Order confirmation, store-owner new-order, and shipped notification emails live in [`src/lib/email/`](src/lib/email/) (`send.ts` and `templates/`), styled from the database `"site"` and `"theme"` settings.

### Environment Variables

Configure these in `.env`:

| Variable | Description |
| --- | --- |
| `SMTP_HOST` | SMTP server hostname (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | SMTP port (`465` uses TLS/SSL; `587` uses STARTTLS) |
| `SMTP_USER` | SMTP username / sender email address |
| `SMTP_PASS` | SMTP password or app password (never logged) |
| `EMAIL_FROM_NAME` | Sender display name (falls back to the store name in `"site"` settings) |
| `OWNER_NOTIFY_EMAIL` | Recipient for new-order owner alerts (falls back to `contact.email` in `"site"` settings) |

### Testing Emails in Development

In development (`NODE_ENV === "development"`), `POST /api/email/test` sends a sample order confirmation email to any address you provide (returns `404` in production):

```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{"to":"you@example.com"}'
```
