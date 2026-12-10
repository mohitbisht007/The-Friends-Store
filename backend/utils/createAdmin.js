/**
 * Creates the first admin account – or promotes an existing account to admin.
 *
 *   npm run create-admin
 *
 * The script runs on YOUR machine with direct database access, so there is no public "become admin" endpoint
 * that anybody could abuse. The password is typed hidden and is never stored anywhere except as a bcrypt hash.
 *
 * Non-interactive (e.g. CI / hosting shell):
 *   ADMIN_NAME="Owner" ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='Str0ng-Pass' npm run create-admin
 */
require('dotenv').config();

const readline = require('readline');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

function createPrompter() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  let muted = false;
  const write = rl._writeToOutput;
  // eslint-disable-next-line no-underscore-dangle
  rl._writeToOutput = function mutedWrite(text) {
    if (muted) {
      if (text.includes('\n') || text.includes('\r')) process.stdout.write('\n');
      return;
    }
    write.call(rl, text);
  };
  const ask = (question, { hidden = false } = {}) =>
    new Promise((resolve) => {
      rl.question(question, (answer) => {
        muted = false;
        resolve(answer.trim());
      });
      muted = hidden;
    });
  return { ask, close: () => rl.close() };
}

const validPassword = (p) => typeof p === 'string' && p.length >= 8 && p.length <= 72 && /[A-Za-z]/.test(p) && /\d/.test(p);

async function run() {
  await connectDB();

  const envEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const interactive = !envEmail;
  const prompt = createPrompter(); // used for any value not supplied through environment variables

  try {
    const email = envEmail || (await prompt.ask('Admin email: ')).toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('That does not look like a valid email address.');

    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role === 'admin') {
        console.log(`\n${email} is already an admin. Nothing to do.\n`);
        return;
      }
      const yes = interactive
        ? (await prompt.ask(`An account for ${email} already exists (${existing.name}). Make it an admin? (y/N): `)).toLowerCase() === 'y'
        : true;
      if (!yes) {
        console.log('Cancelled.');
        return;
      }
      existing.role = 'admin';
      await existing.save();
      console.log(`\n${email} is now an admin. Sign in and open /admin.\n`);
      return;
    }

    const name = process.env.ADMIN_NAME || (interactive ? await prompt.ask('Full name: ') : 'Store Admin');
    const password = process.env.ADMIN_PASSWORD || (await prompt.ask('Password (min 8 chars, letters + numbers): ', { hidden: true }));
    if (!validPassword(password)) throw new Error('Password must be 8–72 characters and contain at least one letter and one number.');
    if (interactive) {
      const again = await prompt.ask('Repeat password: ', { hidden: true });
      if (again !== password) throw new Error('Passwords did not match.');
    }

    await User.create({ name, email, password, role: 'admin' });
    console.log(`\nAdmin account created for ${email}. Sign in and open /admin.\n`);
  } finally {
    prompt.close();
  }
}

run()
  .catch((err) => {
    console.error(`\nCould not create admin: ${err.message}\n`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
