require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@test.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  const analyst = await prisma.user.upsert({
    where: { email: 'analyst@test.com' },
    update: {},
    create: {
      name: 'Analyst User',
      email: 'analyst@test.com',
      password: hashedPassword,
      role: 'ANALYST',
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@test.com' },
    update: {},
    create: {
      name: 'Viewer User',
      email: 'viewer@test.com',
      password: hashedPassword,
      role: 'VIEWER',
    },
  });

  // Create records
  const categories = ['Salary', 'Freelance', 'Food', 'Rent', 'Transport', 'Entertainment', 'Medical', 'Shopping'];
  const records = [];

  for (let i = 0; i < 15; i++) {
    const type = Math.random() > 0.5 ? 'INCOME' : 'EXPENSE';
    const amount = Math.floor(Math.random() * 1000) + 100;
    const category = categories[Math.floor(Math.random() * categories.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365));

    records.push({
      amount,
      type,
      category,
      date,
      userId: admin.id,
    });
  }

  await prisma.financialRecord.createMany({
    data: records,
  });

  console.log('Seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });