const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const OtpModel = require('../models/OtpModel');
const sendEmailVerificationOTP = require('../helper/sendOtpVerify'); // helper to send OTP via email

// ================= Register =================
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Missing fields' });
    }

    // check duplicate email
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    // hash password
    const hash = await bcrypt.hash(password, 10);

    // create user with is_verify = false
    const user = await User.create({
      name,
      email,
      password_hash: hash,
     
    });

    // send OTP to email
    await sendEmailVerificationOTP(req, user);

    return res.status(201).json({
      status: true,
      message: 'User registered successfully. OTP sent to your email for verification.',
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
};

// ================= Verify Email =================
exports.verifyEmail = async (req, res) => {
  try {
    let { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    email = email.toLowerCase().trim();

    // Find user
    const user = await User.findOne({ email });
    console.log("Looking for:", email, "Found user:", user);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isVerify) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    // Check OTP
    const emailVerification = await OtpModel.findOne({ userId: user._id, otp });
    if (!emailVerification) {
      // resend OTP if invalid
      await sendEmailVerificationOTP(req, user);
      return res.status(400).json({
        message: 'Invalid OTP. A new OTP has been sent to your email.',
      });
    }

    // Check expiry (15 min)
    const expirationTime = new Date(emailVerification.createdAt.getTime() + 15 * 60 * 1000);
    if (new Date() > expirationTime) {
      await sendEmailVerificationOTP(req, user);
      return res.status(400).json({
        message: 'OTP expired. A new OTP has been sent to your email.',
      });
    }

    // OTP valid → mark verified
    user.isVerify = true;
    await user.save();

    // Remove used OTPs
    await OtpModel.deleteMany({ userId: user._id });

    return res.json({ status: true, message: 'Email verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to verify email. Try again later.' });
  }
};

// ================= Login =================
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // check required fields
    if (!email || !password ) {
      return res.status(400).json({ message: 'Email, password, and captcha are required' });
    }

    // verify captcha
   
    // find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // check email verification
    if (!user.isVerify) {
      return res.status(401).json({ message: 'Please verify your email before logging in' });
    }

    // compare password
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // generate JWT
    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'devsecret',
      { expiresIn: '7d' }
    );

    return res.json({
      status: true,
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Login error:', err);
    next(err);
  }
};
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.is_verify) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    await sendEmailVerificationOTP(req, user);

    return res.json({ status: true, message: 'New OTP sent to your email' });
  } catch (err) {
    res.status(500).json({ message: 'Unable to send OTP. Try again later.' });
  }
};