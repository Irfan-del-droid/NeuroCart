const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { tenantIsolation } = require('../middleware/tenantIsolation');
const Notification = require('../models/Notification');

router.use(protect, tenantIsolation);

// @route   GET /api/notifications
router.get('/', async (req, res, next) => {
  try {
    const { limit = 20, unreadOnly } = req.query;
    const query = { userId: req.user._id, workspaceId: req.workspaceId };
    if (unreadOnly === 'true') query.read = false;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .lean();

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id, workspaceId: req.workspaceId, read: false,
    });

    res.json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/notifications/:id/read
router.patch('/:id/read', async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { read: true, readAt: new Date() }
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/notifications/read-all
router.post('/read-all', async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, workspaceId: req.workspaceId, read: false },
      { read: true, readAt: new Date() }
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
