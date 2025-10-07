const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { checkAuth } = require('../middleware/auth');
const nodemailer = require('nodemailer');

// @route   POST /api/admin/create-admin
// @desc    Add a new admin (send invitation email for password setup)
// @access  Admin-only
router.post('/create-admin', checkAuth, async (req, res) => {
  if (!res.locals.isAdmin) return res.status(403).json({ msg: 'Admin access required' });
  const { email } = req.body; // Only need email; password set by new admin
  try {
    let user = await Admin.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'User with that email already exists' });
    }
    // Create user without password
    user = new Admin({ email });
    // Generate reset token for invitation
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // Send email with token link
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail email
        pass: process.env.EMAIL_PASS, // App Password
      },
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Invitation to Become Admin for Clap-IN Finance Tracker',
      text: `You have been invited to become an admin. Click this link to set your password: http://localhost:5000/reset-password/${token}`,
    };
    await transporter.sendMail(mailOptions);

    res.status(201).json({ msg: 'Invitation sent to new admin' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;