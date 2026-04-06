const request = require('supertest');
const app = require('../index');
const prisma = require('../utils/prisma');
const jwt = require('jsonwebtoken');

describe('Records Routes', () => {
  let token;
  let recordId;

  beforeAll(async () => {
    // Create a test user
    const user = await prisma.user.create({
      data: {
        name: 'Test Admin',
        email: 'admin@test.com',
        password: 'hashed',
        role: 'ADMIN',
      },
    });
    token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
  });

  afterAll(async () => {
    await prisma.financialRecord.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it('should get records with valid token', async () => {
    const res = await request(app)
      .get('/api/records')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should fail to get records without token', async () => {
    const res = await request(app)
      .get('/api/records');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should create a record with ADMIN token', async () => {
    const res = await request(app)
      .post('/api/records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: 100,
        type: 'INCOME',
        category: 'Salary',
        date: '2023-01-01',
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    recordId = res.body.data.id;
  });

  it('should fail to create record with VIEWER token', async () => {
    const viewer = await prisma.user.create({
      data: {
        name: 'Test Viewer',
        email: 'viewer@test.com',
        password: 'hashed',
        role: 'VIEWER',
      },
    });
    const viewerToken = jwt.sign({ id: viewer.id }, process.env.JWT_SECRET);

    const res = await request(app)
      .post('/api/records')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        amount: 100,
        type: 'INCOME',
        category: 'Salary',
        date: '2023-01-01',
      });
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should get dashboard summary with ANALYST token', async () => {
    const analyst = await prisma.user.create({
      data: {
        name: 'Test Analyst',
        email: 'analyst@test.com',
        password: 'hashed',
        role: 'ANALYST',
      },
    });
    const analystToken = jwt.sign({ id: analyst.id }, process.env.JWT_SECRET);

    const res = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${analystToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});