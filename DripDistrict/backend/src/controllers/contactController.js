const ContactMessage = require('../models/ContactMessage');

async function createMessage(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;
    if (![name, email, subject, message].every(value => String(value || '').trim())) return res.status(400).json({ message: 'Please complete all contact fields.' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ message: 'Thanks! Your message has been received.' });
  } catch (error) { next(error); }
}

module.exports = { createMessage };
