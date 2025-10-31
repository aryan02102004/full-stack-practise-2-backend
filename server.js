const express = require('express');
const app = express();

// ---------- Middleware 1: Logging Middleware ----------
const loggerMiddleware = (req, res, next) => {
  const currentTime = new Date().toISOString();
  console.log(`[${currentTime}] ${req.method} ${req.url}`);
  next();
};

// Apply logging middleware globally
app.use(loggerMiddleware);

// ---------- Middleware 2: Bearer Token Authentication ----------
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  const token = authHeader.split(' ')[1];

  if (token !== 'mysecrettoken') {
    return res.status(403).json({ error: 'Invalid or missing Bearer token' });
  }

  next();
};

// ---------- Routes ----------
app.get('/public', (req, res) => {
  res.json({ message: 'This is a public route. No token required.' });
});

app.get('/protected', authenticateToken, (req, res) => {
  res.json({ message: 'Access granted. You are authenticated!' });
});

// ---------- Start Server ----------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
