const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/activityController');

router.get('/search', ctrl.searchUsers);

module.exports = router;
