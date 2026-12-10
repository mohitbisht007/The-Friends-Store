const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'fs_token';

const days = () => Number(process.env.JWT_EXPIRES_DAYS) || 7;

const isSecureCookie = () =>
  process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : process.env.NODE_ENV === 'production';

const cookieOptions = () => ({
  httpOnly: true,
  secure: isSecureCookie(),
  sameSite: process.env.COOKIE_SAMESITE || 'lax',
  maxAge: days() * 24 * 60 * 60 * 1000,
  path: '/',
});

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: `${days()}d` });

function sendAuthCookie(res, user) {
  res.cookie(COOKIE_NAME, signToken(user._id.toString()), cookieOptions());
}

function clearAuthCookie(res) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
}

module.exports = { COOKIE_NAME, signToken, sendAuthCookie, clearAuthCookie, cookieOptions };
