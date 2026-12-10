
const SiteSettings = require('../models/SiteSettings');
const asyncHandler = require('../utils/asyncHandler');

const DEFAULT_SETTINGS = {
  key: 'homepage',
};

exports.getHomepageSettings = asyncHandler(async (_req, res) => {
  let settings = await SiteSettings.findOne({ key: 'homepage' });

  if (!settings) {
    settings = await SiteSettings.create(DEFAULT_SETTINGS);
  }

  res.json({ settings });
});

exports.updateHomepageSettings = asyncHandler(async (req, res) => {
  const { hero, seo } = req.body;

  const settings = await SiteSettings.findOneAndUpdate(
    { key: 'homepage' },
    {
      $set: {
        ...(hero && { hero }),
        ...(seo && { seo }),
      },
      $setOnInsert: { key: 'homepage' },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  res.json({
    message: 'Homepage settings updated successfully',
    settings,
  });
});
