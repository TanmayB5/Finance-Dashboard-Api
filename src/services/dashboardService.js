const prisma = require('../utils/prisma');

const getSummary = async () => {
  const records = await prisma.financialRecord.findMany({
    where: { isDeleted: false },
  });

  let totalIncome = 0;
  let totalExpenses = 0;
  const categoryTotals = {};

  records.forEach(record => {
    if (record.type === 'INCOME') {
      totalIncome += record.amount;
    } else {
      totalExpenses += record.amount;
    }
    if (!categoryTotals[record.category]) {
      categoryTotals[record.category] = 0;
    }
    categoryTotals[record.category] += record.amount;
  });

  const netBalance = totalIncome - totalExpenses;

  const categoryWiseTotals = Object.entries(categoryTotals).map(([category, total]) => ({
    category,
    total,
  }));

  // Monthly trends last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const recentRecords = records.filter(r => r.date >= sixMonthsAgo);

  const monthMap = {};
  recentRecords.forEach(record => {
    const month = record.date.toISOString().slice(0, 7); // YYYY-MM
    if (!monthMap[month]) {
      monthMap[month] = { income: 0, expense: 0 };
    }
    if (record.type === 'INCOME') {
      monthMap[month].income += record.amount;
    } else {
      monthMap[month].expense += record.amount;
    }
  });

  const monthlyTrends = Object.entries(monthMap).map(([month, data]) => ({
    month,
    ...data,
  })).sort((a, b) => a.month.localeCompare(b.month));

  // Recent transactions
  const recentTransactions = await prisma.financialRecord.findMany({
    where: { isDeleted: false },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    categoryWiseTotals,
    monthlyTrends,
    recentTransactions,
  };
};

module.exports = { getSummary };