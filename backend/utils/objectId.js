// Strict 24-hex check. (mongoose.isValidObjectId also accepts ANY 12-character string, which would
// misread short slugs like "gifts-for-me" as ids.)
module.exports = (value) => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);
