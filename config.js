// ============================================================================
// Pocket Arcade — Brand, SEO & Monetization Config
// Edit this ONE file with your real details to brand the whole site!
// Also update the matching <title>, <meta>, and JSON-LD lines in index.html
// and your domain URL in sitemap.xml + robots.txt for Google Search.
// ============================================================================

export const SITE_CONFIG = {
  // Your personal brand / name (exact spelling people will search on Google)
  ownerName: 'محمد عبدالله',
  ownerNameEn: 'Mohamed Abdallah',
  brandName: 'Mini Games',
  tagline: 'ألعاب متصفح مجانية وسريعة من تصميم Mohamed Abdallah',
  bio: 'مرحباً بك في Mini Games من تطوير محمد عبدالله (Mohamed Abdallah)! العب 6 ألعاب كلاسيكية خفيفة وسريعة على الموبايل والكمبيوتر بدون تحميل.',
  siteUrl: 'https://mohamedabdallah43388-rgb.github.io/Mini-Games',
  contactEmail: 'mohamedabdallah43388@gmail.com',

  // Social links (leave empty string "" to hide a button)
  socials: {
    youtube: '',
    tiktok: '',
    instagram: '',
    github: 'https://github.com/mohamedabdallah43388-rgb',
    linkedin: '',
    website: '',
  },

  // Monetization — Support / Tips
  support: {
    enabled: true,
    buyMeACoffee: '',
    paypal: '',
    instapayOrWallet: 'mohamedabdallah43388@instapay',
    instapayLink: '',             // Paste your real share link from InstaPay app (e.g. 'https://ipn.eg/S/username/instapay/XXXXXX')
  },

  // Google AdSense (set enabled: true ONLY after Google approves your site!)
  ads: {
    enabled: false,
    showPlaceholders: false,      // Set true temporarily to preview ad placement areas
    publisherId: 'ca-pub-XXXXXXXXXXXXXXXX',
    slots: {
      lobbyBanner: '0000000000',
      stageBanner: '0000000001',
    },
  },
};
