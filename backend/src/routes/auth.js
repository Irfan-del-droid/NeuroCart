const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Workspace = require('../models/Workspace');
const TeamMember = require('../models/TeamMember');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const generateRefreshToken = (id) =>
  jwt.sign({ id, type: 'refresh' }, process.env.JWT_SECRET, { expiresIn: '30d' });

const sendToken = (user, statusCode, res) => {
  const token = generateToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  // Save refresh token
  User.findByIdAndUpdate(user._id, { refreshToken }).catch(() => {});

  res.status(statusCode).json({
    success: true,
    token,
    refreshToken,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      plan: user.plan,
      apiKey: user.apiKey,
      tenantId: user.tenantId,
      workspaceId: user.workspaceId,
      usage: user.usage,
    },
  });
};

// @route   POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be 6+ characters'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { name, email, password, company } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({ success: false, message: 'Email already registered' });
      }

      // Create user
      const user = await User.create({ name, email, password, company });

      // Auto-create workspace
      const workspace = await Workspace.create({
        name: company || `${name}'s Workspace`,
        ownerId: user._id,
        plan: 'free',
      });

      // Link workspace to user
      user.workspaceId = workspace._id;
      await user.save({ validateBeforeSave: false });

      // Create owner team member record
      await TeamMember.create({
        workspaceId: workspace._id,
        userId: user._id,
        role: 'owner',
        inviteStatus: 'accepted',
        acceptedAt: new Date(),
      });

      sendToken(user, 201, res);
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');

      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      }

      if (!user.isActive) {
        return res.status(403).json({ success: false, message: 'Account is deactivated' });
      }

      user.lastLogin = new Date();
      await user.save({ validateBeforeSave: false });

      sendToken(user, 200, res);
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    if (decoded.type !== 'refresh') {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ success: false, message: 'Token revoked or invalid' });
    }

    sendToken(user, 200, res);
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }
    next(error);
  }
});

// @route   POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      // Don't reveal if user exists
      return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save({ validateBeforeSave: false });

    // MVP: Log to console instead of sending email
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth?mode=reset&token=${resetToken}`;
    console.log(`\n[Password Reset] Token for ${email}: ${resetToken}`);
    console.log(`[Password Reset] URL: ${resetUrl}\n`);

    res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/reset-password
router.post(
  '/reset-password',
  [body('password').isLength({ min: 6 }).withMessage('Password must be 6+ characters')],
  async (req, res, next) => {
    try {
      const { token, password } = req.body;
      const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

      const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() },
      });

      if (!user) {
        return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
      }

      user.password = password;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      sendToken(user, 200, res);
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const workspace = await Workspace.findById(req.user.workspaceId).select('name plan limits usage').lean();
  res.json({
    success: true,
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      plan: req.user.plan,
      apiKey: req.user.apiKey,
      tenantId: req.user.tenantId,
      workspaceId: req.user.workspaceId,
      usage: req.user.usage,
      company: req.user.company,
      createdAt: req.user.createdAt,
    },
    workspace,
  });
});

// @route   PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, email, company, phone } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (company) updates.company = company;
    if (phone) updates.phone = phone;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true, runValidators: true,
    });

    res.json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/refresh-api-key
router.post('/refresh-api-key', protect, async (req, res, next) => {
  try {
    const { v4: uuidv4 } = require('uuid');
    const newApiKey = `nc_${uuidv4().replace(/-/g, '')}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { apiKey: newApiKey },
      { new: true }
    );
    res.json({ success: true, apiKey: user.apiKey });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
