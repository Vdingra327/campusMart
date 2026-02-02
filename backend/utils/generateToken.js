const jwt = require('jsonwebtoken');

/**
 * Generate JWT Token
 * @param {String} userId - User ID from MongoDB
 * @returns {String} - JWT Token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = generateToken;