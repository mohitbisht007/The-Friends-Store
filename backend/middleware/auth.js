const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { COOKIE_NAME } = require('../utils/token');

function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.slice(7);
  return null;
}

async function loadUser(token) {
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  // +password only so the safe `hasPassword` flag can be computed; the hash is stripped in toJSON.
  return User.findById(payload.id).select('+password');
}

/** Requires a valid session. Sets req.user. */
const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, 'Please sign in to continue.');
  let user;
  try {
    user = await loadUser(token);
  } catch (_) {
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }
  if (!user) throw new ApiError(401, 'Account not found. Please sign in again.');
  req.user = user;
  next();
});

/** Sets req.user when a valid session exists, but never blocks the request. */
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = await loadUser(token);
    } catch (_) {
      /* treat as signed out */
    }
  }
  next();
});

/** Role-based access. Use after `protect`: authorize('admin') */
const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(new ApiError(401, 'Please sign in to continue.'));
    if (!roles.includes(req.user.role)) return next(new ApiError(403, 'You do not have permission to do that.'));
    return next();
  };

module.exports = { protect, optionalAuth, authorize };
