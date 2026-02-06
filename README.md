# SkillBridge 🎓 Frontend

**Connect with Expert Tutors, Learn Anything**

A modern Next.js frontend for the SkillBridge LMS platform. Students browse tutors, book sessions, and leave reviews. Tutors manage profiles, availability, and sessions. Admins oversee users, bookings, and categories.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS 4
- **State:** TanStack Query (React Query)
- **Forms:** React Hook Form + Zod
- **Auth:** Better Auth (session/cookie-based, backend at port 5000)
- **Icons:** Lucide React

## Prerequisites

- Node.js 18+
- Backend API running at `http://localhost:5000` (see backend repo)
- Backend CORS configured for `http://localhost:3000` with `credentials: true`

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables**
   
   Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Default: `NEXT_PUBLIC_API_URL=http://localhost:5000`

3. **Run development server**
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
├── page.tsx                 # Landing (hero, featured tutors)
├── tutors/                  # Browse tutors, tutor profile
├── login/
├── register/
├── verify-email/
├── forgot-password/
├── reset-password/
├── dashboard/               # Student dashboard
│   ├── bookings/
│   └── profile/
├── tutor/                   # Tutor dashboard
│   ├── dashboard/
│   ├── availability/
│   └── profile/
└── admin/                   # Admin dashboard
    ├── users/
    ├── bookings/
    └── categories/
```

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home, featured tutors |
| `/tutors` | Browse tutors (filters: subject, price, rating) |
| `/tutors/[id]` | Tutor profile, book session |
| `/login`, `/register` | Auth |
| `/verify-email`, `/forgot-password`, `/reset-password` | Auth flows |
| `/dashboard` | Student overview |
| `/dashboard/bookings` | Student bookings, cancel, review |
| `/dashboard/profile` | Student profile |
| `/tutor/dashboard` | Tutor sessions, mark complete |
| `/tutor/availability` | Set availability slots |
| `/tutor/profile` | Tutor profile, subjects |
| `/admin` | Admin stats |
| `/admin/users` | User management |
| `/admin/bookings` | All bookings |
| `/admin/categories` | Category management |

## Auth & API

- All API calls use `credentials: "include"` for cookie-based auth.
- Backend Better Auth sets session cookies; frontend fetches `/api/auth/session` for user state.
- Role-based routing: Students → `/dashboard`, Tutors → `/tutor/*`, Admins → `/admin`.

## Build

```bash
npm run build
npm start
```

## Notes

- Admin accounts are seeded in the backend DB (not created via registration).
- Tutors must create a profile and set availability before appearing in search.
- Students need a profile (create via dashboard) for full booking flows.
