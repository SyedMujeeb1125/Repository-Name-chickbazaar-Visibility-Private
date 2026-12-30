# ChickBazaar — Deployment, Backup & Release Guide

## 1. Environment Variables (Required for Production)

Configure these in your hosting platform (e.g. Vercel / server environment) — never commit `.env.local` or secrets to Git:

- `ADMIN_EMAIL` — Admin portal login email (required; login fails closed if unset).
- `ADMIN_PASSWORD` — Strong admin password (required; login fails closed if unset).
- `ADMIN_SESSION_SECRET` — Long random secret for HMAC-signed session tokens.
- `OTP_SECRET` — Long random secret for HMAC-hashed OTP codes.
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase anon/publishable key.
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (server-only).
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` — Razorpay credentials.
- `PAYMENT_MODE` — Must be `live` (or `test` in staging). `bypass` is disabled outside `NODE_ENV=development`.
- Optional notification providers: `SMS_PROVIDER_API_KEY`, `EMAIL_PROVIDER_API_KEY`, `WHATSAPP_API_TOKEN`, `EXPO_ACCESS_TOKEN`.
- Optional Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`.

## 2. Database Migration Order

Run migrations sequentially against your Supabase PostgreSQL database (backup first):

1. `supabase/migrations/202607010001_production_foundation.sql`
2. `supabase/migrations/202607020001_demand_engine.sql`
3. `supabase/migrations/202609140001_driver_locations.sql`
4. `supabase/migrations/202609160001_restore_order_retailer.sql`
5. `supabase/migrations/202609160002_repair_orders_retailer_id.sql`
6. `supabase/migrations/202612300001_ecosystem_expansion.sql` *(additive, backward-compatible)*

Verify `storage` buckets exist in Supabase: `gst-certificates` (private) and `pod`.

## 3. Web, Backend & Admin Deployment

1. Install dependencies: `npm ci`
2. Type-check: `npx tsc --noEmit`
3. Build production bundle: `npm run build`
4. Deploy to Vercel (or Node host running `npm run start`) with SSL and custom domain (`www.chickbazaar.com`).
5. Configure health monitoring, error reporting, and uptime alerts.

## 4. Mobile Applications (Android & iOS)

Project location: `ChickBazaarApp/ChickBazaarMobile55` (Expo 54 / React Native 0.81).

1. Type-check: `npx tsc --noEmit`
2. Android release build (EAS): `eas build --platform android --profile production`
3. iOS release build (EAS): `eas build --platform ios --profile production`
4. Before Play Store / App Store submission:
   - Rotate and restrict the Google Maps API key in `app.json` (prefer env injection via `app.config.ts`).
   - Confirm unique Android `package` (`com.syed2025.ChickBazaarMobile55` → final production ID before first store upload) and add explicit iOS `bundleIdentifier`.
   - Complete app signing, screenshots, privacy disclosures, and store metadata.

## 5. Backup, Recovery & Rollback

- **Database backups:** Enable automated daily Supabase PITR/backups before commercial launch.
- **Before every migration:** Take a manual snapshot/dump (`pg_dump`).
- **Application rollback:** Promote the previous known-good Vercel deployment in one click; keep migrations additive so older code remains compatible during rollback.
