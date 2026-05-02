const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/activityController');

// User-specific analytics (requires channel and user)
router.get('/summary',  ctrl.summary);
router.get('/by-day',   ctrl.byDay);
router.get('/by-hour',  ctrl.byHour);
router.get('/messages', ctrl.messages);

// Channel-wide analytics (requires only channel)
router.get('/channel/summary',     ctrl.channelSummary);
router.get('/channel/by-day',      ctrl.channelByDay);
router.get('/channel/by-hour',     ctrl.channelByHour);
router.get('/channel/top-users',   ctrl.channelTopUsers);

module.exports = router;
