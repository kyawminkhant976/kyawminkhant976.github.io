const jwt = require('jsonwebtoken');

function createToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function publicUser(user) {
  return { id: user._id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role };
}

module.exports = { createToken, publicUser };
