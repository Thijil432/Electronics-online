// server.js
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const path = require('path');
const jwt = require("jsonwebtoken");
const JWT_SECRET = "MY_SUPER_SECRET_KEY"; // <-- you can change this

const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;
const SALT_ROUNDS = 10;

// Remove body-parser require
// const bodyParser = require('body-parser');

// Use Express's built-in JSON parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/ecommerce-webpage', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

// API Routes

// Login route
// Login route (JWT version)
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // 🔥 Create JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.status(200).json({
      message: 'Login successful!',
      token
    });

  } catch (err) {
    console.error('Error during login:', err);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// Register route
app.post('/api/register', async (req, res) => {
  try {
    console.log('Register body:', req.body);

    let { email, password } = req.body;

    if (!email || !password || !email.trim() || !password.trim()) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    email = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const newUser = new User({ email, password: hashed });
    await newUser.save();

    return res.status(201).json({ message: 'Registration successful!' });

  } catch (err) {
    if (err.code === 11000) { // duplicate key error
      return res.status(409).json({ message: 'Email already exists.' });
    }
    console.error('Error during registration:', err);
    return res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// fallback: serve index (for direct routes)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
