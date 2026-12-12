import express from 'express';

const router = express.Router();

const users = [];
const sessions = new Map();

function createToken(email) {
  const token = `token-${Buffer.from(`${email}:${Date.now()}:${Math.random()}`).toString('base64url')}`;
  sessions.set(token, email);
  return token;
}

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization token is required.' });
  }

  const token = authHeader.slice(7).trim();
  const email = sessions.get(token);
  if (!email) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }

  req.userEmail = email;
  return next();
}

router.post('/register', (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }

  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }

  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = users.find((u) => u.email === email);
  if (existing) {
    return res.status(409).json({ error: 'Email is already registered.' });
  }

  const newUser = { id: users.length + 1, name, email, password };
  users.push(newUser);

  return res.status(201).json({
    message: 'User registered successfully.',
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createToken(user.email);
  return res.status(200).json({
    message: 'Login successful.',
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

router.get('/dashboard', authenticate, (req, res) => {
  const user = users.find((u) => u.email === req.userEmail);
  return res.status(200).json({
    user: { id: user.id, name: user.name, email: user.email },
    stats: {
      totalUsers: users.length,
      activeSessions: sessions.size,
    },
  });
});

router.get('/analytics', authenticate, (req, res) => {
  const period = req.query.period || '7d';
  const validPeriods = ['7d', '30d', '90d'];

  if (!validPeriods.includes(period)) {
    return res.status(400).json({ error: 'Invalid period. Allowed values: 7d, 30d, 90d.' });
  }

  return res.status(200).json({
    period,
    metrics: {
      pageViews: period === '7d' ? 1200 : period === '30d' ? 4800 : 14200,
      uniqueVisitors: period === '7d' ? 350 : period === '30d' ? 1400 : 3900,
      conversionRate: 0.042,
    },
  });
});

export default router;
