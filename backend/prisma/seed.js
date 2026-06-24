const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({});

async function main() {
  const adminEmail = 'admin@storerating.com';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  let adminId;
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    const admin = await prisma.user.create({
      data: {
        name: 'System Administrator Super', // 26 chars
        email: adminEmail,
        password: hashedPassword,
        address: '123 Admin St, Rating City',
        role: 'ADMIN'
      }
    });
    adminId = admin.id;
    console.log('Admin user seeded! Email: admin@storerating.com | Password: Admin@123');
  } else {
    adminId = existingAdmin.id;
    console.log('Admin user already exists.');
  }

  // Seed Store Owners
  const ownerHashed = await bcrypt.hash('Owner@123', 10);
  const owner1 = await prisma.user.upsert({
    where: { email: 'owner1@stores.com' },
    update: {},
    create: {
      name: 'Owner Number One For Store Alpha',
      email: 'owner1@stores.com',
      password: ownerHashed,
      address: 'Owner 1 Address',
      role: 'STORE_OWNER'
    }
  });

  const owner2 = await prisma.user.upsert({
    where: { email: 'owner2@stores.com' },
    update: {},
    create: {
      name: 'Owner Number Two For Store Beta',
      email: 'owner2@stores.com',
      password: ownerHashed,
      address: 'Owner 2 Address',
      role: 'STORE_OWNER'
    }
  });

  // Seed Stores
  const store1 = await prisma.store.upsert({
    where: { id: 'seed-store-1' },
    update: {},
    create: {
      id: 'seed-store-1',
      name: 'Tech Haven Store',
      email: 'contact@techhaven.com',
      address: '404 Silicon Boulevard',
      ownerId: owner1.id
    }
  });

  const store2 = await prisma.store.upsert({
    where: { id: 'seed-store-2' },
    update: {},
    create: {
      id: 'seed-store-2',
      name: 'Retro Gamers Hub',
      email: 'info@retrogamers.com',
      address: '1985 Arcade Street',
      ownerId: owner2.id
    }
  });

  const store3 = await prisma.store.upsert({
    where: { id: 'seed-store-3' },
    update: {},
    create: {
      id: 'seed-store-3',
      name: 'Minimalist Coffee',
      email: 'hello@minimalist.com',
      address: '101 Bean Avenue',
      ownerId: owner1.id
    }
  });

  // Seed Normal Users
  const userHashed = await bcrypt.hash('User@123', 10);
  const user1 = await prisma.user.upsert({
    where: { email: 'user1@normal.com' },
    update: {},
    create: {
      name: 'Normal User Johnathan Doe Senior',
      email: 'user1@normal.com',
      password: userHashed,
      address: 'User 1 Address',
      role: 'NORMAL'
    }
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@normal.com' },
    update: {},
    create: {
      name: 'Normal User Alice Bobbington III',
      email: 'user2@normal.com',
      password: userHashed,
      address: 'User 2 Address',
      role: 'NORMAL'
    }
  });

  // Seed Ratings
  const ratingsToSeed = [
    { userId: user1.id, storeId: store1.id, score: 5 },
    { userId: user1.id, storeId: store2.id, score: 4 },
    { userId: user2.id, storeId: store1.id, score: 3 },
    { userId: user2.id, storeId: store3.id, score: 5 },
  ];

  for (const r of ratingsToSeed) {
    await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: r.userId,
          storeId: r.storeId
        }
      },
      update: {},
      create: r
    });
  }

  console.log('Sample Data Seeded!');
  console.log('Store Owners: owner1@stores.com, owner2@stores.com (Password: Owner@123)');
  console.log('Normal Users: user1@normal.com, user2@normal.com (Password: User@123)');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
