
const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            default: 'homepage',
            unique: true,
            required: true,
        },
        hero: {
            slides: {
                type: [
                    {
                        eyebrow: { type: String, default: '' },
                        title: { type: String, default: '' },
                        highlight: { type: String, default: '' },
                        description: { type: String, default: '' },

                        desktopImage: { type: String, default: '' },
                        mobileImage: { type: String, default: '' },

                        primaryButtonText: { type: String, default: 'Shop Now' },
                        primaryButtonLink: { type: String, default: '/shop' },

                        secondaryButtonText: { type: String, default: '' },
                        secondaryButtonLink: { type: String, default: '' },

                        active: { type: Boolean, default: true },
                        order: { type: Number, default: 0 },
                    },
                ],
                default: [],
            },

            autoplay: { type: Boolean, default: true },
            interval: { type: Number, default: 5000 },
        },
        seo: {
            title: {
                type: String,
                default: 'The Friends Store – Premium Gifting & Customised Hampers',
            },
            description: {
                type: String,
                default: 'Discover premium gifting and customised hampers for every occasion.',
            },
            ogImage: { type: String, default: '' },
        },
    },
    { timestamps: true }
);

siteSettingsSchema.set('toJSON', {
    transform: (_doc, ret) => {
        delete ret.__v;
        return ret;
    },
});

module.exports =
    mongoose.models.SiteSettings ||
    mongoose.model('SiteSettings', siteSettingsSchema);
