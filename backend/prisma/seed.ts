import 'dotenv/config';
import { PrismaClient, Role, EventStatus, RegistrationStatus, Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'Password123!';
const DAY_MS = 24 * 60 * 60 * 1000;

type DemoUser = {
  fullName: string;
  email: string;
  role: Role;
};

type DemoEvent = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  daysFromNow: number;
  startTime: string;
  endTime: string;
  price: number;
  capacity: number;
  coverImage: string;
  status: EventStatus;
  organizerEmail: string;
  attendeeCount: number;
  cancelledCount?: number;
};

const admins: DemoUser[] = [
  { fullName: 'System Admin', email: 'admin@vybe.com', role: Role.ADMIN },
  { fullName: 'Operations Admin', email: 'ops@vybe.com', role: Role.ADMIN },
];

const organizers: DemoUser[] = [
  { fullName: 'Sarah Jenkins', email: 'sarah.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Marco Vance', email: 'marco.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Priya Raman', email: 'priya.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Daniel Okafor', email: 'daniel.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Lena Hoffmann', email: 'lena.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Mateo Alvarez', email: 'mateo.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Aisha Bennett', email: 'aisha.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Noah Kim', email: 'noah.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Camille Dubois', email: 'camille.organizer@vybe.com', role: Role.ORGANIZER },
  { fullName: 'Elias Novak', email: 'elias.organizer@vybe.com', role: Role.ORGANIZER },
];

const attendees: DemoUser[] = [
  { fullName: 'Alex Rivera', email: 'alex@example.com', role: Role.USER },
  { fullName: 'Emily Chen', email: 'emily@example.com', role: Role.USER },
  { fullName: 'Liam Brooks', email: 'liam@example.com', role: Role.USER },
  { fullName: 'Maya Patel', email: 'maya.patel@example.com', role: Role.USER },
  { fullName: 'Jordan Lee', email: 'jordan.lee@example.com', role: Role.USER },
  { fullName: 'Sofia Martinez', email: 'sofia.martinez@example.com', role: Role.USER },
  { fullName: 'Oliver Grant', email: 'oliver.grant@example.com', role: Role.USER },
  { fullName: 'Amara Johnson', email: 'amara.johnson@example.com', role: Role.USER },
  { fullName: 'Theo Laurent', email: 'theo.laurent@example.com', role: Role.USER },
  { fullName: 'Nina Rossi', email: 'nina.rossi@example.com', role: Role.USER },
  { fullName: 'Caleb Wright', email: 'caleb.wright@example.com', role: Role.USER },
  { fullName: 'Hana Sato', email: 'hana.sato@example.com', role: Role.USER },
  { fullName: 'Diego Fernandez', email: 'diego.fernandez@example.com', role: Role.USER },
  { fullName: 'Grace Osei', email: 'grace.osei@example.com', role: Role.USER },
  { fullName: 'Ethan Cole', email: 'ethan.cole@example.com', role: Role.USER },
  { fullName: 'Layla Hassan', email: 'layla.hassan@example.com', role: Role.USER },
  { fullName: 'Felix Wagner', email: 'felix.wagner@example.com', role: Role.USER },
  { fullName: 'Chloe Nguyen', email: 'chloe.nguyen@example.com', role: Role.USER },
  { fullName: 'Marcus Reed', email: 'marcus.reed@example.com', role: Role.USER },
  { fullName: 'Isabella Costa', email: 'isabella.costa@example.com', role: Role.USER },
  { fullName: 'Samir Kapoor', email: 'samir.kapoor@example.com', role: Role.USER },
  { fullName: 'Ruby Bennett', email: 'ruby.bennett@example.com', role: Role.USER },
  { fullName: 'Leo Martins', email: 'leo.martins@example.com', role: Role.USER },
  { fullName: 'Zara Ahmed', email: 'zara.ahmed@example.com', role: Role.USER },
  { fullName: 'Owen Murphy', email: 'owen.murphy@example.com', role: Role.USER },
  { fullName: 'Elena Petrova', email: 'elena.petrova@example.com', role: Role.USER },
  { fullName: 'Kai Tanaka', email: 'kai.tanaka@example.com', role: Role.USER },
  { fullName: 'Nadia Rahman', email: 'nadia.rahman@example.com', role: Role.USER },
  { fullName: 'Ben Carter', email: 'ben.carter@example.com', role: Role.USER },
  { fullName: 'Clara Moreau', email: 'clara.moreau@example.com', role: Role.USER },
];

