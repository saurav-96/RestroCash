# RestroCash — Eat · Stay · Shop & Smart Restaurant POS

A full-stack hospitality marketplace and live Merchant POS suite built with **Next.js 15 (App Router)**, **Tailwind CSS v4**, and **Supabase**.

## Features

### Public Marketplace
- **Homepage (`/`)**: Location-aware discovery hero (`Food` / `Stay` toggle), Featured Partners (businesses + sponsored dishes), Popular Food, Explore Businesses (sort/type/group filters), Shops & Products, Featured Stays, and Today's Offers.
- **Discovery & Shopping**: Unified `/search`, Haversine distance `/nearby`, digital `/menu` directory with veg filter, `/rooms` stay directory, `/wishlist`, side-by-side compare drawer, multi-variant selector, and multi-business `/cart` checkout (Delivery/Pickup with eSewa, Khalti, Fonepay, Cash, or Card).
- **Dynamic Storefronts (`/[slug]`)**: Menu, Shop Products (`?tab=products`), Rooms, Table Reservations, and Customer Reviews, plus dedicated detail pages (`/[slug]/food/[foodId]`, `/[slug]/products/[productId]`, `/[slug]/rooms/[roomId]`).
- **Live Tracker (`/orders`)**: Food/shop orders, hotel room bookings, and table reservations synced directly with Supabase.

### Auth & Merchant POS Suite
- **Authentication (`/auth/login`, `/auth/signup`)**: Supabase Auth (Customer & Merchant roles) plus one-click **"Launch Live Demo Merchant POS"**.
- **Dashboard (`/pos`)**: Active business switcher, sales KPIs, active orders, table occupancy, pending KOTs, and low-stock alerts.
- **POS Terminal (`/pos/terminal`)**: Category tabs, Dine-In table picker / Pickup / Delivery, discount %, 13% VAT toggle, Fire KOT / Settle Bill, and printable receipt modal.
- **Operations**: Live Floor & Tables (`/pos/tables`), 4-column Kitchen Order Ticket board (`/pos/kot`), unified Orders (`/pos/orders`), Menu & Catalog CRUD (`/pos/menu`), Room Bookings & Table Reservations (`/pos/bookings`), Inventory Alerts & Stock Adjust (`/pos/inventory`), and Cross-Channel Reports (`/pos/reports`).

## Sample Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Merchant** (owns Gems Cafe & The Gems Restaurant) | `merchant.demo@restrocash.com` | `RestroCash@2026` |
| **Customer** | `customer.demo@restrocash.com` | `RestroCash@2026` |

> You can also jump directly into `/pos` without logging in to explore the live demo businesses.

## Tech Stack
- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Database**: Supabase Postgres (13 RLS-protected tables) + Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`)
- **Design System**: Playfair Display + Plus Jakarta Sans, warm cream (`#FCF7F5`), burgundy (`#4A1525`), and peach (`#E89D7C`) palette

## Database Schema (Supabase)
Tables in `public` (all with Row Level Security enabled):
`cities`, `profiles`, `businesses`, `menu_items`, `rooms`, `dining_tables`, `orders`, `order_items`, `room_bookings`, `table_reservations`, `wishlists`, `inventory_items`, `reviews`.

Reference SQL is stored in `supabase/migrations/001_init_restrocash.sql`.

## Local Development

```bash
npm install
cp .env.example .env.local
# Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local
npm run dev
```

On Windows PowerShell (if script execution policy blocks `.ps1` shims), use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000) for the marketplace or [http://localhost:3000/pos](http://localhost:3000/pos) for the Merchant POS.

## Deployment (Vercel)
Because this app uses **Next.js App Router server routes and live Supabase API routes** (not static HTML), deploy it to a Node/serverless host such as **Vercel**:
1. Import `saurav-96/RestroCash` on [vercel.com/new](https://vercel.com/new).
2. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Click **Deploy**.
