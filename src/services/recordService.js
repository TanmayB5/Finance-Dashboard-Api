const prisma = require('../utils/prisma');

const createRecord = async (amount, type, category, date, notes, userId) => {
  return await prisma.financialRecord.create({
    data: {
      amount,
      type,
      category,
      date: new Date(date),
      notes,
      userId,
    },
  });
};

const getRecords = async (filters) => {
  const { type, category, from, to, page = 1, limit = 10 } = filters;
  const where = {
    isDeleted: false,
  };
  if (type) where.type = type;
  if (category) where.category = category;
  if (from) where.date = { gte: new Date(from) };
  if (to) where.date = { ...where.date, lte: new Date(to) };

  const total = await prisma.financialRecord.count({ where });
  const records = await prisma.financialRecord.findMany({
    where,
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { createdAt: 'desc' },
  });

  return {
    records,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getRecordById = async (id) => {
  return await prisma.financialRecord.findUnique({
    where: { id, isDeleted: false },
  });
};

const updateRecord = async (id, data) => {
  if (data.date) data.date = new Date(data.date);
  return await prisma.financialRecord.update({
    where: { id },
    data,
  });
};

const deleteRecord = async (id) => {
  return await prisma.financialRecord.update({
    where: { id },
    data: { isDeleted: true },
  });
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };