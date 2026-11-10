# VYBE — Project Status

**Last Updated:** 2026-11-10  
**Version:** Phase 1 Complete  
**Status:** ✅ Fully operational

---

## Architecture

```
vybe/
├── app/                    # Next.js App Router (frontend)
│   ├── layout.tsx          # Root layout: AuthProvider + Navbar + Footer
│   ├── page.tsx            # Homepage: hero, category filter, event grid
│   ├── globals.css         # Tailwind v4 + pure white/black theme
│   ├── events/
│   │   ├── page.tsx        # Discovery: search + category + location filters
│   │   └── [id]/page.tsx   # Event detail: cover, booking sidebar, capacity
│   ├── login/page.tsx      # Login form with Suspense + demo credentials
│   ├── register/page.tsx   # Registration with USER/ORGANIZER role selection
│   ├── dashboard/page.tsx  # User ticket list: cancel/delete registrations
│   └── organizer/page.tsx  # Organizer studio: CRUD events + attendee roster
├── components/
│   ├── Navbar.tsx          # Sticky monochrome navbar, mobile drawer
│   ├── Footer.tsx          # Multi-column editorial footer
│   └── EventCard.tsx       # Grayscale event card, capacity bar, category tag
├── context/
│   └── AuthContext.tsx     # Auth state: login, register, logout, refreshUser
├── lib/
│   ├── api.ts              # Unified fetch-based API client (Bearer token)
│   └── types.ts            # TypeScript interfaces: User, EventItem, Registration
├── backend/
│   ├── src/
│   │   ├── controllers/    # auth, event, registration, user controllers
│   │   ├── routes/         # auth, event, registration, user routes
│   │   ├── middleware/     # auth.ts (JWT), errorHandler.ts
│   │   ├── utils/          # jwt.ts (sign/verify/cookie)
│   │   ├── config/         # prisma.ts client singleton
│   │   ├── app.ts          # Express app setup + CORS + rate limiting
│   │   └── server.ts       # HTTP server entry point
│   ├── prisma/
│   │   ├── schema.prisma   # DB schema: User, Event, Registration
│   │   ├── migrations/     # Applied PostgreSQL migrations
│   │   └── seed.ts         # Seed data: 3 organizers, 3 users, 6 events
│   └── dist/               # Compiled TypeScript output
├── next.config.ts          # /api/:path* → http://localhost:5000/api/:path*
├── package.json            # Monorepo scripts
└── tsconfig.json           # Next.js TS config (excludes backend/)
```

### Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16.4.6 App Router + TypeScript + Tailwind CSS v4.3.3 |
| Backend | Express 4 + TypeScript + Prisma 5.22 |
| Database | PostgreSQL 17.2 (local) |
| Auth | JWT (httpOnly cookie + Authorization Bearer header) |
| Styling | Pure white (#FFFFFF) / black (#000000) / neutral grays only |

---

## Design System

**Mandate:** Editorial minimalist — Apple / Stripe / Linear inspired.

| Token | Value | Usage |
|---|---|---|
| Background | `#FFFFFF` | All pages, all cards, all modals |
| Primary text | `#000000` | Headings, labels, buttons |
| Secondary text | `neutral-500/600` | Subtitles, descriptions |
| Borders | `neutral-200` | Cards, inputs, dividers |
| Accents | None | ❌ No blue, purple, green, orange |
| Gradients | None | ❌ Absolutely prohibited |
| Typography | Font extrabold, uppercase, tracking-tight | Headings |
| Button style | Black bg + white text, monospace label | Primary CTAs |

---

## CRUD Verification

All operations tested against live PostgreSQL (`vybe_db`).

### Users
| Operation | Status | Notes |
|---|---|---|
| CREATE | ✅ | POST /api/auth/register — bcrypt hash, JWT issued |
| READ | ✅ | GET /api/users, GET /api/users/:id — ADMIN only |
| UPDATE | ✅ | PUT /api/users/:id — owner or ADMIN |
| DELETE | ✅ | DELETE /api/users/:id — cascade on registrations |

### Events
| Operation | Status | Notes |
|---|---|---|
| CREATE | ✅ | POST /api/events — ORGANIZER only |
| READ | ✅ | GET /api/events (public), GET /api/events/:id, GET /api/events/organizer/events |
| UPDATE | ✅ | PUT /api/events/:id — owner only (403 for others) |
| DELETE | ✅ | DELETE /api/events/:id — owner only |

### Registrations
| Operation | Status | Notes |
|---|---|---|
| CREATE | ✅ | POST /api/registrations — authenticated user, atomic seat allocation |
| READ | ✅ | GET /api/registrations/my, GET /api/registrations/event/:id |
| CANCEL | ✅ | PATCH /api/registrations/:id/cancel — sets status CANCELLED |
| DELETE | ✅ | DELETE /api/registrations/:id — permanent removal |
| Duplicate guard | ✅ | 409 on second registration for same event |
| Capacity guard | ✅ | 409 when event is full |
| Re-activate | ✅ | Cancelled user can re-register |

### Auth
| Operation | Status | Notes |
|---|---|---|
| Login | ✅ | POST /api/auth/login — returns JWT in cookie + response body |
| Register | ✅ | POST /api/auth/register — USER or ORGANIZER role |
| Logout | ✅ | POST /api/auth/logout — clears cookie |
| Get Me | ✅ | GET /api/auth/me — requires Bearer token or cookie |

---

## Database Models

```prisma
model User {
  id           String         @id @default(uuid())
  fullName     String
  email        String         @unique
  passwordHash String
  role         Role           @default(USER)
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt
  events       Event[]        // organizer's events
  registrations Registration[]
}

model Event {
  id             String         @id @default(uuid())
  organizerId    String
  organizer      User           @relation(fields: [organizerId], references: [id], onDelete: Cascade)
  title          String
  description    String
  category       String
  location       String
  eventDate      DateTime
  startTime      String
  endTime        String
  price          Float          @default(0)
  capacity       Int
  coverImage     String?
  status         EventStatus    @default(PUBLISHED)
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
  registrations  Registration[]
}

model Registration {
  id         String             @id @default(uuid())
  userId     String
  eventId    String
  status     RegistrationStatus @default(CONFIRMED)
  createdAt  DateTime           @default(now())
  updatedAt  DateTime           @updatedAt
  user       User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  event      Event              @relation(fields: [eventId], references: [id], onDelete: Cascade)
  @@unique([userId, eventId])
}

enum Role { USER  ORGANIZER  ADMIN }
enum EventStatus { DRAFT  PUBLISHED  CANCELLED }
enum RegistrationStatus { CONFIRMED  CANCELLED }
```

---

## Startup

### Prerequisites
- Node.js 20+
- PostgreSQL 17 running locally on port 5432
- Database `vybe_db` with user `postgres`

### Environment
`backend/.env`:
```
DATABASE_URL="postgresql://postgres:karam@localhost:5432/vybe_db?schema=public"
PORT=5000
JWT_SECRET=super-secret-jwt-key-change-in-production-vybe-2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### Commands
```bash
# Install all dependencies
npm install && npm --prefix backend install

# Seed the database (first time only)
npm run seed

# Start both backend + frontend together
npm run dev

# Or start separately:
npm run dev:backend   # Express on :5000
npm run dev:frontend  # Next.js on :3000

# Build for production
npm run build
```

### Ports
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Frontend proxies** `/api/*` → backend automatically

---

## Seed Accounts

| Role | Email | Password |
|---|---|---|
| Attendee | alex@example.com | Password123! |
| Attendee | emily@example.com | Password123! |
| Attendee | liam@example.com | Password123! |
| Organizer | marco.organizer@vybe.com | Password123! |
| Organizer | sarah.organizer@vybe.com | Password123! |
| Admin | admin@vybe.com | Password123! |

---

## Pages

| Route | Description | Access |
|---|---|---|
| `/` | Homepage: hero, category filter, event grid | Public |
| `/events` | Discovery: search + filter by category + location | Public |
| `/events/[id]` | Event detail: photo, info, register/cancel | Public (register requires auth) |
| `/login` | Sign in with demo credential shortcuts | Public |
| `/register` | Create account (USER or ORGANIZER) | Public |
| `/dashboard` | Ticket list: cancel/delete registrations | Authenticated USER |
| `/organizer` | Event studio: create/edit/delete events, view attendees | ORGANIZER |

---

## API Proxy

Next.js rewrites all `/api/*` requests to `http://localhost:5000/api/*`.  
No CORS issues. Auth cookies set by backend are forwarded via `credentials: 'include'`.

---

## Remaining Work (Phase 2+)

- [ ] Docker Compose: containerize backend + PostgreSQL
- [ ] Kubernetes manifests for production deployment
- [ ] Image upload (Cloudinary or S3) for event cover photos
- [ ] Email notifications for registration confirmation
- [ ] Admin panel for user management
- [ ] Advanced event search (date range, price range)
- [ ] Payment integration (Stripe)
- [ ] PWA support and mobile app
