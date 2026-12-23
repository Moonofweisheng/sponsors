import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readSponsorData, groupDonorRecords, escapeXml, safeLink, githubHandle, sponsorAsset } from './sponsor-data.mjs'
import { labelLines } from './wall-labels.mjs'
import { miniAvatar } from './identicon.mjs'
import { access, readFile } from 'node:fs/promises'
const root=new URL('../',import.meta.url)
test('no inferred donor attributes, only explicit valid profile URLs',async()=>{
  const {groups,donors}=await readSponsorData(root)
  const records=JSON.parse(await readFile(new URL('sponsors/wot-design-uni.json',root),'utf8')).donor
  assert.equal(donors.length,records.length)
  assert.deepEqual(donors.map(d=>d.name),records.map(d=>d.name))
  assert.equal(new Set(donors.map(d=>d.id)).size,donors.length)
  for(const tier of groups) for(const item of tier.items) await access(new URL('sponsors/assets/sponsor/'+item.asset,root))
})
test('only explicitly supplied GitHub profiles get an avatar',()=>{
  assert.equal(githubHandle('https://github.com/Proper-Name'),'proper-name')
  assert.equal(githubHandle('https://github.com/owner/repo'),'')
  assert.equal(githubHandle('https://github.com.evil.test/foo'),'')
  assert.equal(githubHandle('http://github.com/foo'),'')
})
test('external links and paths are validated, text is escaped',()=>{
  assert.equal(safeLink('javascript:alert(1)'),'')
  assert.equal(safeLink('https://user:pass@x.test'),'')
  assert.equal(escapeXml('<a href="x">&</a>'),'&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;')
  assert.throws(()=>sponsorAsset('https://other.test/assets/sponsor/a.png'))
  assert.throws(()=>sponsorAsset('https://sponsor.wot-ui.cn/assets/sponsor/../../x.png'))
  assert.equal(sponsorAsset('https://sponsor.wot-ui.cn/assets/sponsor/T-API.png'),'T-API.png')
})

test('group by linked accounts or exact unlinked display labels, not by assumed identity',()=>{
  const rows=[
    {id:'d1',name:'同名',link:'https://github.com/a',handle:'a'},
    {id:'d2',name:'同名',link:'https://github.com/b',handle:'b'},
    {id:'d3',name:'别名',link:'https://github.com/a',handle:'a'},
    {id:'d4',name:'同名',link:'',handle:''},
    {id:'d5',name:'同名',link:'',handle:''},
    {id:'d6',name:'陌生人',link:'',handle:''},
  ]
  const grouped=groupDonorRecords(rows)
  assert.deepEqual(grouped.map(g=>g.records.map(r=>r.id)),[['d1','d3'],['d2'],['d4','d5'],['d6']])
  assert.equal(grouped[2].sameDisplayName,true)
  assert.equal(grouped[0].sameDisplayName,false)
})

test('combined wall accounts for every original donation record exactly once',async()=>{
  const {groups,donors}=await readSponsorData(root)
  const svg=await readFile(new URL('sponsors/generated/sponsors.svg',root),'utf8')
  const grouped=groupDonorRecords(donors)
  const ids=Array.from(svg.matchAll(/data-record-ids="([^"]+)"/g),m=>m[1].split(' ')).flat()
  assert.deepEqual(ids.sort(),donors.map(d=>d.id).sort())
  const titles=Array.from(svg.matchAll(/<title>(.*?)<\/title>/gs),m=>m[1])
  assert.equal(titles.length,groups.flatMap(g=>g.items).length+grouped.length)
  for(const g of groups) for(const i of g.items) assert.ok(titles.includes(escapeXml(i.name)))
  for(const d of grouped) {
    const expected=d.count>1?`${d.names.join(' / ')} · ${d.count} 条${d.sameDisplayName?'同名公开':'公开'}捐赠记录${d.sameDisplayName?'（身份未核实）':''}`:d.name
    assert.ok(titles.includes(escapeXml(expected)))
  }
})

test('fallback mini-mascots are deterministic, distinct and self-contained',()=>{
  const sample=miniAvatar('示例昵称',50,50,20)
  assert.equal(sample,miniAvatar('示例昵称',50,50,20))
  assert.notEqual(sample,miniAvatar('another profile',50,50,20))
  assert.match(sample,/data-fallback-avatar="mini-mascot"/)
  assert.doesNotMatch(sample,/<text|href=|https?:|<script/)
})

test('each community circle has a visible name and long names stay readable in the directory',async()=>{
  const {donors}=await readSponsorData(root)
  const grouped=groupDonorRecords(donors)
  const svg=await readFile(new URL('sponsors/generated/sponsors.svg',root),'utf8')
  const directory=await readFile(new URL('sponsors/generated/donors.md',root),'utf8')
  assert.equal((svg.match(/data-visible-name="true"/g)||[]).length,grouped.length)
  assert.equal(directory.split('\n').filter(line=>line.startsWith('| ')).length,grouped.length+2)
  assert.ok(labelLines('非常非常非常长的昵称要保持两行',24).length<=2)
  assert.ok(labelLines('来自微信扫码的*人',24).map(l=>l.text).join('').includes('*人'))
})

test('wall is a square standalone visual without redundant headings or footer statistics',async()=>{
  const svg=await readFile(new URL('sponsors/generated/sponsors.svg',root),'utf8')
  assert.match(svg,/<svg[^>]*width="960"[^>]*height="960"/)
  assert.doesNotMatch(svg,/POWERED BY OUR COMMUNITY|>Wot UI<|家赞助伙伴|头像下为昵称/)
})
