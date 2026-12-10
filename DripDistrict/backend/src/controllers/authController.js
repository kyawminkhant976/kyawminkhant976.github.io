const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { createToken, publicUser } = require('../utils/token');

async function register(req, res, next) {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) return res.status(400).json({ message: 'Please complete every required field.' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ firstName, lastName, email: normalizedEmail, passwordHash });
    return res.status(201).json({ message: 'Account created successfully.', token: createToken(user._id), user: publicUser(user) });
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    return res.json({ message: 'Welcome back.', token: createToken(user._id), user: publicUser(user) });
  } catch (error) { next(error); }
}

async function me(req, res) { res.json({ user: publicUser(req.user) }); }

async function updateMe(req, res, next) {
  try {
    const { firstName, lastName } = req.body;
    if (!firstName || !lastName) return res.status(400).json({ message: 'First and last name are required.' });
    req.user.firstName = firstName.trim();
    req.user.lastName = lastName.trim();
    await req.user.save();
    res.json({ message: 'Profile updated.', user: publicUser(req.user) });
  } catch (error) { next(error); }
}

module.exports = { register, login, me, updateMe };
