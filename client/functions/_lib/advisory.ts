// Travel advisory for a destination country, from the U.S. State Department.
// Domestic (US) trips report "no advisories". International trips try the State Dept RSS feed
// and fall back to a link if it can't be reached.

const LINK = 'https://travel.state.gov/en/international-travel/travel-advisories.html'
const SOURCE = 'U.S. State Department'

export interface Advisory {
  level: number | null // 1..4, or null when unknown
  title: string
  source: string
  link: string
  none: boolean // true = explicitly no advisory (domestic / Level 1)
}

export async function getAdvisory(country: string): Promise<Advisory> {
  const iso = country.trim().toUpperCase()
  if (!iso || iso === 'US') {
    return { level: 1, title: 'No current advisories — domestic U.S. travel', source: SOURCE, link: LINK, none: true }
  }

  let name = iso
  try {
    name = new Intl.DisplayNames(['en'], { type: 'region' }).of(iso) ?? iso
  } catch {
    /* keep iso */
  }

  try {
    const res = await fetch('https://travel.state.gov/_res/rss/TAsTWs.xml', {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; Milepost/1.0)' },
    })
    if (res.ok) {
      const xml = await res.text()
      for (const chunk of xml.split('<item>')) {
        const title = /<title>(.*?)<\/title>/s.exec(chunk)?.[1]?.trim() ?? ''
        if (title && title.toLowerCase().includes(name.toLowerCase())) {
          const lvl = /Level\s*([1-4])/i.exec(title)?.[1]
          const summary = title.replace(/^.*?-\s*/, '').trim() || title
          return { level: lvl ? Number(lvl) : null, title: summary, source: SOURCE, link: LINK, none: false }
        }
      }
    }
  } catch {
    /* fall through to link */
  }

  return { level: null, title: `View the current advisory for ${name}`, source: SOURCE, link: LINK, none: false }
}