const demoEvents: DemoEvent[] = [
  {
    id: 'vybe_demo_afterglow_rooftop',
    title: 'Afterglow: Rooftop Indie Sessions',
    description:
      "An intimate rooftop showcase for the Bay Area's most exciting independent acts. Three bands, one sunset, and a skyline that does most of the work. Doors open at 18:30 with a vinyl-only warm-up set; performances begin at 19:15. Expect jangly guitars, tight harmonies, and a crowd that actually listens.\n\nLimited standing room, a 21+ bar, and a small makers' market in the courtyard.",
    category: 'Music',
    location: 'The Midway, San Francisco',
    daysFromNow: 6,
    startTime: '18:30',
    endTime: '23:00',
    price: 38,
    capacity: 60,
    coverImage:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'sarah.organizer@vybe.com',
    attendeeCount: 18,
    cancelledCount: 2,
  },
  {
    id: 'vybe_demo_neon_harbor',
    title: 'Neon Harbor Electronic Festival',
    description:
      'Neon Harbor returns to Wynwood with two stages of melodic house, breakbeat, and live electronic hardware. The outdoor main stage runs from sunset to midnight, while the indoor warehouse keeps going until 02:00 with a strictly no-phone dance floor.\n\nLocal food trucks, a record fair, and a chill-out garden round out the night. Bring comfortable shoes and a valid ID.',
    category: 'Music',
    location: 'Mana Wynwood, Miami',
    daysFromNow: 20,
    startTime: '16:00',
    endTime: '02:00',
    price: 95,
    capacity: 180,
    coverImage:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'marco.organizer@vybe.com',
    attendeeCount: 20,
    cancelledCount: 2,
  },
  {
    id: 'vybe_demo_midnight_strings',
    title: 'The Midnight Strings: Candlelight Quartet',
    description:
      'An evening of Ravel, Debussy, and Caroline Shaw performed by a string quartet in a room lit entirely by candles. The program is designed to be heard up close: no amplification, no interval, and a short conversation with the players afterward.\n\nPlease note: this performance has been cancelled. Ticket holders will be contacted directly about refunds.',
    category: 'Music',
    location: 'The Greene Space, New York',
    daysFromNow: 34,
    startTime: '20:00',
    endTime: '21:30',
    price: 65,
    capacity: 50,
    coverImage:
      'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.CANCELLED,
    organizerEmail: 'camille.organizer@vybe.com',
    attendeeCount: 0,
    cancelledCount: 6,
  },
  {
    id: 'vybe_demo_warehouse_jazz',
    title: 'VYBE Sessions: Warehouse Jazz Night',
    description:
      'A late-night jazz session in a converted West Loop warehouse. The house trio opens, followed by two rotating ensembles and an open jam for the final hour. Cocktails, small plates, and a listening-room policy after 21:00.\n\nThis edition has concluded. Join the VYBE Sessions list for the next date.',
    category: 'Music',
    location: 'Soho House, Chicago',
    daysFromNow: -18,
    startTime: '19:30',
    endTime: '23:30',
    price: 45,
    capacity: 80,
    coverImage:
      'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.COMPLETED,
    organizerEmail: 'elias.organizer@vybe.com',
    attendeeCount: 14,
  },
  {
    id: 'vybe_demo_futurestack_ai',
    title: 'FutureStack AI Engineering Summit',
    description:
      'FutureStack is a one-day summit for engineers shipping production AI systems. The program covers retrieval architecture, evaluation pipelines, inference cost control, and the unglamorous work of keeping agents reliable.\n\nSpeakers include staff engineers from infrastructure and developer-tools companies, with live code teardowns in the afternoon. Breakfast, lunch, and a recorded after-party are included.',
    category: 'Technology',
    location: 'Pier 27, San Francisco',
    daysFromNow: 12,
    startTime: '09:00',
    endTime: '17:30',
    price: 299,
    capacity: 120,
    coverImage:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'priya.organizer@vybe.com',
    attendeeCount: 18,
    cancelledCount: 2,
  },
  {
    id: 'vybe_demo_zero_trust',
    title: 'Zero Trust Cloud Security Forum',
    description:
      'A practical, vendor-neutral forum on zero-trust architecture for cloud-native teams. Sessions cover workload identity, short-lived credentials, policy-as-code, and incident response across multi-cloud environments.\n\nThe format is two keynote sessions followed by small-group clinics; recordings and a reference architecture pack are shared with all registrants. Free to attend, registration required.',
    category: 'Technology',
    location: 'Online — Live Stream',
    daysFromNow: 27,
    startTime: '10:00',
    endTime: '15:30',
    price: 0,
    capacity: 70,
    coverImage:
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'noah.organizer@vybe.com',
    attendeeCount: 13,
  },
  {
    id: 'vybe_demo_build_week',
    title: 'Build Week: Product Engineering Sprint',
    description:
      'A hands-on, single-track sprint for product engineers who want to ship something real in a day. Teams of four will take a working prototype from messy backlog to a deployable release, with mentors on hand for architecture, testing, and accessibility reviews.\n\nBring a laptop and a problem you actually care about. Lunch and a demo-hour happy hour are included.',
    category: 'Technology',
    location: 'Capital Factory, Austin',
    daysFromNow: 45,
    startTime: '09:30',
    endTime: '16:00',
    price: 149,
    capacity: 24,
    coverImage:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'priya.organizer@vybe.com',
    attendeeCount: 24,
  },
  {
    id: 'vybe_demo_design_systems',
    title: 'Design Systems Bootcamp',
    description:
      'Two live sessions on building a design system that teams actually use. We cover token architecture, component API design, accessibility contracts, and the governance model that keeps a system from becoming a museum.\n\nIncludes a workbook and a recording. This cohort has finished; the next cohort will be announced on the VYBE calendar.',
    category: 'Technology',
    location: 'Online — Live Stream',
    daysFromNow: -42,
    startTime: '10:00',
    endTime: '15:00',
    price: 199,
    capacity: 50,
    coverImage:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.COMPLETED,
    organizerEmail: 'noah.organizer@vybe.com',
    attendeeCount: 15,
  },
  {
    id: 'vybe_demo_founders_table',
    title: 'Founders Table: Series A Dinner',
    description:
      'An off-the-record dinner for founders who have just closed a Series A and are staring at the next eighteen months. Twenty-six seats at the table, three courses, and a short, candid conversation with two operators who have scaled through this exact stage.\n\nNo pitches, no press, no slide decks. Attendance is limited to founders and one co-founder.',
    category: 'Business',
    location: 'The Ned NoMad, New York',
    daysFromNow: 9,
    startTime: '19:00',
    endTime: '22:00',
    price: 250,
    capacity: 26,
    coverImage:
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'daniel.organizer@vybe.com',
    attendeeCount: 24,
    cancelledCount: 1,
  },
  {
    id: 'vybe_demo_growth_operators',
    title: 'The Growth Operators Summit',
    description:
      'A working summit for the people who own growth at B2B companies. Sessions focus on lifecycle experiments, pricing changes, sales-marketing handoffs, and the metrics that actually predict retention.\n\nThe afternoon ends with a structured peer-review clinic: bring a real funnel problem and leave with a test plan. Includes lunch and a hosted reception.',
    category: 'Business',
    location: 'Soho House, Chicago',
    daysFromNow: 31,
    startTime: '13:00',
    endTime: '18:00',
    price: 179,
    capacity: 60,
    coverImage:
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'elias.organizer@vybe.com',
    attendeeCount: 14,
  },
  {
    id: 'vybe_demo_investor_lens',
    title: 'Investor Lens: Climate Tech Pitch Day',
    description:
      'Eight early-stage climate companies present to a panel of investors and operators working in energy, mobility, and industrial decarbonization. Each founder gets twelve minutes for a pitch and a candid Q&A, followed by a structured networking hour.\n\nFree for founders and students; investors can request a front-row seat during registration.',
    category: 'Business',
    location: 'Indeed Tower, Austin',
    daysFromNow: 52,
    startTime: '14:00',
    endTime: '18:30',
    price: 0,
    capacity: 45,
    coverImage:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'daniel.organizer@vybe.com',
    attendeeCount: 11,
  },
  {
    id: 'vybe_demo_bayfront_half',
    title: 'Bayfront Half Marathon & 10K',
    description:
      'A fast, flat waterfront race with the Golden Gate as the backdrop. The half marathon starts at 06:30, the 10K at 07:15, and both finish on the bayfront promenade with a proper post-race breakfast.\n\nChip timing, four aid stations, gear check, and finisher medals for every distance. Packet pickup is the day before at the Sports Basement Presidio.',
    category: 'Sports',
    location: 'Crissy Field, San Francisco',
    daysFromNow: 17,
    startTime: '06:30',
    endTime: '12:00',
    price: 55,
    capacity: 220,
    coverImage:
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'aisha.organizer@vybe.com',
    attendeeCount: 19,
    cancelledCount: 2,
  },
  {
    id: 'vybe_demo_sunset_yoga',
    title: 'Sunset Yoga & Sound Bath',
    description:
      'Start the day with a 45-minute vinyasa flow on the boardwalk, followed by a 30-minute sound bath as the city wakes up. Mats and blankets are provided; bring water and a layer for the cool-down.\n\nSuitable for all levels, though the flow moves at a steady pace. Rain plan: the studio two blocks inland.',
    category: 'Sports',
    location: 'South Beach Boardwalk, Miami',
    daysFromNow: 5,
    startTime: '07:00',
    endTime: '08:30',
    price: 32,
    capacity: 28,
    coverImage:
      'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'aisha.organizer@vybe.com',
    attendeeCount: 24,
  },
  {
    id: 'vybe_demo_city_league',
    title: 'City League Basketball Finals',
    description:
      "The season comes down to one night. The top two city-league teams meet for the championship, with a halftime three-point contest and a youth scrimmage before tip-off. Doors open at 17:00; the game tips at 18:00.\n\nConcessions and a supporters' section are open to all ticket holders. Bring a friend and make some noise.",
    category: 'Sports',
    location: 'Wintrust Arena, Chicago',
    daysFromNow: 23,
    startTime: '18:00',
    endTime: '21:00',
    price: 28,
    capacity: 100,
    coverImage:
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'aisha.organizer@vybe.com',
    attendeeCount: 16,
  },
  {
    id: 'vybe_demo_aperture_fair',
    title: 'Aperture: Contemporary Photography Fair',
    description:
      'A one-day fair for contemporary photographers and small presses. Thirty exhibitors show new work across portraiture, documentary, and experimental processes, alongside a program of short artist talks and portfolio reviews.\n\nThe print shop runs a live risograph demo all afternoon. Early entry at 10:00 is reserved for members; general admission starts at 11:00.',
    category: 'Art & Culture',
    location: 'Chelsea Industrial, New York',
    daysFromNow: 14,
    startTime: '11:00',
    endTime: '19:00',
    price: 25,
    capacity: 80,
    coverImage:
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'lena.organizer@vybe.com',
    attendeeCount: 14,
    cancelledCount: 1,
  },
  {
    id: 'vybe_demo_porcelain_room',
    title: 'The Porcelain Room: Modern Ceramics',
    description:
      'An exhibition and market devoted to contemporary ceramics, with work from twelve Colorado studios and a few invited guests. Expect sculptural vessels, functional tableware, and a live raku firing in the courtyard at 16:00.\n\nThe opening talk at 13:00 covers clay sourcing and small-batch production. All works are available for purchase; shipping can be arranged.',
    category: 'Art & Culture',
    location: 'RiNo Art District, Denver',
    daysFromNow: 38,
    startTime: '12:00',
    endTime: '20:00',
    price: 18,
    capacity: 35,
    coverImage:
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'lena.organizer@vybe.com',
    attendeeCount: 22,
  },
  {
    id: 'vybe_demo_noir_cinema',
    title: 'Noir on Film: Rooftop Cinema Night',
    description:
      'A rooftop screening of a restored 1940s noir, preceded by a short talk on shadow, smoke, and the art of the close-up. Doors at 19:30, talk at 20:00, film at 20:30.\n\nBlankets and wireless headphones are provided; the bar stays open through the interval. In case of rain, the screening moves to the indoor theater.',
    category: 'Art & Culture',
    location: 'New World Center, Miami',
    daysFromNow: 8,
    startTime: '19:30',
    endTime: '23:00',
    price: 22,
    capacity: 60,
    coverImage:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'camille.organizer@vybe.com',
    attendeeCount: 17,
  },
  {
    id: 'vybe_demo_desert_light',
    title: 'Desert Light: Sculpture in the Open',
    description:
      'A site-specific sculpture exhibition staged across an outdoor desert campus. Six artists working in light, glass, and reclaimed steel respond to the landscape at different times of day; the route is designed to be walked at sunrise and again at dusk.\n\nThis listing is still in planning and is not yet open for registration.',
    category: 'Art & Culture',
    location: 'Meow Wolf, Denver',
    daysFromNow: 60,
    startTime: '10:00',
    endTime: '18:00',
    price: 0,
    capacity: 30,
    coverImage:
      'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.DRAFT,
    organizerEmail: 'lena.organizer@vybe.com',
    attendeeCount: 0,
  },
  {
    id: 'vybe_demo_ember_oak',
    title: 'Ember & Oak: Open-Fire Tasting',
    description:
      'A five-course tasting built around a live oak fire, with each course finished tableside by the chef. The menu moves from charred flatbread and smoked butter to slow-roasted short rib and a burnt-honey tart.\n\nSeats are counter-style and intentionally limited. Vegetarian options are available if requested at least 48 hours ahead.',
    category: 'Food & Culinary',
    location: 'Fair Market, Austin',
    daysFromNow: 11,
    startTime: '18:00',
    endTime: '21:30',
    price: 125,
    capacity: 26,
    coverImage:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'mateo.organizer@vybe.com',
    attendeeCount: 24,
  },
  {
    id: 'vybe_demo_harvest_table',
    title: 'Harvest Table: Farm-to-City Supper',
    description:
      'A long-table supper celebrating the late harvest. Four courses, family-style, built from produce delivered that morning by three regional farms. The evening opens with a cider tasting and a short conversation with the growers; dinner is served at 19:15.\n\nDietary needs can be accommodated with advance notice. Communal seating is part of the point.',
    category: 'Food & Culinary',
    location: 'The Source Hotel, Denver',
    daysFromNow: 25,
    startTime: '18:30',
    endTime: '21:30',
    price: 89,
    capacity: 40,
    coverImage:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80',
    status: EventStatus.PUBLISHED,
    organizerEmail: 'mateo.organizer@vybe.com',
    attendeeCount: 13,
    cancelledCount: 2,
  },
];

