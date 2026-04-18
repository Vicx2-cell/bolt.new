import { PrismaClient, TransactionType, TransactionStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding DILL database...');

  // Demo user
  const passwordHash = await bcrypt.hash('dill2024!', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@dill.app' },
    update: {},
    create: {
      email: 'demo@dill.app',
      name: 'Amaka Okonkwo',
      phone: '+2348012345678',
      passwordHash,
      referralCode: 'AMAKA2024',
      subscriptionTier: 'pro',
      preferences: {
        create: {
          language: 'en',
          currency: 'NGN',
          timezone: 'Africa/Lagos',
          dailyReminder: true,
          reminderTime: '20:00',
        },
      },
    },
    include: { preferences: true },
  });

  console.log(`✅ Demo user: ${user.email}`);

  // Customers
  const customers = await Promise.all([
    prisma.customer.upsert({
      where: { id: 'cust_001' },
      update: {},
      create: {
        id: 'cust_001',
        userId: user.id,
        name: 'Chukwudi Eze',
        phone: '+2348023456789',
        totalOwed: 15000,
        totalPaid: 5000,
        note: 'Buys tomatoes weekly',
      },
    }),
    prisma.customer.upsert({
      where: { id: 'cust_002' },
      update: {},
      create: {
        id: 'cust_002',
        userId: user.id,
        name: 'Fatima Aliyu',
        phone: '+2348034567890',
        totalOwed: 8500,
        totalPaid: 0,
        note: 'Regular customer, pays end of month',
      },
    }),
    prisma.customer.upsert({
      where: { id: 'cust_003' },
      update: {},
      create: {
        id: 'cust_003',
        userId: user.id,
        name: 'Yusuf Bello',
        phone: '+2348045678901',
        totalOwed: 0,
        totalPaid: 22000,
        note: 'Always pays on time 👍',
      },
    }),
    prisma.customer.upsert({
      where: { id: 'cust_004' },
      update: {},
      create: {
        id: 'cust_004',
        userId: user.id,
        name: 'Ngozi Adeyemi',
        phone: '+2348056789012',
        totalOwed: 3200,
        totalPaid: 1800,
      },
    }),
  ]);

  console.log(`✅ ${customers.length} customers created`);

  // Transactions for the past 7 days
  const now = new Date();
  const transactions = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    date.setHours(9, 0, 0, 0);

    // Income transactions
    const incomeAmounts = [12000, 8500, 15000, 7200, 18000, 9500, 11000];
    transactions.push({
      userId: user.id,
      amount: incomeAmounts[6 - i],
      currency: 'NGN',
      type: TransactionType.INCOME,
      status: TransactionStatus.COMPLETED,
      note: i === 0 ? 'Today sales - tomatoes and peppers' : `Day ${7 - i} sales`,
      createdAt: date,
      updatedAt: date,
    });

    // Some debt transactions
    if (i % 2 === 0 && i > 0) {
      const debtDate = new Date(date);
      debtDate.setHours(14, 0, 0, 0);
      transactions.push({
        userId: user.id,
        customerId: customers[i % 4].id,
        amount: 5000 + (i * 1000),
        currency: 'NGN',
        type: TransactionType.DEBT_CREATED,
        status: TransactionStatus.COMPLETED,
        note: 'Goods on credit',
        createdAt: debtDate,
        updatedAt: debtDate,
      });
    }
  }

  await prisma.transaction.createMany({ data: transactions });
  console.log(`✅ ${transactions.length} transactions created`);

  // Payment links
  await prisma.payment.createMany({
    data: [
      {
        userId: user.id,
        customerId: customers[0].id,
        amount: 15000,
        currency: 'NGN',
        status: 'PENDING',
        paystackLink: 'https://paystack.com/pay/demo-link-001',
      },
      {
        userId: user.id,
        customerId: customers[1].id,
        amount: 8500,
        currency: 'NGN',
        status: 'SENT',
        paystackLink: 'https://paystack.com/pay/demo-link-002',
        sentViaWhatsApp: true,
        reminderCount: 1,
      },
    ],
  });

  console.log('✅ Payment links created');
  console.log('');
  console.log('🎉 Seed complete!');
  console.log('');
  console.log('Demo credentials:');
  console.log('  Email:    demo@dill.app');
  console.log('  Password: dill2024!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
