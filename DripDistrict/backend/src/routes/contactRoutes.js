const router = require('express').Router();
const { createMessage } = require('../controllers/contactController');
const rateLimit = require('express-rate-limit');
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many messages. Please try again later.' } });
router.post('/', contactLimiter, createMessage);
module.exports = router;
