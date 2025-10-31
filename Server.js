const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

// ---------- Hardcoded User ----------
const USER = {
  username: 'admin',
  password: 'password123'
};

// ---------- Bank Account Data ----------
let accountBalance = 1000; // initial balance

// ---------- JWT Secret Key ----------
const JWT_SECRET = 'myjwtsecretkey';

// ---------- Login Route (Generates JWT) ----------
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Validate user credentials
  if (username === USER.username && password === USER.password) {
    // Generate JWT token
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ message: 'Login successful', token });
  }

  res.status(401).json({ error: 'Invalid username or password' });
});

// ---------- Middleware: Verify JWT Token ----------
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header missing' });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    req.user = decoded; // store user info
    next();
  });
};

// ---------- Protected Routes ----------

// View account balance
app.get('/balance', verifyToken, (req, res) => {
  res.json({ username: req.user.username, balance: accountBalance });
});

// Deposit money
app.post('/deposit', verifyToken, (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid deposit amount' });
  }

  accountBalance += amount;
  res.json({ message: 'Deposit successful', newBalance: accountBalance });
});

// Withdraw money
app.post('/withdraw', verifyToken, (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid withdrawal amount' });
  }

  if (amount > accountBalance) {
    return res.status(400).json({ error: 'Insufficient balance' });
  }

  accountBalance -= amount;
  res.json({ message: 'Withdrawal successful', newBalance: accountBalance });
});

// ---------- Start Server ----------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
