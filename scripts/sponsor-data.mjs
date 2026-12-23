// Only published records are inputs. No inferred amount, subscription status, or identity.
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'

export const escapeXml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

export function safeLink(value) {
  try {
    const url = new URL(value)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return ''
    return url.href
  } catch {
    return ''
  }
}

export function githubHandle(link) {
  try {
    const url = new URL(link)
    if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.username || url.password) return ''
    const match = url.pathname.match(/^\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/?$/)
    return match ? match[1].toLowerCase() : ''
  } catch {
    return ''
  }
}

export function sponsorAsset(img) {
  const url = new URL(img)
  if (url.protocol !== 'https:' || url.hostname !== 'sponsor.wot-ui.cn' || url.username || url.password || !/^\/assets\/sponsor\/[A-Za-z0-9_.-]+\.(?:png|jpe?g|webp)$/i.test(url.pathname)) {
    throw new Error('Sponsor image must reference an existing local sponsor asset')
  }
  return basename(url.pathname)
}

export async function readSponsorData(root) {
  const [commercial, donations] = await Promise.all([
    readFile(new URL('sponsors/sponsor.json', root), 'utf8').then(JSON.parse),
    readFile(new URL('sponsors/wot-design-uni.json', root), 'utf8').then(JSON.parse)
  ])
  if (!Array.isArray(commercial.data) || !Array.isArray(donations.donor)) throw new Error('Invalid sponsor data schema')
  const groups = commercial.data.map((tier) => {
    if (typeof tier.tier !== 'string' || !Array.isArray(tier.items)) throw new Error('Invalid sponsor tier')
    return {
      tier: tier.tier,
      items: tier.items.map(item => {
        if (typeof item.name !== 'string' || !item.name.trim()) throw new Error('Invalid sponsor name')
        return { name: item.name, url: safeLink(item.url), asset: sponsorAsset(item.img) }
      })
    }
  })
  const donors = donations.donor.map((item, index) => {
    if (typeof item.name !== 'string' || !item.name.trim()) throw new Error('Invalid donor name at index ' + index)
    const link = safeLink(item.link)
    return { id: 'donor-' + (index + 1), name: item.name, link, handle: githubHandle(link) }
  })
  return { groups, donors }
}

// Group repeated public account links; for records without links, group exact display names
// for the visualization only. A same-name bucket is not evidence of a shared identity.
export function groupDonorRecords(donors) {
  const buckets = new Map()
  for (const record of donors) {
    const key = record.handle ? 'github:' + record.handle
      : record.link ? 'link:' + record.link : 'display:' + record.name
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(record)
  }
  return [...buckets.values()].map(records => ({
    ...records[0],
    records,
    count: records.length,
    names: [...new Set(records.map(record => record.name))],
    sameDisplayName: !records[0].link && records.length > 1,
  }))
}
