# Campus Plug — Admin Panel

> **Kamaldeen Muhammad** · Operations & Admin Dashboard
> Built with Next.js 14 · Supabase · Tailwind CSS · TypeScript

---

## 🗂 Project Structure

```
src/
├── app/
│   ├── (admin)/              # Route group — all pages share sidebar layout
│   │   ├── layout.tsx        # Sidebar + topbar shell, toast context
│   │   ├── dashboard/        # Overview: stats cards + growth chart
│   │   ├── moderation/       # Listing approval queue
│   │   ├── users/            # User search, verify, suspend
│   │   └── reps/             # Campus rep applications
│   ├── globals.css
│   └── layout.tsx            # Root layout with fonts
├── components/
│   ├── ui/index.tsx          # Badge, Button, Card, Toast, Modal, etc.
│   └── layout/               # Sidebar, Topbar
├── hooks/index.ts            # useDashboardStats, usePendingListings, etc.
├── lib/
│   ├── supabase.ts           # Browser client singleton
│   └── services.ts           # ALL Supabase calls (services layer)
└── types/index.ts            # TypeScript types matching DB schema exactly
```

---

## ⚡ Quick Start

### 1. Clone & install

```bash
git clone <your-repo>
cd campusplug-admin
npm install
```

### 2. Set environment variables

```bash
cp .env.example .env.local
# Fill in your Supabase URL and anon key
```

### 3. Run the Supabase SQL

Run the SQL from the team's schema file in your **Supabase SQL Editor**:
- `profiles` table
- `listings` table
- `campus_reps` table
- RLS policies
- RPC functions: `get_pending_listings`, `moderate_listing`, `get_data_drop_stats`

### 4. Start dev server

```bash
npm run dev
# → http://localhost:3000
```

---

## 🚀 Deploy to Vercel

```bash
npx vercel --prod
```

Set these environment variables in **Vercel Dashboard → Project → Settings → Environment Variables**:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon key |

---

## 🔌 How the Service Layer Works

Every Supabase call lives in `src/lib/services.ts`. Components never call Supabase directly.

```
Component → useHook() → services.ts → Supabase RPC/table → PostgreSQL
```

Key functions:
- `fetchDashboardStats()` → calls `get_data_drop_stats()` RPC
- `fetchPendingListings()` → calls `get_pending_listings()` RPC
- `moderateListing(id, status)` → calls `moderate_listing()` RPC
- `fetchAllProfiles(search?)` → queries `profiles` table
- `updateVerificationStatus(userId, status)` → updates `profiles`
- `promoteToRep(userId)` → sets `is_campus_rep=true` + `verified`

---

## 📄 Pages

| Route | What it does |
|---|---|
| `/dashboard` | Stats cards, user growth chart, quick approval queue preview |
| `/moderation` | Full listing moderation — Approval Queue + All Listings tabs |
| `/users` | Searchable user table with filter chips — verify / suspend actions |
| `/reps` | Campus rep applications grid — approve promotes to rep role |

---

## 👤 Admin

**Kamaldeen Muhammad** — Super Admin  
Campus Plug Operations · 2025
