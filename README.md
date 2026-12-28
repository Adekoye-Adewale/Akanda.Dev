# Akanda.Dev — Adekoye Adewale

Official portfolio, engineering case studies, and technical blog of **Adekoye Adewale** (`Akanda.Dev`) — **Senior Full-Stack Software Engineer, Technical Lead & Platform Architect** specializing in **Security-First Enterprise ERPs**, **Fintech Marketplaces**, **Multi-Brand Design Systems**, **Headless Storefronts**, and **Multi-LLM AI Automation**.

Live site: [https://akanda.dev](https://akanda.dev)

---

## Architecture & Tech Stack

- **Framework:** Next.js 16 (App Router, Dynamic Sitemap & Robots, Server Components)
- **UI & State Architecture:** React 19 (Strict zero-`useEffect` state architecture — pure render derivation, `useSyncExternalStore`, React 19 ref cleanups, and event-handler side effects)
- **CMS & Content Delivery:** Contentful Content Delivery API v11 + Rich Text React Renderer (`portfolio` case studies & `blog` articles)
- **Motion & Smooth Scrolling:** Framer Motion + Lenis
- **Forms & Lead Capture:** React Hook Form + React Datepicker + Web3Forms + Google reCAPTCHA v3
- **SEO & Structured Data:** Canonical URLs, OpenGraph / X Cards (`@adekoye_adewale`), JSON-LD (`FAQPage`, `BlogPosting`, `CreativeWork`), and automated Contentful-backed `/sitemap.xml`

---

## Environment Configuration

Copy [`.env.example`](./.env.example) to `.env.local` and populate the required keys:

```bash
cp .env.example .env.local
```

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL (`https://akanda.dev`) |
| `CONTENTFUL_SPACE_ID` | Server | Contentful Space ID |
| `CONTENTFUL_ACCESS_TOKEN` | Server | Contentful Content Delivery API (CDA) token |
| `ENTRY_ID` | Server | Root Contentful singleton entry ID |
| `CONTENTFUL_ARTICLE__ID` | Server | Optional legacy Contentful article reference ID |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Public | Web3Forms access key for project inquiries |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | Public | Google reCAPTCHA v3 public site key |
| `ZOHO_SIQ_URL` | Server | Zoho SalesIQ widget code (`wc` parameter) |

---

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Build and verify for production:

```bash
npm run lint
npm run build
npm run start
```

---

## Connect

- **Portfolio:** [https://akanda.dev](https://akanda.dev)
- **GitHub:** [https://github.com/Adekoye-Adewale](https://github.com/Adekoye-Adewale)
- **LinkedIn:** [https://www.linkedin.com/in/adekoye-adewale](https://www.linkedin.com/in/adekoye-adewale)
- **X / Twitter:** [@adekoye_adewale](https://x.com/adekoye_adewale)
- **Email:** [info@akanda.dev](mailto:info@akanda.dev)
