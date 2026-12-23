// Optional: cache public profile avatars for explicitly linked GitHub accounts.
// The normal renderer is offline and falls back to name initials.
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { readSponsorData } from './sponsor-data.mjs'

const root=new URL('../',import.meta.url)
const directory=new URL('sponsors/assets/donor/',root)
await mkdir(directory,{recursive:true})
const {donors}=await readSponsorData(root)
const handles=[...new Set(donors.map(d=>d.handle).filter(Boolean))].sort()
async function getAvatar(handle) {
  const first=await fetch(`https://github.com/${handle}.png?size=96`,{redirect:'manual',signal:AbortSignal.timeout(15000)})
  let response=first
  if (first.status>=300 && first.status<400) {
    const target=new URL(first.headers.get('location'))
    if (target.protocol!=='https:' || target.hostname!=='avatars.githubusercontent.com' || target.username || target.password) throw new Error('unexpected avatar redirect')
    response=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(15000)})
  }
  if (!response.ok) throw new Error('HTTP '+response.status)
  if (!response.headers.get('content-type')?.startsWith('image/')) throw new Error('not an image')
  const buffer=Buffer.from(await response.arrayBuffer())
  if (buffer.length>2_000_000) throw new Error('avatar too large')
  return sharp(buffer,{limitInputPixels:4_000_000}).resize(80,80,{fit:'cover'}).webp({quality:78}).toBuffer()
}
for (const handle of handles) {
  try {
    const bytes=await getAvatar(handle)
    await writeFile(new URL(handle+'.webp',directory),bytes)
    console.log('Cached',handle)
  } catch (error) {
    // A deleted, unavailable or renamed profile does not prevent the sponsor wall from building.
    console.warn('Avatar unavailable (using initials or existing cache):',handle,error.message)
  }
}