function dateAtNoonUtc(daysFromNow: number): Date {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  return date;
}

function registrationDateFor(eventDate: Date, seed: number): Date {
  const daysAgo = (seed % 60) + 1;
  const candidate = Date.now() - daysAgo * DAY_MS;
  return new Date(Math.min(candidate, eventDate.getTime() - DAY_MS));
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Run the seed inside the backend container or set it explicitly.');
  }

  const target = new URL(databaseUrl);
  console.log('🌱 Starting VYBE demo seed...');
  console.log(`🗄️  Target database: ${target.hostname}:${target.port || '5432'}${target.pathname}`);

  if (['localhost', '127.0.0.1', '::1'].includes(target.hostname)) {
    console.warn(
      '⚠️  DATABASE_URL points to localhost. For the Docker database, run this seed inside the backend container.'
    );
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userIdByEmail = new Map<string, string>();
  const allDemoUsers = [...admins, ...organizers, ...attendees];

  let usersCreated = 0;
  let usersExisting = 0;

  for (const demoUser of allDemoUsers) {
    const email = demoUser.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    const user = await prisma.user.upsert({
      where: { email },
      // Never overwrite an existing account's name, role, or password.
      update: {},
      create: {
        fullName: demoUser.fullName,
        email,
        passwordHash,
        role: demoUser.role,
      },
    });

    userIdByEmail.set(email, user.id);

    if (existing) {
      usersExisting += 1;
      if (existing.role !== demoUser.role) {
        console.warn(
          `⚠️  Existing account ${email} has role ${existing.role}; leaving it unchanged.`
        );
      }
    } else {
      usersCreated += 1;
    }
  }

  let eventsCreated = 0;
  let eventsUpdated = 0;

  for (const demoEvent of demoEvents) {
    const organizerId = userIdByEmail.get(demoEvent.organizerEmail);

    if (!organizerId) {
      throw new Error(`Organizer account not found for ${demoEvent.organizerEmail}`);
    }

    const eventData = {
      organizerId,
      title: demoEvent.title,
      description: demoEvent.description,
      category: demoEvent.category,
      location: demoEvent.location,
      eventDate: dateAtNoonUtc(demoEvent.daysFromNow),
      startTime: demoEvent.startTime,
      endTime: demoEvent.endTime,
      price: demoEvent.price,
      capacity: demoEvent.capacity,
      coverImage: demoEvent.coverImage,
      status: demoEvent.status,
    };

    const existing = await prisma.event.findUnique({ where: { id: demoEvent.id } });

    await prisma.event.upsert({
      where: { id: demoEvent.id },
      update: eventData,
      create: { id: demoEvent.id, ...eventData },
    });

    if (existing) {
      eventsUpdated += 1;
    } else {
      eventsCreated += 1;
    }
  }

  const attendeeIds = attendees
    .map((attendee) => userIdByEmail.get(attendee.email.toLowerCase()))
    .filter((id): id is string => Boolean(id));

  if (attendeeIds.length !== attendees.length) {
    throw new Error('Not all attendee accounts were resolved before creating registrations.');
  }

  const registrationRows: Prisma.RegistrationCreateManyInput[] = [];

  demoEvents.forEach((demoEvent, eventIndex) => {
    if (demoEvent.attendeeCount === 0 && !demoEvent.cancelledCount) {
      return;
    }

    const eventDate = dateAtNoonUtc(demoEvent.daysFromNow);
    const startIndex = (eventIndex * 5) % attendeeIds.length;
    const confirmedIds: string[] = [];

    for (let i = 0; i < demoEvent.attendeeCount; i += 1) {
      const userId = attendeeIds[(startIndex + i) % attendeeIds.length];
      confirmedIds.push(userId);
      registrationRows.push({
        userId,
        eventId: demoEvent.id,
        registrationDate: registrationDateFor(eventDate, eventIndex * 11 + i * 7),
        status: RegistrationStatus.CONFIRMED,
      });
    }

    const usedIds = new Set(confirmedIds);
    let scan = (startIndex + demoEvent.attendeeCount + 2) % attendeeIds.length;
    let cancelledCreated = 0;
    let guard = 0;

    while (cancelledCreated < (demoEvent.cancelledCount ?? 0) && guard < attendeeIds.length * 2) {
      const userId = attendeeIds[scan % attendeeIds.length];
      scan += 1;
      guard += 1;

      if (usedIds.has(userId)) {
        continue;
      }

      usedIds.add(userId);
      cancelledCreated += 1;
      registrationRows.push({
        userId,
        eventId: demoEvent.id,
        registrationDate: registrationDateFor(eventDate, eventIndex * 13 + cancelledCreated * 17 + 31),
        status: RegistrationStatus.CANCELLED,
      });
    }
  });

  const registrationResult = await prisma.registration.createMany({
    data: registrationRows,
    skipDuplicates: true,
  });

  const registrationCreated = registrationResult.count;
  const registrationExisting = registrationRows.length - registrationCreated;

  const [totalUsers, totalEvents, totalRegistrations] = await Promise.all([
    prisma.user.count(),
    prisma.event.count(),
    prisma.registration.count(),
  ]);

  console.log('');
  console.log('✨ VYBE demo seed complete.');
  console.log(`   Users:         ${usersCreated} created, ${usersExisting} existing (${totalUsers} total)`);
  console.log(`   Events:        ${eventsCreated} created, ${eventsUpdated} updated (${totalEvents} total)`);
  console.log(
    `   Registrations: ${registrationCreated} created, ${registrationExisting} existing (${totalRegistrations} total)`
  );
  console.log('');
  console.log('🔐 Demo accounts (development only — password: Password123!)');
  console.log('   Admin:     admin@vybe.com');
  console.log('   Organizer: sarah.organizer@vybe.com');
  console.log('   Attendee:  alex@example.com');
  console.log('');
  console.log('ℹ️  No records were deleted. User accounts were left untouched; demo event details were refreshed in place.');
}

main()
  .catch((error) => {
    console.error('❌ Seeding error:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
