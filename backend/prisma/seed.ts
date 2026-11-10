import { PrismaClient, Role, EventStatus, RegistrationStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting VYBE database seeding...');

  // Clean existing data in reverse order of dependencies
  await prisma.registration.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      fullName: 'System Admin',
      email: 'admin@vybe.com',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const organizer1 = await prisma.user.create({
    data: {
      fullName: 'Sarah Jenkins',
      email: 'sarah.organizer@vybe.com',
      passwordHash,
      role: Role.ORGANIZER,
    },
  });

  const organizer2 = await prisma.user.create({
    data: {
      fullName: 'Marco Vance',
      email: 'marco.organizer@vybe.com',
      passwordHash,
      role: Role.ORGANIZER,
    },
  });

  const user1 = await prisma.user.create({
    data: {
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      passwordHash,
      role: Role.USER,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      fullName: 'Emily Chen',
      email: 'emily@example.com',
      passwordHash,
      role: Role.USER,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      fullName: 'Liam Brooks',
      email: 'liam@example.com',
      passwordHash,
      role: Role.USER,
    },
  });

  console.log('✅ Users seeded successfully');

  // 2. Create Events
  const event1 = await prisma.event.create({
    data: {
      organizerId: organizer1.id,
      title: 'Global Tech Summit 2026',
      description: 'The premier conference on artificial intelligence, cloud architectures, and agentic workflows. Join 500+ tech leaders, software architects, and visionaries for keynotes and hands-on workshops.',
      category: 'Technology',
      location: 'Metropolitan Convention Center, New York',
      eventDate: new Date('2026-12-15T09:00:00Z'),
      startTime: '09:00',
      endTime: '17:30',
      price: 199.99,
      capacity: 250,
      coverImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  const event2 = await prisma.event.create({
    data: {
      organizerId: organizer2.id,
      title: 'Sunset Indie Music & Arts Festival',
      description: 'Experience an unforgettable evening of live indie bands, interactive art installations, local artisanal food trucks, and craft beverages under the golden sunset.',
      category: 'Music',
      location: 'Sunset Bay Pier Amphitheater, San Francisco',
      eventDate: new Date('2026-11-28T16:00:00Z'),
      startTime: '16:00',
      endTime: '23:00',
      price: 45.0,
      capacity: 150,
      coverImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  const event3 = await prisma.event.create({
    data: {
      organizerId: organizer1.id,
      title: 'NextGen Startup Pitch Night',
      description: 'Ten selected early-stage startups present their disruptive ideas to top-tier angel investors and venture capitalists. Networking mixer and refreshments provided.',
      category: 'Business',
      location: 'Innovation Hub Downtown, Austin',
      eventDate: new Date('2026-12-05T18:30:00Z'),
      startTime: '18:30',
      endTime: '21:30',
      price: 0.0,
      capacity: 80,
      coverImage: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  const event4 = await prisma.event.create({
    data: {
      organizerId: organizer2.id,
      title: 'Artisan Food & Craft Wine Gala',
      description: 'Celebrate culinary mastery with gourmet multi-course pairings prepared by award-winning local chefs and boutique vineyards.',
      category: 'Food & Drink',
      location: 'The Glasshouse Pavilion, Chicago',
      eventDate: new Date('2026-12-20T19:00:00Z'),
      startTime: '19:00',
      endTime: '22:30',
      price: 85.0,
      capacity: 60,
      coverImage: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  const event5 = await prisma.event.create({
    data: {
      organizerId: organizer1.id,
      title: 'Urban Marathon & 10K Fitness Challenge',
      description: 'Join thousands of passionate runners through scenic city streets. Fully supported aid stations, chip timing, finisher medals, and post-race celebration.',
      category: 'Sports',
      location: 'Centennial Park Esplanade, Seattle',
      eventDate: new Date('2027-01-10T07:00:00Z'),
      startTime: '07:00',
      endTime: '12:00',
      price: 35.0,
      capacity: 500,
      coverImage: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  const event6 = await prisma.event.create({
    data: {
      organizerId: organizer2.id,
      title: 'Architectural Photography Masterclass',
      description: 'Hands-on architectural and urban street photography workshop led by award-winning photographers. Covers composition, lighting, and post-processing techniques.',
      category: 'Art & Culture',
      location: 'Metropolis Design Center, Boston',
      eventDate: new Date('2026-12-12T10:00:00Z'),
      startTime: '10:00',
      endTime: '15:00',
      price: 75.0,
      capacity: 25,
      coverImage: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  console.log('✅ Events seeded successfully');

  // 3. Create Registrations
  await prisma.registration.create({
    data: {
      userId: user1.id,
      eventId: event1.id,
      status: RegistrationStatus.CONFIRMED,
    },
  });

  await prisma.registration.create({
    data: {
      userId: user1.id,
      eventId: event2.id,
      status: RegistrationStatus.CONFIRMED,
    },
  });

  await prisma.registration.create({
    data: {
      userId: user2.id,
      eventId: event1.id,
      status: RegistrationStatus.CONFIRMED,
    },
  });

  await prisma.registration.create({
    data: {
      userId: user2.id,
      eventId: event3.id,
      status: RegistrationStatus.CONFIRMED,
    },
  });

  await prisma.registration.create({
    data: {
      userId: user3.id,
      eventId: event4.id,
      status: RegistrationStatus.CONFIRMED,
    },
  });

  console.log('✅ Registrations seeded successfully');
  console.log('✨ Database seeding complete! Test accounts:');
  console.log('   Admin: admin@vybe.com / Password123!');
  console.log('   Organizer 1: sarah.organizer@vybe.com / Password123!');
  console.log('   Organizer 2: marco.organizer@vybe.com / Password123!');
  console.log('   User: alex@example.com / Password123!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
