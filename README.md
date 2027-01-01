# RHYTHEMORA

Rhythemora student, admissions, billing, and institute administration app using Next.js, TypeScript, Prisma, and PostgreSQL (Neon compatible).

## Local setup

1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env`. Set `DATABASE_URL` to the Neon connection string and `SESSION_SECRET` to a random secret of at least 32 characters. Do not commit `.env`.
3. Run `npm install`.
4. Apply the checked-in additive schema migrations with `npx prisma migrate deploy`.
5. Run `npm run dev` and open http://localhost:3000/setup. The first owner form is enabled only while there are no user accounts. Creating the first owner also adds the initial Rhythemora course catalogue.
6. Sign in at `/login` after setup.

The optional seed script is also available: set `OWNER_EMAIL`, `OWNER_PASSWORD` (12+ characters), and optionally `OWNER_NAME`, then run `npm run db:seed`. It upserts the owner without changing an existing password and inserts the initial course catalogue.

## Features currently implemented

- Owner setup, password hashing, signed session cookies, role based and per-user permission checks, staff accounts, per-user permissions, and teacher batch assignments.
- Searchable student profiles, edits, archives, multi-course admissions, batch and fee-plan selection, discounts, and admission receipts.
- Course categories, fees, admission charges, recurring/custom fee options, batches, instructors, and archival.
- Per-course billing balances, partial/full payments, payment history, audited reversals with adjustment receipts, EMI schedules, instalments, and rescheduling that preserves prior plans.
- Printable receipts, actual PDF downloads, native file sharing when supported, copyable summaries, and WhatsApp messages that tell the recipient to attach the downloaded PDF.
- Shared text records and persistent PostgreSQL file storage for PDF, image, text, DOCX, and XLSX files (10 MB per file).
- Owner configurable dashboard cards/sections, navigation labels/order/visibility, custom tabs, and institute details.
- Date-filtered collection reports plus CSV and Excel exports.

## Tests

- `npm test` runs billing, EMI date, balance, and CSV unit tests.
- `npm run test:db` runs a Neon integration smoke test inside a transaction and rolls back all temporary rows.
- `npm run build` creates the production build.

## Deploy

Set `DATABASE_URL` and `SESSION_SECRET` in the deployment platform's server environment. Run `npm run db:migrate:deploy` for the production database, then `npm run build` and `npm start`. The production build uses Webpack because Windows environments may block Turbopack's Prisma junction. Keep encrypted database backups. Do not expose database credentials or session secrets to client-side code.

## Remaining limitations

Student photo upload, staff password reset/change UI, receipt logo customization, automatic fee reminders/late-fee rules, full shared-record export, and multi-currency/date-format settings are not implemented yet. The PDF receipt uses INR text and a standard font, so institute logos and non-Latin script embedding are not available yet.


