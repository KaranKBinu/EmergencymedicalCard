# PulseID

PulseID generates a printable emergency card and a QR link to an emergency profile.

## How it works

- The Next.js registration form calls `registerUser` in `src/lib/actions.ts`. The server validates the profile, hashes the password with bcrypt and saves it through Prisma to PostgreSQL.
- NextAuth checks credentials in `src/lib/auth.ts`. The dashboard uses the signed-in user's email as the database key. `PATCH /api/record` accepts only profile fields. Omitting a list preserves it. Sending an empty list clears it. A supplied history replaces the previous entries in the same database transaction.
- `EmergencyCard.tsx` renders the QR code. `DashboardClient.tsx` exports the card as PNG or PDF. The QR target, `/v/[id]`, uses the URL-encoded email address. Anyone who knows that address can access the public medical profile, including history text and attached documents. New medical history attachments are stored in PostgreSQL and served publicly only while attached to that profile. Previously distributed public Blob links must be removed at the storage provider to revoke access.
- The emergency notepad uses a separate PostgreSQL table keyed by note ID, without requiring an account. Existing Vercel Blob notes are imported into this table when first opened. Without `DATABASE_URL`, local development falls back to temporary files. Use a strong, unique password. Locked notes use scrypt and AES-256-GCM on save. New note attachments are stored with the note and protected by the same lock. Each attachment may be up to 512 KB. Old plaintext notes are upgraded when saved again. Existing public Blob copies and separately uploaded attachment URLs may still be accessible. A lost password cannot be recovered for an encrypted note.

## Setup

Use Node.js 22.12+ or 24 and run `npm ci`. Configure an untracked `.env` with `DATABASE_URL` for PostgreSQL and a random `JWT_SECRET` for NextAuth. Configure `BLOB_READ_WRITE_TOKEN` for a public Vercel Blob store for photo uploads and importing existing notepad data. Local temporary storage is disposable.

For a fresh database run `npx prisma migrate deploy`. On an existing database check `npx prisma migrate status` first and review pending migrations. Older schema conversions include destructive operations.

**Blood group upgrade** — Apply `prisma/migrations/20260705000000_blood_groups/migration.sql` before deploying the updated application. It adds UNKNOWN and BOMBAY to the PostgreSQL enum without changing rows. Previous registrations could store either choice as O+. Ask affected users to verify their blood group. The original choice cannot be inferred from an O+ row.

Apply the private attachments migration at `prisma/migrations/20260706000000_private_attachments/migration.sql` before using document uploads.

The notepad route creates the additive `EmergencyNote` table if it is absent. Its schema is also recorded in `prisma/migrations/20261229050000_emergency_notes/migration.sql` for managed migrations.

Run `npm run dev` and open http://localhost:3000.

## Verification

Run `npm run lint`, `npm run build` and `npx tsc --noEmit`. Start the production build with `npm start`. Against a disposable local database only, run `node tests/smoke.mjs` from the same checkout. Set PORT to match the server if needed. The test creates a synthetic user and note and leaves both in the test database.
