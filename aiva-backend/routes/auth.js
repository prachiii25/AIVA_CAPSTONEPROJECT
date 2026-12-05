const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const verifyToken = require('../middleware/auth');

const router = express.Router();

// Helper to create a JWT and set it as an HTTP-only cookie
function sendAuthCookie(res, user, rememberMe = false) {
  const token = jwt.sign(
    { userId: user._id, accountType: user.accountType },
    process.env.JWT_SECRET,
    { expiresIn: rememberMe ? '30d' : '7d' }
  );

  res.cookie('aiva_token', token, {
    httpOnly: true, // Prevents JavaScript from reading the cookie
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000,
  });
}

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { fullName, email, phone, password, language, accountType } = req.body;

    // 1. Validate required fields
    if (!fullName || !email || !phone || !password || !accountType) {
      return res.status(400).json({ message: 'Please fill in all required fields.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    if (accountType !== 'seller') {
      return res.status(400).json({ message: 'Account type must be seller.' });
    }

    // 2. Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // 3. Hash password with bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Save user to MongoDB
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password: hashedPassword,
      language: language || 'en',
      accountType,
    });

    // 5. Set HTTP-only cookie and return user info (without password)
    sendAuthCookie(res, user);

    res.status(201).json({
      message: 'Account created successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        language: user.language,
        isVerified: Boolean(user.isVerified),
        accountType: user.accountType,
      },
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// POST /api/auth/signin
router.post('/signin', async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    // 1. Validate required fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // 2. Find user by email
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // 3. Guard Google-only accounts that have no password set
    if (!user.password) {
      return res.status(401).json({
        message: 'This account uses Google Sign-In. Please click "Continue with Google".',
      });
    }

    // 4. Compare password with hashed password in MongoDB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // 4. Set HTTP-only cookie and return user info
    sendAuthCookie(res, user, rememberMe);

    res.json({
      message: 'Signed in successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        language: user.language,
        isVerified: Boolean(user.isVerified),
        accountType: user.accountType,
      },
    });
  } catch (err) {
    console.error('Signin error:', err);
    res.status(500).json({ message: 'Server error during sign in.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie('aiva_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ message: 'Logged out successfully.' });
});

// GET /api/auth/me — Verify active session cookie & return current seller
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found.' });
    }
    res.json({
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        language: user.language,
        studioName: user.studioName,
        craftSpecialty: user.craftSpecialty,
        profilePhoto: user.profilePhoto,
        isVerified: Boolean(user.isVerified),
        accountType: user.accountType,
      },
    });
  } catch (err) {
    console.error('Auth /me error:', err);
    res.status(500).json({ message: 'Server error verifying session.' });
  }
});

// GET /api/auth/google — Start Google OAuth login
router.get('/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackUrl = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5001/api/auth/google/callback';
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  if (!clientId || !clientSecret) {
    return res.redirect(`${clientUrl}/sign-in?error=google_not_configured`);
  }

  // Pass accountType (seller) through OAuth state
  const accountType = 'seller';

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    state: accountType,
    prompt: 'select_account',
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// GET /api/auth/google/callback — Handle Google OAuth response
router.get('/google/callback', async (req, res) => {
  const { code, state } = req.query;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const callbackUrl = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5001/api/auth/google/callback';

  if (!code) {
    return res.redirect(`${clientUrl}/sign-in?error=google_auth_failed`);
  }

  try {
    // 1. Exchange authorization code for access token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      console.error('Google token error:', tokenData);
      return res.redirect(`${clientUrl}/sign-in?error=google_auth_failed`);
    }

    // 2. Get user profile from Google
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json();

    if (!profile.email) {
      return res.redirect(`${clientUrl}/sign-in?error=google_auth_failed`);
    }

    // 3. Find existing user or create a new one in MongoDB
    let user = await User.findOne({
      $or: [{ googleId: profile.id }, { email: profile.email.toLowerCase() }],
    });

    if (!user) {
      user = await User.create({
        fullName: profile.name || profile.email.split('@')[0],
        email: profile.email.toLowerCase(),
        googleId: profile.id,
        accountType: 'seller',
      });
    } else if (!user.googleId) {
      user.googleId = profile.id;
      await user.save();
    }

    // 4. Set HTTP-only cookie and redirect to seller dashboard
    sendAuthCookie(res, user);
    const target = '/seller/dashboard';
    res.redirect(`${clientUrl}${target}`);
  } catch (err) {
    console.error('Google OAuth error:', err);
    res.redirect(`${clientUrl}/sign-in?error=google_auth_failed`);
  }
});

module.exports = router;
