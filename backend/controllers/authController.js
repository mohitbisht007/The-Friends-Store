const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sendAuthCookie, clearAuthCookie, cookieOptions } = require('../utils/token');
const { saveImage, removeImage } = require('../utils/storage');

const clientUrl = () => (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');

// Only allow redirecting to a path on our own site (prevents open-redirect abuse).
const safeNext = (value) => (typeof value === 'string' && /^\/(?!\/)[^\s]*$/.test(value) ? value : '/account');

const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5bCwFMYQ5qK5v0uW3E0wQK1m1lEwq3S';

/* ───────────── Email + password ───────────── */

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new ApiError(409, 'An account with this email already exists. Try signing in instead.');

  // role is never taken from the request body – every sign-up is a normal customer.
  const user = await User.create({ name, email, password });
  sendAuthCookie(res, user);
  res.status(201).json({ user });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH); // keep timing similar whether or not the email exists
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.password) {
    throw new ApiError(400, 'This account was created with Google. Please use “Continue with Google”.');
  }
  if (!(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password.');

  sendAuthCookie(res, user);
  res.json({ user });
});

exports.logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Signed out' });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  if (typeof req.body.name === 'string' && req.body.name.trim()) user.name = req.body.name.trim();

  if (req.file) {
    const oldImage = user.profileImage;
    user.profileImage = await saveImage(req.file, 'avatars');
    if (oldImage) await removeImage(oldImage);
  } else if (req.body.removeAvatar === 'true') {
    await removeImage(user.profileImage);
    user.profileImage = '';
  }

  await user.save();
  res.json({ user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = req.user; // loaded with +password

  if (user.password) {
    if (!currentPassword || !(await user.comparePassword(currentPassword))) {
      throw new ApiError(400, 'Your current password is incorrect.');
    }
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated', user });
});

/* ───────────── Google OAuth ───────────── */

const googleConfigured = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CALLBACK_URL);

const googleClient = () =>
  new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_CALLBACK_URL);

const STATE_COOKIE = 'fs_oauth_state';

// Step 1: send the visitor to Google's consent screen.
exports.googleStart = (req, res) => {
  if (!googleConfigured()) return res.redirect(`${clientUrl()}/login?error=google_not_configured`);

  const state = crypto.randomBytes(24).toString('hex');
  const next = safeNext(req.query.next);
  res.cookie(STATE_COOKIE, JSON.stringify({ state, next }), {
    ...cookieOptions(),
    // The callback is a top-level GET navigation from Google, which "lax" cookies allow.
    sameSite: 'lax',
    maxAge: 10 * 60 * 1000,
  });

  const url = googleClient().generateAuthUrl({
    scope: ['openid', 'email', 'profile'],
    state,
    prompt: 'select_account',
  });
  return res.redirect(url);
};

// Step 2: Google sends the visitor back here with a one-time code.
exports.googleCallback = asyncHandler(async (req, res) => {
  const fail = (code) => res.redirect(`${clientUrl()}/login?error=${code}`);
  if (!googleConfigured()) return fail('google_not_configured');

  let saved;
  try {
    saved = JSON.parse(req.cookies[STATE_COOKIE] || '{}');
  } catch (_) {
    saved = {};
  }
  res.clearCookie(STATE_COOKIE, { path: '/' });

  const { code, state, error } = req.query;
  if (error) return fail('google_cancelled');
  if (!code || !state || !saved.state || state !== saved.state) return fail('google_state');

  try {
    const client = googleClient();
    const { tokens } = await client.getToken(String(code));
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: process.env.GOOGLE_CLIENT_ID });
    const profile = ticket.getPayload();

    if (!profile?.email || !profile.email_verified) return fail('google_unverified');
    const email = profile.email.toLowerCase();

    // One account per verified email: match by Google id first, then by email.
    let user = await User.findOne({ $or: [{ googleId: profile.sub }, { email }] }).select('+password');
    if (user) {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = profile.sub;
        dirty = true;
      }
      if (!user.profileImage && profile.picture) {
        user.profileImage = profile.picture;
        dirty = true;
      }
      if (dirty) await user.save();
    } else {
      user = await User.create({
        name: profile.name || email.split('@')[0],
        email,
        googleId: profile.sub,
        profileImage: profile.picture || '',
      });
    }

    sendAuthCookie(res, user);
    return res.redirect(`${clientUrl()}${safeNext(saved.next)}`);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Google sign-in failed:', err.message);
    return fail('google_failed');
  }
});
