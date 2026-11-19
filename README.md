This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Demo Data (Development Only)

> **Development and classroom demo use only.** These credentials and demo records must never be used in production.

The Prisma seed creates a populated VYBE dataset:

- 2 administrators, 10 organizers, and 30 attendees.
- 20 realistic events across Music, Technology, Business, Sports, Art & Culture, and Food & Culinary.
- 16 published upcoming events, 2 completed events, 1 draft, and 1 cancelled event.
- 338 registrations (320 confirmed, 18 cancelled) with no capacity overbooking.
- Unique, verified Unsplash cover images for every event.

The seed is **idempotent and non-destructive**. It upserts demo records by stable keys, never calls `deleteMany`, and never overwrites an existing account's name, role, or password. Running it repeatedly creates no duplicate users, events, or registrations; demo event details and dates are refreshed in place.

All newly created demo accounts use the password `Password123!`, hashed with bcrypt before storage.

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@vybe.com` | `Password123!` |
| Administrator | `ops@vybe.com` | `Password123!` |
| Organizer | `sarah.organizer@vybe.com` | `Password123!` |
| Organizer | `priya.organizer@vybe.com` | `Password123!` |
| Attendee | `alex@example.com` | `Password123!` |
| Attendee | `maya.patel@example.com` | `Password123!` |

The remaining demo organizers use `<first>.organizer@vybe.com`. Most remaining attendees use `<first>.<last>@example.com`; the legacy demo accounts `emily@example.com` and `liam@example.com` use the shorter form. Every account created by the seed shares the demo password above.

### Seed against Docker Compose

The Compose `db` service is only reachable inside the Compose network. Run the seed **inside the backend container** so Prisma uses the container's `DATABASE_URL` (`db:5432`) rather than a host-local PostgreSQL instance:

```bash
docker compose cp backend/prisma/seed.ts backend:/app/prisma/seed.ts
docker compose exec backend npm run prisma:seed
```

If you rebuild the backend image, the copy step is unnecessary because `backend/prisma/seed.ts` is included in the image:

```bash
docker compose build backend
docker compose up -d backend
docker compose exec backend npm run prisma:seed
```

Do not run the seed from the host expecting it to reach the Docker database: the Compose `db` service does not publish port 5432. Use `docker compose exec` as shown above.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
