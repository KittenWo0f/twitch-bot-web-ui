const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/activityController');

router.get('/summary',  ctrl.summary);
router.get('/by-day',   ctrl.byDay);
router.get('/by-hour',  ctrl.byHour);
router.get('/messages', ctrl.messages);

module.exports = router;
