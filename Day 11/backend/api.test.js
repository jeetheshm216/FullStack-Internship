import express from 'express';
import request from 'supertest';
import apiRouter from './apiRoutes.js';

const app = express();
app.use(express.json());
app.use('/api', apiRouter);

describe('API Tests: Register, Login, Dashboard, Analytics', () => {
  const validUser = {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'password123',
  };
  let authToken = '';

  describe('POST /api/register', () => {
    test('registers a new user with valid data', async () => {
      const res = await request(app)
        .post('/api/register')
        .send(validUser)
        .expect(201);

      expect(res.body.message).toBe('User registered successfully.');
      expect(res.body.user).toEqual({
        id: 1,
        name: validUser.name,
        email: validUser.email,
      });
      expect(res.body.user.password).toBeUndefined();
    });

    test('rejects registration with missing fields', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({ email: 'bob@example.com' })
        .expect(400);

      expect(res.body.error).toBe('Name, email, and password are required.');
    });

    test('rejects registration with invalid email', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({ name: 'Bob', email: 'invalid-email', password: 'password123' })
        .expect(400);

      expect(res.body.error).toBe('A valid email address is required.');
    });

    test('rejects registration with short password', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({ name: 'Bob', email: 'bob@example.com', password: '123' })
        .expect(400);

      expect(res.body.error).toBe('Password must be at least 6 characters.');
    });

    test('rejects duplicate email registration', async () => {
      const res = await request(app)
        .post('/api/register')
        .send(validUser)
        .expect(409);

      expect(res.body.error).toBe('Email is already registered.');
    });
  });

  describe('POST /api/login', () => {
    test('logs in with valid credentials and returns a token', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({ email: validUser.email, password: validUser.password })
        .expect(200);

      expect(res.body.message).toBe('Login successful.');
      expect(typeof res.body.token).toBe('string');
      expect(res.body.token.length).toBeGreaterThan(0);
      expect(res.body.user.email).toBe(validUser.email);
      authToken = res.body.token;
    });

    test('rejects login with missing credentials', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({ email: validUser.email })
        .expect(400);

      expect(res.body.error).toBe('Email and password are required.');
    });

    test('rejects login with wrong password', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({ email: validUser.email, password: 'wrongpassword' })
        .expect(401);

      expect(res.body.error).toBe('Invalid email or password.');
    });
  });

  describe('GET /api/dashboard', () => {
    test('returns dashboard data for authenticated user', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.user.email).toBe(validUser.email);
      expect(res.body.stats).toHaveProperty('totalUsers', 1);
      expect(res.body.stats).toHaveProperty('activeSessions');
    });

    test('rejects request without authorization header', async () => {
      const res = await request(app).get('/api/dashboard').expect(401);
      expect(res.body.error).toBe('Authorization token is required.');
    });

    test('rejects request with invalid token', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(res.body.error).toBe('Invalid or expired token.');
    });
  });

  describe('GET /api/analytics', () => {
    test('returns analytics data for default period (7d)', async () => {
      const res = await request(app)
        .get('/api/analytics')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.period).toBe('7d');
      expect(res.body.metrics).toHaveProperty('pageViews', 1200);
      expect(res.body.metrics).toHaveProperty('uniqueVisitors', 350);
    });

    test('returns analytics data for valid period query (30d)', async () => {
      const res = await request(app)
        .get('/api/analytics?period=30d')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.period).toBe('30d');
      expect(res.body.metrics).toHaveProperty('pageViews', 4800);
    });

    test('rejects invalid period query parameter', async () => {
      const res = await request(app)
        .get('/api/analytics?period=1y')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(res.body.error).toBe('Invalid period. Allowed values: 7d, 30d, 90d.');
    });

    test('rejects unauthenticated analytics request', async () => {
      const res = await request(app).get('/api/analytics').expect(401);
      expect(res.body.error).toBe('Authorization token is required.');
    });
  });
});
