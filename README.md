<div align="center">

# Aura Specialist Clinic

**A full-stack specialist healthcare platform built for trust, clarity, and seamless patient experience.**

![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## Overview

Aura Specialist Clinic is a production-grade web platform for private clinics and specialist health practices. It handles everything from patient-facing appointment booking to admin management — built with modern tooling, WCAG 2.1 AA accessibility standards, and HIPAA-adjacent data handling in mind.

Design direction: clean white + deep navy, soft mint green accent, Neue Haas Grotesk display with Source Serif 4 body text. Signature feature: an animated SVG heartbeat line in the hero.

---

## Features

### Patient-Facing
- **Homepage** — Trust-first hero with animated heartbeat line, key stats, featured services, doctor intro, and booking CTA
- **Services Page** — Categorized service listings (General Consultation, Diagnostics, Specialist Care) with description, duration, and price range
- **Doctors / Team Page** — Card grid with photo, name, specialization, qualifications, and "Book with this Doctor" CTA
- **Doctor Detail Page** — Full bio, education, certifications, areas of expertise, and availability days
- **Appointment Booking** — Multi-step flow: select service → select doctor → choose date/time → enter patient info → confirmation
- **Patient Portal** — View upcoming and past appointments (auth via Supabase magic link)
- **Blog / Health Tips** — Article listing and detail pages via MDX
- **Contact & Location** — Address, hours, embedded Google Maps, contact form

### Admin
- Appointment list with filters by doctor, date, and status
- CSV export
- Real-time slot availability (booked slots marked unavailable instantly)

### Notifications
- Confirmation email to patient on booking
- Notification email to clinic admin — both via **Resend**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database & Auth | Supabase (PostgreSQL + Magic Link) |
| Email | Resend |
| Content (Blog) | MDX |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [Resend](https://resend.com) account

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/aura-specialist-clinic.git
cd aura-specialist-clinic
npm install --legacy-peer-deps
```

### Environment Variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RESEND_API_KEY=your_resend_api_key
ADMIN_EMAIL=clinic@example.com
```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
aura-specialist-clinic/
├── app/                  # Next.js App Router pages
│   ├── (public)/         # Homepage, services, doctors, blog, contact
│   ├── booking/          # Multi-step appointment booking flow
│   ├── portal/           # Patient portal (auth-protected)
│   └── admin/            # Admin dashboard
├── components/           # Shared UI components
├── lib/                  # Supabase client, Resend helpers, utils
├── content/              # MDX blog articles
└── public/               # Static assets
```

---

## Database Schema (Supabase)

Key tables:
- `doctors` — profiles, specializations, availability days
- `services` — name, category, duration, price range
- `availability_slots` — date, time, doctor_id, is_booked
- `appointments` — patient info, service, doctor, slot, status
- `contact_submissions` — name, email, message

> No sensitive health data is stored beyond the `reason_for_visit` field. See the [Privacy Policy](#) for details.

---

## SEO & Accessibility

- `MedicalOrganization` and `Physician` JSON-LD structured data on relevant pages
- WCAG 2.1 AA compliant — sufficient contrast, keyboard navigation, ARIA labels on all form inputs
- Respects `prefers-reduced-motion` for the hero animation

---

## Deployment

Deployed on **Vercel**. Set all environment variables in the Vercel project dashboard before deploying.

```bash
vercel --prod
```

---

## License

MIT