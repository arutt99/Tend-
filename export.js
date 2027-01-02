// Turns the journal into a Word document on this device. Nothing is uploaded.
// Each section is a list of [style, text] paragraphs, so the contents stay separate from the file format.
function checkinLines(k){
 const d=data.days[k]||{},bits=[]
 if(d.drink!=null)bits.push(d.drink?'I drank':'No alcohol')
 if(d.passed)bits.push(amount(d.passed,'urge')+' passed')
 if(d.tags?.length)bits.push(d.tags.map(i=>feelings[i]).join(', '))
 for(const x of data.steady?.[k]||[])bits.push('Anxiety '+x.before+' → '+x.after)
 return bits.length?[['Details',bits.join(' · ')]]:[]
}
function exportDay(k,checkins){
 const d=data.days[k]||{},out=checkins?checkinLines(k):[]
 const add=(title,question,words)=>{
  if(!words?.trim())return
  if(title)out.push(['Heading3',title])
  if(question)out.push(['Question',question])
  out.push(['Normal',words.trim()])
 }
 const answers=type=>{
  let title=titles[type]
  questions[type].forEach((q,i)=>{if(d[type]?.[i]?.trim()){add(title,q,d[type][i]);title=''}})
 }
 answers('morning')
 for(const x of d.thoughts||[])add(thoughtTitle(x),'',x.words)
 add('A note for the day','',d.note)
 for(const [i,words] of Object.entries(d.responses||{})){
  const r=reflection(i)
  add(r?'On “'+r[0]+'”':'Reading response',r?.[2],words)
 }
 answers('again');answers('evening');answers('weekly')
 for(const days of Object.values(data.spring||{}))for(const [i,x] of Object.entries(days))if(x.date===k)add('Spring retreat · '+springDays[i][0],springDays[i][2],x.words)
 // Sealed letters stay sealed until they've been opened in Tend.
 for(const l of data.post||[])if(l.sent===k&&l.opened)add('A letter to open on '+l.due,'',l.words)
 return out.length?[['Heading2',pretty(k)],...out]:[]
}
function exportMonth(m,checkins){
 const out=monthDays(+m.slice(0,4),+m.slice(5)-1).flatMap(k=>exportDay(k,checkins))
 const review=(data.reviews?.[m]||[]).flatMap((words,i)=>words?.trim()?[['Question',reviewPrompts[i]],['Normal',words.trim()]]:[])
 if(review.length)out.push(['Heading2','Looking back on the month'],...review)
 return out.length?[['Heading1',monthTitle(m)],...out]:[]
}
function exportMonths(){
 const springs=Object.values(data.spring||{}).flatMap(days=>Object.values(days).map(x=>x.date))
 const keys=[...Object.keys(data.days),...Object.keys(data.steady||{}),...Object.keys(data.reviews||{}),...springs,...(data.post||[]).map(l=>l.sent)]
 return [...new Set(keys.map(monthOf))].sort()
}
// Period is a month (2027-01), a year (2027) or 'all'.
function exportSections(period,checkins){
 const out=exportMonths().filter(m=>period==='all'||m.startsWith(period)).flatMap(m=>exportMonth(m,checkins))
 if(period==='all'){
  const own=[]
  if(hasWhy())own.push(['Heading2','My reason'],['Normal',data.why])
  if(hasPlan())own.push(['Heading2','When I want a drink'],['Normal',data.plan])
  letters.forEach((title,i)=>{if(data.letters?.[i])own.push(['Heading2',title],['Normal',data.letters[i]])})
  if(own.length)out.push(['Heading1','My why and letters'],...own)
 }
 return out
}
const periodTitle=p=>p==='all'?'Everything':p.length===4?p:monthTitle(p)
function exportMenu(chosen){
 const months=exportMonths().filter(m=>exportMonth(m,true).length).reverse(),years=[...new Set(months.map(m=>m.slice(0,4)))]
 if(!months.length&&!exportSections('all',true).length)return show('Export','<h2>Nothing to export yet</h2><p>Once you’ve written something, you can save it here as a Word document.</p>'+btn('Done','modal.close()','primary'))
 const option=p=>`<option value="${p}" ${p===chosen?'selected':''}>${periodTitle(p)}</option>`
 show('Export',`<h2>Save as a Word document</h2><form onsubmit="event.preventDefault();exportJournal(this.period.value,this.checkins.checked)">
 <label>What to include<br><select name="period">${months.length?'<optgroup label="A month">'+months.map(option).join('')+'</optgroup><optgroup label="A whole year">'+years.map(option).join('')+'</optgroup>':''}${option('all')}</select></label>
 <label class="toggle"><input type="checkbox" name="checkins">Include check-ins, feelings and anxiety ratings</label>
 <p class="sub">Your writing is in date order. Letters you haven’t opened stay sealed. The document isn’t encrypted, so keep it somewhere private.</p><button class="primary">Save document</button></form>`)
}
async function exportJournal(period,checkins){
 if(locked)return
 const sections=exportSections(period,checkins)
 if(!sections.length)return toast('No writing in '+periodTitle(period)+'.')
 const name='Tend journal '+(period==='all'?'to '+today:period)+'.docx'
 const title=period==='all'?'My journal':'My journal · '+periodTitle(period)
 const file=new File([docx(title,sections)],name,{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
 // On a phone, the share sheet offers Files, Mail and Word. Elsewhere it's an ordinary download.
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file]});return}
  catch(e){if(e.name==='AbortError')return}
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 toast('Document saved')
}
// A .docx is a ZIP of XML files. These few parts are all Word, Pages and Google Docs need.
const xmlText=s=>esc(String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,''))
function docx(title,sections){
 const ns='http://schemas.openxmlformats.org/',head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const w='xmlns:w="'+ns+'wordprocessingml/2006/main"'
 const para=([style,text])=>`<w:p><w:pPr><w:pStyle w:val="${style}"/></w:pPr><w:r>${String(text).split(/\r\n?|\n/).map(line=>'<w:t xml:space="preserve">'+xmlText(line)+'</w:t>').join('<w:br/>')}</w:r></w:p>`
 const style=(id,name,ppr,rpr)=>`<w:style w:type="paragraph" ${id==='Normal'?'w:default="1" ':''}w:styleId="${id}"><w:name w:val="${name}"/>${id==='Normal'?'':'<w:basedOn w:val="Normal"/><w:next w:val="Normal"/>'}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`
 const space=(before,after,rest='')=>`<w:spacing w:before="${before}" w:after="${after}"${rest}/>`
 const heading=(n,before,after,size,rest='')=>style('Heading'+n,'heading '+n,'<w:keepNext/>'+rest+space(before,after)+`<w:outlineLvl w:val="${n-1}"/>`,`<w:b/><w:color w:val="25352E"/><w:sz w:val="${size}"/>`)
 const styles=`${head}<w:styles ${w}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia"/><w:sz w:val="23"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault></w:docDefaults>`+
  style('Normal','Normal',space(0,160,' w:line="300" w:lineRule="auto"'),'')+
  style('Title','Title',space(0,240),'<w:color w:val="25352E"/><w:sz w:val="52"/>')+
  heading(1,360,160,36)+heading(2,320,80,27,'<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="B8C9BE"/></w:pBdr>')+heading(3,160,60,22)+
  style('Question','Question','<w:keepNext/>'+space(60,60),'<w:i/><w:color w:val="5F6B63"/>')+
  style('Details','Details',space(60,100),'<w:color w:val="5F6B63"/><w:sz w:val="20"/>')+'</w:styles>'
 const body=`${head}<w:document ${w}><w:body>${[['Title',title],...sections].map(para).join('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`
 const rels=(type,target)=>`${head}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/${type}" Target="${target}"/></Relationships>`
 const part=(name,type)=>`<Override PartName="/word/${name}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${type}+xml"/>`
 return zip([
  ['[Content_Types].xml',`${head}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${part('document','document.main')}${part('styles','styles')}</Types>`],
  ['_rels/.rels',rels('officeDocument','word/document.xml')],
  ['word/_rels/document.xml.rels',rels('styles','styles.xml')],
  ['word/styles.xml',styles],['word/document.xml',body]
 ])
}
const crcTable=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0})
function crc32(bytes){
 let c=0xffffffff
 for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8)
 return (c^0xffffffff)>>>0
}
// An uncompressed ZIP, which keeps this small and dependency-free.
function zip(entries){
 const numbers=list=>{ // [value, byte count] pairs, little-endian
  const out=[]
  for(const [v,size] of list)for(let i=0;i<size;i++)out.push((v>>>(8*i))&255)
  return Uint8Array.from(out)
 }
 const stamp=((year-1980)<<9)|(+today.slice(5,7)<<5)|+today.slice(8)
 const local=[],central=[];let offset=0
 for(const [path,text] of entries){
  const name=utf(path),bytes=utf(text)
  const shared=[[20,2],[0x800,2],[0,2],[0,2],[stamp,2],[crc32(bytes),4],[bytes.length,4],[bytes.length,4],[name.length,2],[0,2]]
  local.push(numbers([[0x04034b50,4],...shared]),name,bytes)
  central.push(numbers([[0x02014b50,4],[20,2],...shared,[0,2],[0,2],[0,2],[0,4],[offset,4]]),name)
  offset+=30+name.length+bytes.length
 }
 const size=central.reduce((n,x)=>n+x.length,0)
 const all=[...local,...central,numbers([[0x06054b50,4],[0,2],[0,2],[entries.length,2],[entries.length,2],[size,4],[offset,4],[0,2]])]
 const out=new Uint8Array(all.reduce((n,x)=>n+x.length,0));let at=0
 for(const x of all){out.set(x,at);at+=x.length}
 return out
}
