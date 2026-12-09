// Archive-only adapter. Input references never trigger third-party requests.
const refList=()=>s.refs||[]
const sampleFor=value=>catalog.find(c=>[c.name,c.url,c.id].some(t=>t.toLowerCase()===value.trim().replace(/^@/,'').toLowerCase()))
const referenceName=value=>sampleFor(value)?.name||value
const topics=[...new Set(catalog.map(c=>c.topic))]
const groupOf=c=>s.groups?.[c.id]||c.topic
function orderedCandidates(){
 const examples=refList().map(sampleFor).filter(Boolean)
 const terms=(s.brief||'').match(/学生|大学|性价比|外观|质感|预算|轻薄本|选购|对比|设计|入门|苹果|Mac|Windows|游戏|办公|推荐|颜值/gi)||[]
 const rank=c=>Number(examples.some(x=>x.topic===c.topic))*10+
  new Set(terms.filter(t=>(c.topic+c.title).toLowerCase().includes(t.toLowerCase()))).size
 return catalog.filter(c=>(s.site==='全部'||c.site===s.site)&&!examples.includes(c))
  .map(c=>({c,n:rank(c)})).sort((a,b)=>b.n-a.n).map(x=>x.c)
}
function referenceSummary(){
 const names=refList().map(t=>esc(referenceName(t))).join('、')
 return names||'可添加 1–2 位'
}
function editor(){
 return `<form id="matchForm"><label for="requirement">这次想找什么样的达人？</label>
 <textarea id="requirement" required maxlength="1200" rows="3" placeholder="例如，找做轻薄本上手评测的博主，重点讲学生购机和性价比。">${esc(s.brief)}</textarea>
 <div class="refTitle">参考博主 <small>最多 2 位</small></div>
 ${[0,1].map(i=>`<div class="refInput"><span>@</span><input data-ref="${i}" aria-label="参考博主 ${i+1}" maxlength="500" placeholder="粘贴昵称或链接" value="${esc(refList()[i]||'')}"><button type="button" data-a="empty:${i}" aria-label="清除参考博主 ${i+1}">${icon('X')}</button></div>`).join('')}
 <div class="samples">${[catalog[0],catalog[4],catalog[11]].map(c=>btn('example:'+c.id,esc(c.name),'Plus')).join('')}</div>
 <p id="refInfo">可直接点选样本。外部链接只保存，不读取主页。</p>
 <div class="formEnd"><button class="primary" type="submit" value="start">${icon('Play')}开始匹配</button><button type="submit" value="save" formnovalidate>保存到对话</button></div></form>`
}
function readExamples(){
 return [...new Set([...dialog.querySelectorAll('[data-ref]')].map(el=>el.value.trim().replace(/^@/,'')).filter(Boolean).map(x=>sampleFor(x)?.name||x))]
}
function referenceHint(){
 const list=readExamples(),unknown=list.filter(t=>!sampleFor(t))
 q('#refInfo').textContent=unknown.length?'未找到 '+unknown.length+' 位对应样本，仅保留为备注，不参与排序。':list.length?'按参考博主的作品方向优先排列，参考本人不进入候选。':'可直接点选样本。外部链接只保存，不读取主页。'
}
function taskDetails(){
 return `<div class="directInfo"><b>匹配需求</b><p>${esc(s.brief||'还没填写需求')}</p><b>参考博主</b><p>${refList().length?refList().map(r=>esc(referenceName(r))+(sampleFor(r)?' · '+esc(sampleFor(r).topic):' · 仅记录')).join('<br>'):'未添加'}</p><b>样本范围</b><p>${s.site==='全部'?'抖音、B站':s.site} · 公开示例 示例 · ${pool().length} 位候选</p></div>`
}
function categorized(){
 const list=chosen(),labels=[...new Set(list.map(groupOf))]
 const options=[...new Set([...topics,...labels])]
 return `<p>已确认 ${list.length} 位，按内容方向分为 ${labels.length} 类。点分类名称可以调整。</p>`+labels.map(label=>`<section class="category"><h3>${esc(label)} · ${list.filter(c=>groupOf(c)===label).length}</h3>${list.filter(c=>groupOf(c)===label).map(c=>`<div class="member"><button data-a="detail:${c.id}"><img src="${c.cover}" alt=""><span>${esc(c.name)}<small>${c.site}</small></span></button><select aria-label="${esc(c.name)}的分类" data-group="${c.id}">${options.map(t=>`<option ${t===label?'selected':''}>${esc(t)}</option>`).join('')}<option value="">＋ 新建分类</option></select></div>`).join('')}</section>`).join('')+`<div class="sticky">${btn('export','下载分类名单','Download','primary')}${btn('edit','重新选择','','secondary')}</div>`
}
document.addEventListener('change',async e=>{
 const select=e.target.closest('[data-group]');if(!select||s.step!==5)return
 const id=select.dataset.group
 let label=select.value||prompt('输入分类名称（最多 24 个字）')?.trim()
 if(!label||label.length>24){panel('cards');if(label)toast('分类名称最多 24 个字');return}
 await update(()=>{s.groups={...s.groups,[id]:label};const out=filesOf().outputs.find(o=>o.kind==='match'&&o.id===s.matchOutput);if(out)out.text=chosen().map(c=>[groupOf(c),c.name,c.site,c.url].join(' · ')).join('\n')})
})
document.addEventListener('input',e=>{if(e.target.matches('[data-ref]'))referenceHint()})
function useExample(id){
 const c=catalog.find(x=>x.id===id)
 if(readExamples().includes(c.name))return
 const field=[...dialog.querySelectorAll('[data-ref]')].find(x=>!x.value.trim())
 if(!field)return toast('最多添加两位，请先移除一位')
 field.value=c.name;referenceHint()
}
function extractRefs(t){
 const names=[],add=x=>{x=x.trim().replace(/^@/,'').replace(/[。！]+$/,'');if(x)names.push(sampleFor(x)?.name||x)}
 let brief=t.replace(/https?:\/\/[^\s，、；。]+|@[^\s,，、；。]+/g,m=>{add(m);return ''})
 brief=brief.replace(/(?:参考博主|参考达人|参考账号|参考)[：:是\s]*([^。；\n]*)/g,(_,v)=>{v.split(/[,，、\s]+/).forEach(add);return ''})
 if(sampleFor(brief.trim())){add(brief);brief=''}
 return {names:[...new Set(names)],brief:brief.replace(/^[\s,，。；]+|[\s,，。；]+$/g,'')}
}
