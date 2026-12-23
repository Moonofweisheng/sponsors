import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { SvgComposer, defaultConfig, generateBadge } from 'sponsorkit'
import sharp from 'sharp'
import { hierarchy, pack } from 'd3-hierarchy'
import { readSponsorData, groupDonorRecords, escapeXml as esc } from './sponsor-data.mjs'

const root = new URL('../',import.meta.url), out=new URL('sponsors/generated/',root)
await mkdir(out,{recursive:true})
const {groups,donors}=await readSponsorData(root)
const font="'Noto Sans CJK SC', system-ui, sans-serif"
const colours=[['#dce8ff','#2d61ba'],['#e1edfa','#355d8b'],['#dff2f1','#287b77'],['#e8e5fa','#62549b'],['#f1f1f4','#50596b'],['#e7eef8','#476493']]
function text(x,y,s,size=13,fill='#455268',weight=400,anchor='middle') {
 return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`
}
async function avatar(handle){
 if(!handle)return null
 try{return await sharp(await readFile(new URL('sponsors/assets/donor/'+handle+'.webp',root))).resize(96,96).png().toBuffer()}catch(e){if(e.code!=='ENOENT')throw e;return null}
}
function initial(s){
 const chars=[...s.replace(/^来自(?:微信|支付宝)扫码的/,'').replace(/^爱发电用户_?/,'').trim()]
 return chars.find(c=>/[\p{L}\p{N}]/u.test(c))||'✦'
}
function color(s){return colours[Array.from(s).reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,0)%colours.length]}
async function containedLogo(asset,w,h){
 return sharp(await readFile(new URL('sponsors/assets/sponsor/'+asset,root))).resize(w,h,{fit:'contain',background:'#ffffff'}).flatten({background:'#ffffff'}).png({compressionLevel:9}).toBuffer()
}
const config={...defaultConfig,width:960,imageFormat:'png',svgInlineCSS:`text {font-family:${font}}.sponsorkit-link{cursor:pointer}`}
// The packed layout is the same D3 pack + SponsorKit badge/composer mechanism as the built-in circles renderer.
// Tier controls commercial size; community size reflects record count, not inferred money or identity.
const entries=[]
for(const g of groups){
 for(const it of g.items){
  const meta=await sharp(await readFile(new URL('sponsors/assets/sponsor/'+it.asset,root))).metadata()
  const wide=meta.width/meta.height>1.4
  const logo=await containedLogo(it.asset,wide?208:170,wide?112:170)
  const square=await sharp({create:{width:260,height:260,channels:3,background:'#ffffff'}}).composite([{input:logo,gravity:'centre'}]).png().toBuffer()
  entries.push({id:'sponsor-'+entries.length,name:it.name,url:it.url,avatar:square,weight:g.tier.toLowerCase()==='platinum'?4:3,type:'Organization'})
 }
}
const donorGroups=groupDonorRecords(donors)
for(const d of donorGroups){
 entries.push({id:d.id,name:d.name,url:d.link,avatar:await avatar(d.handle),weight:d.count===1?1:Math.min(d.count*1.5,6),type:'User',records:d.records,count:d.count,sameDisplayName:d.sameDisplayName,names:d.names})
}
const b=new SvgComposer({...config,width:960})
b.addSpan(20).addRaw(text(480,39,'Wot UI',30,'#17243a',700)).addRaw(text(480,65,'POWERED BY OUR COMMUNITY',12,'#52739d',600))
const packed=pack().size([890,890]).padding(2.2)(hierarchy({children:entries}).sum(d=>d.weight||0).sort((a,b)=>b.value-a.value)).leaves()
for(const n of packed){
 const e=n.data, cx=n.x+35, cy=n.y+88
 let badge
 if(e.avatar){
  badge=await generateBadge(cx-n.r,cy-n.r,{login:e.id,avatarUrl:'',name:e.name,avatarBuffer:e.avatar,linkUrl:esc(e.url),type:e.type},{boxWidth:n.r*2,boxHeight:n.r*2,avatar:{size:n.r*2},name:false},.5,'png',b.getNextCropId())
 } else {
  // Fallback glyphs stay vector text so SVG generation does not depend on installed fonts.
  const [bg,fg]=color(e.name)
  const contents=`<circle cx="${cx}" cy="${cy}" r="${n.r}" fill="${bg}"/>`+text(cx,cy+n.r*.32,initial(e.name),n.r*.90,fg,600)
  badge=e.url?`<a id="${e.id}" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">${contents}</a>`:`<g id="${e.id}">${contents}</g>`
 }
 const label=e.count>1?`${e.names.join(' / ')} · ${e.count} 条${e.sameDisplayName?'同名公开':'公开'}捐赠记录${e.sameDisplayName?'（身份未核实）':''}`:e.name
 const recordIds=e.records?` data-record-ids="${e.records.map(r=>r.id).join(' ')}"`:''
 // Compact count badge makes repeated support visible without implying a donation amount.
 const countBadge=e.count>1?`<circle cx="${cx+n.r*.51}" cy="${cy-n.r*.51}" r="${n.r*.26}" fill="#426fae" stroke="#ffffff" stroke-width="1.3"/>`+text(cx+n.r*.51,cy-n.r*.51+n.r*.10,String(e.count),n.r*.28,'#ffffff',700):''
 b.addRaw(`<g${recordIds}><title>${esc(label)}</title>${badge}${countBadge}${e.type==='Organization'?`<circle cx="${cx}" cy="${cy}" r="${n.r-.8}" fill="none" stroke="#dce5ef" stroke-width="1.6" pointer-events="none"/>`:''}</g>`)

}
b.height=988;b.addRaw(text(480,1006,`${groups.reduce((sum,g)=>sum+g.items.length,0)} 家赞助伙伴 · ${donors.length} 条公开捐赠记录`,14,'#54647a')).addRaw(text(480,1030,'同名仅按展示名称聚合 · 感谢每一份支持',11,'#8a99a9')).addSpan(60)
b.body=`<rect width="960" height="${b.height}" rx="18" fill="#ffffff"/>`+b.body
const svgB=b.generateSvg().replace(/[ \t]+$/gm,'')
await writeFile(new URL('sponsors.svg',out),svgB)
await writeFile(new URL('sponsors.png',out),await sharp(Buffer.from(svgB),{density:110}).flatten({background:'#ffffff'}).png().toBuffer())
console.log(`Generated ${entries.length} circles for all ${donors.length} public donation records.`)
