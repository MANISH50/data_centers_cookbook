// One place for site-wide settings. Ads, sponsors and the newsletter are added
// here in the next step; empty values mean nothing extra is loaded.
export const SITE = {
  name: 'The Cloud Cookbook',
  tagline: 'How the cloud, AI and the internet really work',
  description: 'A free library of interactive photo walkthroughs and magazines that explain how data centers, AI, chips, data platforms and the internet really work, in plain language with real photos and things to try.',
  // Ads stay off until a publisher ID is set here AND the consent banner from
  // redesign step 2 is in place. ADS_PREVIEW=1 at build time shows the empty,
  // labelled slots so the layout can be checked.
  ads: {
    adsenseClient: '',
    slots: { leaderboard: '', rect: '' },
    preview: process.env.ADS_PREVIEW === '1'
  },
  // The folders of the existing issues, copied into the built site unchanged.
  legacy: ['data-centers', 'azure-databricks', 'ai-model', 'netflix-streaming', 'sand-to-signal', 'internet', 'llm', 'shared', 'vendor', 'images']
};
