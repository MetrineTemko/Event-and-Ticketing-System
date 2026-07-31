# DUNDA — Centralized Event & Ticketing System

A web platform for discovering, registering for, and hosting **free** events, with digital
QR tickets. Attendees browse and filter events and RSVP; hosts create and manage events and
check attendees in. Built as a final-year academic project.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Prisma 6** + **SQLite** (portable to PostgreSQL/MySQL)
- **Auth.js (NextAuth v5)** — email/password credentials
- **Tailwind CSS 4** with a small hand-rolled UI kit
- **React Hook Form + Zod** for forms and validation
- **Nodemailer** for transactional email, **`qrcode`** for tickets

## Getting started

### Prerequisites

- **Git**
- **Node.js 20+** (LTS) and npm — Next.js 16 / React 19 require Node ≥ 20.9

### 1. Clone the repository

```bash
git clone <your-repo-url> event-and-ticketing-system
cd event-and-ticketing-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create your `.env` file

The `.env` file is **not** committed to git, so you must create one in the project root.
Without it, `prisma migrate` and the app will fail to start. Create `.env` with:

```
DATABASE_URL="file:./dev.db"
AUTH_SECRET="<generate-a-random-secret>"
NEXT_PUBLIC_APP_URL="http://localhost:3210"
EMAIL_FROM="DUNDA <noreply@dunda.dev>"
CRON_SECRET="any-random-string"

# Optional — image uploads (UploadThing). Leave uploads off if you don't have a key:
NEXT_PUBLIC_UPLOADS_ENABLED="false"
# UPLOADTHING_TOKEN="..."

# Optional — real email. Leave SMTP_* unset in dev to use the Ethereal preview inbox.
# SMTP_HOST=  SMTP_PORT=  SMTP_SECURE=  SMTP_USER=  SMTP_PASS=
```

Generate a value for `AUTH_SECRET` with either:

```bash
npx auth secret
```

or, cross-platform:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4. Set up the database and seed demo data

```bash
npx prisma migrate dev   # create the SQLite DB, apply migrations, generate the client
npm run db:seed          # add demo categories, users, and events
```

### 5. Run the app

```bash
npm run dev              # http://localhost:3210
```

Open **http://localhost:3210**.

> **Port note:** the app runs on **3210**, not 3000. On some Windows machines port 3000 falls
> in a reserved range and fails to bind (`EACCES`), so the dev/start scripts pin 3210.

### Demo accounts

| Role     | Email                  | Password      |
| -------- | ---------------------- | ------------- |
| Host     | `host@dunda.dev`      | `password123` |
| Attendee | `attendee@dunda.dev`  | `password123` |

### Useful scripts

- `npm run dev` — start the dev server (port 3210)
- `npm run build && npm start` — production build and serve
- `npm run db:seed` — reseed demo data
- `npm run db:studio` — open Prisma Studio to inspect the database
- `npm run db:reset` — drop and recreate the database

## 📧 Email in development (important)

Emails (registration confirmation, cancellation, and reminders) are **not delivered to real
inboxes during development.** The app uses [**Ethereal**](https://ethereal.email), a free fake
SMTP service that *captures* each email and gives you a preview link instead of sending it.

**So registering with a real email address will not put anything in your real inbox** — this is
expected. To view a sent email:

1. Register for an event (or trigger a reminder — see below).
2. Look at the **terminal running `npm run dev`**. You'll see lines like:
   ```
   📧 Using Ethereal test inbox (user: ab12cd@ethereal.email)
   📧 "You're registered for …" → you@example.com — preview: https://ethereal.email/message/AbC123...
   ```
3. Open the `https://ethereal.email/message/...` **preview link** in your browser to see the
   rendered email.

### Sending to real inboxes (optional)

The mailer automatically switches to real delivery if SMTP credentials are present. Add these to
`.env` (e.g. a Gmail App Password, or a service like Resend/Brevo/Mailtrap) and restart:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=youraddress@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="DUNDA <youraddress@gmail.com>"
```

### Event reminders

Reminder emails for events starting within 24 hours are sent by an endpoint you trigger with a
scheduler (Windows Task Scheduler / cron):

```
GET /api/cron/reminders?secret=<CRON_SECRET>
```

`CRON_SECRET` is set in `.env`. Each registration is reminded only once.

## Project status

Built in sprints. Implemented so far: authentication, onboarding & profiles, event discovery
with search/filters, event creation & management, registration with QR tickets, and
transactional email. Upcoming: co-host/admin/volunteer roles, private-event access, QR check-in,
organizational pages, and host analytics.
