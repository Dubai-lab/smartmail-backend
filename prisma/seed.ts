import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting SmartMail seed process...');

  // 1️⃣ CREATE DEFAULT PLANS
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  const freePlan = await prisma.plan.upsert({
    where: { name: 'Free' },
    update: {},
    create: {
      name: 'Free',
      type: 'FREE',
      emailLimit: 100,
      templatesLimit: 3,
      smtpLimit: 1,
      price: 0,
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  await prisma.plan.upsert({
    where: { name: 'Professional' },
    update: {},
    create: {
      name: 'Professional',
      type: 'PROFESSIONAL',
      emailLimit: 1000,
      templatesLimit: 10,
      smtpLimit: 3,
      price: 15.0,
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  await prisma.plan.upsert({
    where: { name: 'Business' },
    update: {},
    create: {
      name: 'Business',
      type: 'BUSINESS',
      emailLimit: 10000,
      templatesLimit: 50,
      smtpLimit: 10,
      price: 49.0,
    },
  });

  console.log('✅ Default plans created.');

  // 2️⃣ CREATE DEFAULT ADMIN USER
  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  await prisma.user.upsert({
    where: { email: 'admin@smartmail.io' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@smartmail.io',
      password: hashedPassword,
      role: 'ADMIN',
      isVerified: true,
      profileImage:
        'https://api.dicebear.com/9.x/avataaars/svg?seed=SmartAdmin',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      planId: freePlan.id,
      bio: 'SmartMail Platform Administrator',
    },
  });

  console.log('✅ Admin user created: admin@smartmail.io / Admin@123');

  // 3️⃣ CREATE SYSTEM SETTINGS
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  await prisma.setting.upsert({
    where: { systemEmail: 'no-reply@smartmail.io' },
    update: {},
    create: {
      systemEmail: 'no-reply@smartmail.io',
      defaultSMTPHost: 'smtp.gmail.com',
      defaultSMTPPort: 587,
      maintenanceMode: false,
      maintenanceMsg:
        'We’re currently under maintenance. Please check back soon.',
      enforce2FA: false,
    },
  });

  console.log('✅ System settings initialized.');

  console.log('🎉 SmartMail seeding complete.');
}

main()
  .then(async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await prisma.$disconnect();
    process.exit(1);
  });
