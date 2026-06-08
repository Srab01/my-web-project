const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const dbPath = path.join(__dirname, 'users.db');

const db = new sqlite3.Database(dbPath, err => {
  if (err) {
    console.error('Failed to open database:', err.message);
    process.exit(1);
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Create users table if it doesn't exist
const initQuery = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL
);
`;

db.run(initQuery, err => {
  if (err) {
    console.error('Failed to create users table:', err.message);
    process.exit(1);
  }
});

app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const hashedPassword = await bcrypt.hash(password, 10);

  const insertQuery = 'INSERT INTO users (email, password) VALUES (?, ?)';
  db.run(insertQuery, [normalizedEmail, hashedPassword], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ success: false, message: 'Email already registered.' });
      }
      return res.status(500).json({ success: false, message: 'Could not register user.' });
    }
    return res.json({ success: true, message: 'Registration successful. You can now log in.' });
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const query = 'SELECT id, email, password FROM users WHERE email = ?';
  db.get(query, [normalizedEmail], async (err, user) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Login failed.' });
    }
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
    }

    return res.json({ success: true, message: 'Login successful.', userId: user.id, email: user.email });
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
