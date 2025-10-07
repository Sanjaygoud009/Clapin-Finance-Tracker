const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', './src/views');
app.set('layout', 'layout');
app.use(expressLayouts);

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Models
const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  resetPasswordToken: String,
  resetPasswordExpires: Date
}));

const Member = mongoose.model('Member', new mongoose.Schema({
  name: String,
  enrollmentNo: String,
  joiningDate: Date,
  amountPaid: Number,
  paymentStatus: String,
  paymentPlatform: String,
  batch: String
}));

const Fund = mongoose.model('Fund', new mongoose.Schema({
  type: String,
  date: Date,
  amount: Number,
  purpose: String
}));

const Withdrawal = mongoose.model('Withdrawal', new mongoose.Schema({
  name: String,
  joinedDate: Date,
  withdrawalDate: Date,
  amountPaidBack: Number,
  paymentStatus: String
}));

const Treasurer = mongoose.model('Treasurer', new mongoose.Schema({
  name: String,
  email: String,
  phone: String
}));

// Middleware to check admin
const authMiddleware = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.redirect('/login');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.isAdmin = decoded.isAdmin;
    next();
  } catch (err) {
    res.redirect('/login');
  }
};

// Routes
app.get('/login', (req, res) => res.render('pages/login', { error: null }));
app.get('/forgot-password', (req, res) => res.render('pages/forgot_password'));
app.get('/reset-password/:token', (req, res) => res.render('pages/reset_password', { token: req.params.token }));

app.get('/members', authMiddleware, async (req, res) => {
  const members = await Member.find();
  const grouped = members.reduce((acc, member) => {
    acc[member.batch] = acc[member.batch] || [];
    acc[member.batch].push(member);
    return acc;
  }, {});
  res.render('pages/members', { grouped, isAdmin: req.isAdmin, error: null });
});

app.get('/funds', authMiddleware, async (req, res) => {
  const expenses = await Fund.find({ type: 'Expense' });
  const income = await Fund.find({ type: 'Income' });
  const withdrawals = await Withdrawal.find();
  const totals = {
    totalCollected: income.reduce((sum, item) => sum + item.amount, 0),
    totalSpent: expenses.reduce((sum, item) => sum + item.amount, 0),
    totalWithdrawn: withdrawals.reduce((sum, item) => sum + item.amountPaidBack, 0),
    currentBalance: income.reduce((sum, item) => sum + item.amount, 0) -
                    expenses.reduce((sum, item) => sum + item.amount, 0) -
                    withdrawals.reduce((sum, item) => sum + item.amountPaidBack, 0)
  };
  res.render('pages/funds', { expenses, income, withdrawals, totals, isAdmin: req.isAdmin, error: null });
});

app.get('/admin-management', authMiddleware, async (req, res) => {
  const treasurer = await Treasurer.findOne() || { name: '', email: '', phone: '' };
  res.render('pages/admin_management', { treasurer, isAdmin: req.isAdmin, error: null });
});

// API Routes
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ msg: 'Invalid Credentials' });
    }
    const token = jwt.sign({ id: user._id, isAdmin: user.isAdmin }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.cookie('token', token, { httpOnly: true });
    res.json({ msg: 'Login successful' });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset - Clap-IN Finance Tracker',
      text: `Click to reset your password: http://localhost:5000/reset-password/${token}\n\nIf you did not request this, please ignore this email.`
    };

    await transporter.sendMail(mailOptions);
    res.json({ msg: 'Reset link sent to your email' });
  } catch (err) {
    console.error('Email error:', err);
    res.status(500).json({ msg: 'Failed to send email' });
  }
});

app.post('/api/auth/reset-password/:token', async (req, res) => {
  const { password } = req.body;
  try {
    const decoded = jwt.verify(req.params.token, process.env.JWT_SECRET);
    const user = await User.findOne({ _id: decoded.id, resetPasswordToken: req.params.token, resetPasswordExpires: { $gt: Date.now() } });
    if (!user) return res.status(400).json({ msg: 'Invalid or expired token' });

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ msg: 'Password reset successful' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.post('/api/members', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    const member = new Member(req.body);
    await member.save();
    res.json({ msg: 'Member added' });
  } catch (err) {
    console.error('Add member error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.put('/api/members/:id', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    await Member.findByIdAndUpdate(req.params.id, req.body);
    res.json({ msg: 'Member updated' });
  } catch (err) {
    console.error('Update member error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.delete('/api/members/:id', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    await Member.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Member deleted' });
  } catch (err) {
    console.error('Delete member error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.post('/api/funds', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    const fund = new Fund(req.body);
    await fund.save();
    res.json({ msg: 'Fund added' });
  } catch (err) {
    console.error('Add fund error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.put('/api/funds/:id', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    await Fund.findByIdAndUpdate(req.params.id, req.body);
    res.json({ msg: 'Fund updated' });
  } catch (err) {
    console.error('Update fund error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.delete('/api/funds/:id', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    await Fund.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Fund deleted' });
  } catch (err) {
    console.error('Delete fund error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.post('/api/funds/withdrawal', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    const withdrawal = new Withdrawal(req.body);
    await withdrawal.save();
    res.json({ msg: 'Withdrawal added' });
  } catch (err) {
    console.error('Add withdrawal error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.put('/api/funds/withdrawal/:id', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    await Withdrawal.findByIdAndUpdate(req.params.id, req.body);
    res.json({ msg: 'Withdrawal updated' });
  } catch (err) {
    console.error('Update withdrawal error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.delete('/api/funds/withdrawal/:id', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    await Withdrawal.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Withdrawal deleted' });
  } catch (err) {
    console.error('Delete withdrawal error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

app.post('/api/admin/create-admin', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Admin Invitation - Clap-IN Finance Tracker',
      text: `Set up your admin account: http://localhost:5000/reset-password/${token}\n\nIf you did not request this, please ignore this email.`
    };

    await transporter.sendMail(mailOptions);
    res.json({ msg: 'Invitation sent' });
  } catch (err) {
    console.error('Email error:', err);
    res.status(500).json({ msg: 'Failed to send invitation' });
  }
});

app.put('/api/treasurer', authMiddleware, async (req, res) => {
  if (!req.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  try {
    let treasurer = await Treasurer.findOne();
    if (!treasurer) treasurer = new Treasurer();
    treasurer.name = req.body.name;
    treasurer.email = req.body.email;
    treasurer.phone = req.body.phone;
    await treasurer.save();
    res.json({ message: 'Treasurer updated' });
  } catch (err) {
    console.error('Update treasurer error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

app.listen(process.env.PORT || 5000, () => console.log('Server running on port 5000'));