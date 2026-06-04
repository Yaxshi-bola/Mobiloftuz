# MOBILOFT — Telegram Mini App

Apple VisionOS-grade Telegram Mini App for the MOBILOFT repair service. Dark luxury aesthetic, spatial depth, glass surfaces, iridescent highlights, Telegram haptics, Supabase backend.

## Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS 3** — luxury design tokens
- **Framer Motion** — spring physics, shared layout, parallax
- **Zustand** — global state
- **@telegram-apps/sdk** — Mini App integration + haptics
- **@supabase/supabase-js** — backend with dual-schema adapter
- **lucide-react** — icons

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle
```

## Architecture

```
src/
├── components/
│   ├── boot/BootExperience.tsx        # Cinematic 3D boot (1200–1800ms)
│   ├── layout/StatusBar.tsx           # iOS-style status bar w/ live clock + battery
│   ├── layout/FloatingDock.tsx        # Glass dock + Royal Blue FAB
│   ├── dashboard/HeroOrb.tsx          # 3D titanium orb w/ parallax + iridescent rim
│   ├── dashboard/Dashboard.tsx        # Bento grid + recent orders + admin gesture
│   ├── dashboard/ContactScreen.tsx    # Map, hours, socials
│   ├── dashboard/OfflineBanner.tsx    # Offline indicator
│   ├── search/SearchExperience.tsx    # Apple Spotlight search + fuzzy match
│   ├── order/OrderResultCard.tsx      # Floating glass result card
│   ├── order/OrderDetailSheet.tsx     # Order detail + timeline
│   ├── order/RepairTimeline.tsx       # Glowing 6-stage timeline
│   ├── admin/AdminPanel.tsx           # CRUD for orders + promotions
│   ├── admin/AuthModal.tsx            # Face ID-style auth (password: Sahobiddin12)
│   └── ui/{BentoCard,Glass,Toaster}.tsx
├── lib/
│   ├── supabase.ts     # Dual-schema adapter (device/owner vs model/customer_name) + retry + offline cache
│   ├── telegram.ts     # Haptics, init, theme
│   ├── phone.ts        # Normalize + fuzzy match (+998 90 123 00 35, 998901230035, etc.)
│   ├── translit.ts     # Latin → Cyrillic transliterator
│   └── util.ts         # Date formatting, helpers
├── store/index.ts      # Zustand store with optimistic UI
└── types/index.ts      # Order / Promotion / Status types
```

## Highlights

- **Spatial boot** — floating titanium orb, iridescent particles, "MOBILOFT" wordmark, smooth transition
- **3D Hero Orb** — parallax mouse/touch, conic iridescent sweep, M monogram
- **Bento Dashboard** — 6 unique cards (Search, Total, Active, Promotions, Map, Contact, Hours) with shimmer sweep, iridescent border on hover
- **Floating Dock** — glass capsule, magnetic layout, royal blue FAB with spotlight + pulse ring
- **Spotlight Search** — full-screen, glass blur, fuzzy matching + phone normalization + transliteration + highlighted matches
- **Order Detail** — 6-stage glowing timeline with beam flow + pulse nodes
- **Admin Gesture** — hold MOBILOFT wordmark 3s → Face ID modal → password: `Sahobiddin12`
- **Optimistic UI** — every mutation updates state first, retries on network/schema failure
- **Offline** — localStorage cache, auto re-fetch on reconnect

## Supabase Schema (auto-detected)

Primary:
```sql
orders(id, device, owner, order_id, status, phone, notes, created_at, updated_at)
promotions(id, title, description, image_url, active, created_at)
```

Fallback (auto-switched on PGRST204):
```sql
orders(id, model, customer_name, status, phone, notes, created_at, updated_at)
```
