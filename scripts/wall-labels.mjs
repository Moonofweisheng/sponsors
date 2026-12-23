const segmenter = new Intl.Segmenter('zh',{granularity:'grapheme'})
const units = value => [...segmenter.segment(value)].map(x=>x.segment)
const width = text => units(text).reduce((sum,c)=>sum+(/^[\x00-\x7f]$/.test(c)?.58:1),0)

// Compact the source prefix, not the actual donor nickname. Full source display names
// remain in the SVG title and in the adjacent readable directory.
export function compactLabel(value) {
  return value.replace(/^来自微信扫码的/,'')
    .replace(/^来自支付宝扫码的/,'')
    .replace(/^爱发电用户[_-]?/,'AFD·')
}
export function labelLines(value,radius) {
  const name=compactLabel(value)
  const w=width(name)
  if(w<=7) return [{text:name,offset:.64,font:Math.min(radius*.38,radius*1.48/Math.max(w,1))}]
  const input=units(name)
  const lines=[]
  let line=''
  for(const glyph of input){
    if(line && width(line+glyph)>5.1){
      lines.push(line);line=''
      if(lines.length===2)break
    }
    line+=glyph
  }
  if(line && lines.length<2)lines.push(line)
  if(lines.join('')!==name) {
    while(width(lines[1]+'…')>5.1)lines[1]=units(lines[1]).slice(0,-1).join('')
    lines[1]+='…'
  }
  return lines.map((text,index)=>({text,offset:index===0?.39:.71,font:Math.min(radius*.29,radius*1.46/Math.max(width(text),1))}))
}
