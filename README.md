# Golicit Services website

Next.js (App Router), TypeScript and Tailwind CSS. Dark, cinematic design: a three.js particle hero, GSAP ScrollTrigger animation and Lenis smooth scrolling, all loaded after first paint and switched off for visitors who prefer reduced motion.

Where motion lives: `src/components/Motion.tsx` (scroll effects driven by `data-*` attributes), `src/components/idea-flow/` (the three.js hero), `src/components/spark/` (Spark, the site guide) and `src/app/globals.css` (tokens and styles).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
```

## Before going live

### 1. Connect the contact form (required)

Until this is done the form does not deliver anything. It tells the visitor sending is unavailable and offers email and phone instead.

Set **one** of these in the hosting environment (see `.env.example`):

| Option | Variables |
| --- | --- |
| Email through [Resend](https://resend.com) | `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (domain verified in Resend) |
| Webhook (Zapier, Make, Apps Script, CRM) | `CONTACT_WEBHOOK_URL` |

Redeploy, send a test message and confirm it arrives.

The built-in rate limit is per server instance. Add a firewall rule at the host if spam appears.

### 2. Confirm these facts

All are in `src/content/site.ts`.

- `figures`: 10+ clients, 10+ projects, 5+ team members, 3+ years (copied from the previous site).
- `openings`: the two roles listed on the previous site.
- `company.socials`: LinkedIn, X and Facebook addresses.
- `company.cin`: taken from public company registry listings.
- Privacy policy (`src/app/privacy/page.tsx`): the old text gave `support@golicit.com`; this site uses `support@golicit.in`. The policy mentions cookies and analytics, but this site sets none.

## Updating content

| To change | Edit |
| --- | --- |
| Company details, services, products, industries, process | `src/content/site.ts` |
| Add a client case study | `projects` in `src/content/site.ts`, image in `public/work/`. Publish only with the client's permission. |
| Add a product demo or website link | `url` on that product |
| Colours and type | the tokens at the top of `src/app/globals.css` |

The product screens are drawn in code and labelled as illustrative sample data. Replace them with real screenshots when available (`src/components/sections/ProductScreen.tsx`).

## Deploying

Import the repository into Vercel (where the current site is hosted), add the variables above and `NEXT_PUBLIC_SITE_URL`, check the preview address, then move the `golicit.in` domain to the new project. Old addresses `/services`, `/industries`, `/about` and `/contact` redirect to the matching sections.
