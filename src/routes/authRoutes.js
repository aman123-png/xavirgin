const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');

// POST /api/auth/init-session: ക്ലയിന്റ് ID ഇല്ലാത്തപ്പോൾ പുതിയ സെഷൻ ആരംഭിക്കാൻ
router.post('/init-session', authController.initClientSession);

module.exports = router;