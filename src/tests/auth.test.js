const request = require('supertest');
const app = require('../index'); // Assuming index exports app
const prisma = require('../utils/prisma');

describe('Auth Routes', () => {
  beforeAll(async () => {
    // Clean up
    await prisma.financialRecord.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should register a user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'uniquetestuser@test.com',
        password: 'password123',
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('should fail to register with duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User2',
        email: 'uniquetestuser@test.com',
        password: 'password123',
      });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should login successfully', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'uniquetestuser@test.com',
        password: 'password123',
      });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
  });

  it('should fail login with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@test.com',
        password: 'wrongpassword',
      });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});