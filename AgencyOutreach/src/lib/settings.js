const SETTINGS_KEY = 'na_outreach_settings'

const DEFAULTS = {
  subject: 'Neural Ads × {{agency_name}} — Yahoo! DSP-Powered Media Buying',
  body: `Hi {{first_name}},

I hope this finds you well. I'm reaching out because Neural Ads is the preferred partner of Yahoo! DSP — and we think there's a real opportunity to work together.

We help independent agencies like {{agency_name}} unlock smarter media planning and buying through:

• Yahoo! DSP preferred partner access — premium inventory at competitive CPMs
• AI-driven audience targeting to maximize client ROAS
• Full-funnel campaign management from strategy through reporting
• Dedicated support so your team focuses on growth, not operations

Whether you're scaling existing client budgets or pitching new business, we can slot in as your media buying arm — no minimum spend required.

Would you have 20 minutes this week for a quick intro call?

Best,
{{sender_name}}`,
  optoutText: `You are receiving this email because we identified you as a potential partner for media services. To opt out of future emails, simply reply with "unsubscribe" and we will remove you immediately.\n\nNeural Ads, Inc.`,
  sendDelay: 5,
  searchTitle: 'CEO,Founder,Managing Director,Media Director,Head of Media,Programmatic Director',
  searchIndustry: 'Advertising & Marketing',
  searchSize: '51,200',
  searchLimit: 50,
  searchKeywords: '',
  searchCity: '',
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return { ...DEFAULTS }
    return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULTS }
  }
}

export function saveSettings(partial) {
  const next = { ...loadSettings(), ...partial }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  return next
}
