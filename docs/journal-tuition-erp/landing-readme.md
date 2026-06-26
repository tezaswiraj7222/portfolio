# EduSyn Website

Marketing landing page for EduSyn - Modern Tuition ERP.

**Live URL:** https://edusyn.online

## Tech Stack

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Deployed on Vercel**

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/                  # Pages and route-level config
│   ├── page.tsx          # Landing page
│   ├── trial/page.tsx    # Trial signup
│   ├── layout.tsx        # Root layout (Inter font, global metadata)
│   ├── sitemap.ts        # Programmatic sitemap
│   ├── robots.ts         # Programmatic robots.txt
│   └── not-found.tsx     # Custom 404
├── components/
│   ├── layout/           # Header, Footer, MobileMenu, Logo
│   ├── landing/          # Hero, Stats, Features, Benefits, Demo, CTA
│   ├── trial/            # TrialMarketingPanel, TrialFormPanel, SuccessState
│   └── icons.tsx         # SVG icon components
├── hooks/                # useSlugValidation, useRecaptcha
└── lib/                  # constants, utils
```

## Environment Variables (Optional)

```
NEXT_PUBLIC_API_BASE_URL=https://api.coaching.edusyn.online/api/v1
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=your-site-key
```

Defaults are baked in for production use.

## Build

```bash
npm run build
npm start
```
