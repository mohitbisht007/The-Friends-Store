const slugify = require('slugify');
const ApiError = require('./ApiError');

const toSlug = (text) => slugify(String(text || ''), { lower: true, strict: true, trim: true });

const notSelf = (excludeId) => (excludeId ? { _id: { $ne: excludeId } } : {});

// Auto-generates a unique slug from a name: "Birthday Hamper" -> "birthday-hamper", "birthday-hamper-2", ...
async function uniqueSlug(Model, text, excludeId) {
  const base = toSlug(text) || 'item';
  let slug = base;
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Model.exists({ slug, ...notSelf(excludeId) })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
}

// If the admin typed a slug, use it (or reject if taken). Otherwise generate one from the name.
async function resolveSlug(Model, { slug, name }, excludeId) {
  const wanted = toSlug(slug);
  if (wanted) {
    const taken = await Model.exists({ slug: wanted, ...notSelf(excludeId) });
    if (taken) throw new ApiError(409, `The slug "${wanted}" is already in use. Please choose another.`);
    return wanted;
  }
  return uniqueSlug(Model, name, excludeId);
}

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { toSlug, uniqueSlug, resolveSlug, escapeRegex };
