# Insiders Media — Lead Capture Landing Page

A single-page, dark-themed, conversion-focused landing page for an AI automation agency targeting insurance agency owners. One goal: capture lead → redirect to Notion playbook.

## Page layout (top → bottom, centered, max-width 480px)

1. **Logo** — `/public/logo.png`, 56px height, top center, no background.
2. **Gradient-border pill badge** — "Free Playbook for Insurance Agency Owners".
3. **Headline (white, bold, large)** — "Your Agency Is Generating Leads. You're Just Losing Them Before Your Team Picks Up the Phone."
   - Subtle deep-purple radial glow behind it, low opacity.
4. **Subheadline (muted)** — 47-minute response time copy, ending with "…3-workflow AI system fixing that."
5. **Three checkmark bullets** (checkmarks use blue→purple gradient):
   - Speed to Lead workflow (under 8 seconds)
   - Database Reactivation system
   - No-Show Recovery AI (40% rescue)
6. **Centered prompt** — "Where should we send your free access?"
7. **Form card** (`#141414`, 1px `#2a2a2a` border, rounded):
   - Full Name → "Your name"
   - Email Address → "Your email"
   - Company Name → "Your Company name"
   - Inputs: `#1e1e1e` fill, white text, border glows blue (`#4FC3F7`) on focus.
   - Submit button: full-width, bold, large, gradient `#4FC3F7 → #9B59B6` left→right, rounded, generous padding, hover = brightness up + soft gradient glow.
   - Microcopy below: "No spam. No pitch calls. Just the playbook." (muted, small).

## Brand & design tokens

- Background: `#0a0a0a`
- Card bg: `#141414`, border `#2a2a2a`
- Input bg: `#1e1e1e`
- Text: `#FFFFFF` primary, `#A0A0A0` muted
- Gradient (badge border, checkmarks, button): `#4FC3F7 → #9B59B6`
- Font: Inter (loaded via Google Fonts)
- Mobile-first, fully responsive
- No nav, no footer, no stock images, no illustrations

## Form behavior

1. Validate inputs client-side with zod (name 1–100, valid email ≤255, company 1–100; trimmed).
2. Insert row into Supabase `leads` table.
3. On success → `window.location.href = "https://rift-currant-80d.notion.site/How-Insurance-Agencies-Book-30-50-More-Appointments-With-AI-Without-Hiring-Reps-or-Spending-More-o-352d5acd3e0081869eace8f20e232b1d?source=copy_link"`.
4. On error → toast (sonner) with friendly message; button shows loading state while submitting.

## Backend (Lovable Cloud / Supabase)

Enable Lovable Cloud and create the `leads` table via migration:

```text
leads
├── id           uuid pk default gen_random_uuid()
├── full_name    text not null
├── email        text not null
├── company_name text not null    (stored snake_case; spec's "Company_name" normalized)
└── created_at   timestamptz default now()
```

RLS:
- Enable RLS on `leads`.
- Policy: allow `INSERT` for `anon` and `authenticated` (public lead capture).
- No `SELECT` policy → anonymous visitors cannot read submitted leads (protects PII).

Supabase client: use the auto-generated `src/integrations/supabase/client.ts` from Lovable Cloud (no hardcoded keys, no manual env wiring needed — Lovable Cloud handles credentials securely).

> Note on the spec's `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`: Lovable projects don't use `.env` files. Lovable Cloud auto-provisions and injects the publishable Supabase URL/key into the generated client, which satisfies the "no hardcoded keys" requirement.

## Favicon & tab branding

- Copy uploaded logo to `public/logo.png` and `public/favicon.png`.
- Update `index.html`: `<link rel="icon" href="/favicon.png" type="image/png">`, page `<title>` = "Insiders Media — Free Playbook for Insurance Agencies", plus matching meta description and OG tags.

## Files touched

- `index.html` — title, favicon, meta, Inter font.
- `src/index.css` — keep design tokens; add Inter as the base font.
- `src/pages/Index.tsx` — full landing page (replace placeholder).
- `src/components/LeadForm.tsx` — form card with zod validation + Supabase insert + redirect.
- `public/logo.png`, `public/favicon.png` — from upload.
- New Supabase migration — `leads` table + RLS insert policy.

## Out of scope

- Analytics, A/B testing, email confirmations, admin view of leads, auth, multi-page routing.
