const q=s=>document.querySelector(s), params=new URLSearchParams(location.search), web=params.has('web'), framed=params.has('phone')
document.body.className=web?'web':framed?'phone':'mobile'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=k=>k?'<svg viewBox="0 0 24 24" aria-hidden="true">'+glyphs[k]+'</svg>':''
const btn=(a,t,k='',cl='')=>`<button class="${cl}" data-a="${a}">${icon(k)}${t}</button>`
// 小 K 只在场景中出现。默认仅匹配时动，playful 预览增加眨眼和视线跟随。
function littleK(mood){
 const eyes=mood==='done'
  ? '<path d="M7 43q8-16 16 0m6 0q8-16 16 0" fill="none" stroke="#271f22" stroke-width="5" stroke-linecap="round"/>'
  : '<g fill="white"><circle cx="15" cy="40" r="10.5"/><circle cx="37" cy="38" r="10.5"/></g><g class="pupils"><circle cx="15" cy="40" r="5.6"/><circle cx="37" cy="38" r="5.6"/></g>'
 return `<svg class="little-k" data-mood="${mood}" viewBox="0 0 100 100" aria-hidden="true"><path fill="#fa4049" d="M0 24Q0 0 24 0H38Q44 0 48 6L53 13L59 5Q63 0 69 0H80C97 0 106 17 96 27L75 49L96 72C106 83 97 100 80 100H69Q63 100 59 95L53 87L48 94Q44 100 38 100H24Q0 100 0 76Z"/><path class="spark" fill="white" d="M55 42Q56 52 66 53Q56 54 55 64Q54 54 44 53Q54 52 55 42Z"/><g class="eyes" fill="#211f20">${eyes}</g></svg>`
}
const agentMood=()=>running()?'look':ready()||s.step===5?'done':'idle'
const still=matchMedia('(prefers-reduced-motion: reduce)')
let playful=!['bare','clean'].includes(currentSkin)
function deviceClass(id){
 document.body.dataset.device=web?'web':id==='android'||id==='play'?'android':'ios'
}
deviceClass(params.get('device')||(/Android/.test(navigator.userAgent)?'android':'ios'))
function changeTheme(key){
 if(!Object.hasOwn(skins,key)||key===currentSkin)return
 setSkin(key)
 playful=!['bare','clean'].includes(key)
 const chat=q('#chat'),atEnd=chat.scrollHeight-chat.scrollTop-chat.clientHeight<80
 if(atEnd)chat.scrollTop=chat.scrollHeight
 animateAgent();syncField();matchReadout()
 document.querySelectorAll('[data-skin-id]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skinId===currentSkin))
}
addEventListener('message',e=>{
 if(e.source!==parent||parent===window||!Object.hasOwn(skins,e.data?.skin))return
 deviceClass(e.data.device);changeTheme(e.data.skin)
})
document.addEventListener('click',e=>{
 const option=e.target.closest('[data-skin-id]')
 if(!option)return
 const skin=option.dataset.skinId
 if(parent!==window)parent.postMessage({chooseSkin:skin},'*')
 else if(location.protocol!=='file:'){const u=new URL(location.href);u.searchParams.set('skin',skin);history.replaceState(null,'',u)}
 changeTheme(skin);closePanel()
})
let motion,lookAt,releaseGaze,lastReducedMotion=still.matches
function animateAgent(){
 motion?.revert()
 clearTimeout(releaseGaze)
 lookAt=null
 motion=null
 if(still.matches||!window.gsap||!running())return
 const face=q('.identity .little-k'),eyes=face.querySelector('.eyes'),pupils=face.querySelector('.pupils')
 motion=gsap.context(()=>{
  const working=face.dataset.mood==='look'
  gsap.set(face,{transformOrigin:'50% 95%'})
  const blink=()=>gsap.timeline({delay:1.45,repeat:-1,repeatDelay:3.8}).to(eyes,{scaleY:.09,transformOrigin:'center',duration:.08,repeat:1,yoyo:true})
  if(!pupils){
   gsap.timeline().to(face,{scaleY:.81,scaleX:1.13,duration:.12})
    .to(face,{scaleY:1.09,scaleX:.96,y:-18,rotation:-9,duration:.24,ease:'power2.out'})
    .to(face,{y:0,rotation:0,scaleY:.88,scaleX:1.08,duration:.22,ease:'power2.in'})
    .to(face,{scaleY:1,scaleX:1,duration:.31,ease:'back.out(3)'})
   gsap.to(face.querySelector('.spark'),{scale:1.42,transformOrigin:'center',repeat:3,yoyo:true,duration:.25})
   return
  }
  blink()
  if(working){
   const work=gsap.timeline({repeat:-1,repeatDelay:.18})
   // Track the next work, lean in, tap twice and hop to the next one.
   work.to(pupils,{x:-3.2,y:3,duration:.15})
    .to(face,{rotation:-9,y:2,scaleY:.93,duration:.21},0)
    .to(pupils,{x:3.1,y:3,duration:.36,ease:'sine.inOut'},.22)
    .to(face,{rotation:6,y:0,scaleY:1,duration:.34},.23)
    .to(face,{y:3,scaleY:.86,scaleX:1.09,duration:.1,repeat:3,yoyo:true},.62)
    .to(face,{y:-12,rotation:-5,scaleX:.94,scaleY:1.08,duration:.19,ease:'power2.out'},1.04)
    .to(face,{y:0,rotation:0,scaleX:1.08,scaleY:.87,duration:.19,ease:'power2.in'})
    .to(face,{scaleX:1,scaleY:1,duration:.2,ease:'back.out(2)'})
    .to(pupils,{x:0,y:0,duration:.18},1.1)
   work.timeScale(s.speed===3?1.42:1)
   const keys=q('.desk').children
   gsap.to(keys,{y:3,scaleY:.65,stagger:{each:.09,repeat:-1,yoyo:true,repeatDelay:.15},duration:.12})
   return
  }
  gsap.to(face,{y:-2,rotation:1.5,duration:1.6,ease:'sine.inOut',repeat:-1,yoyo:true})
  const gaze=gsap.timeline({repeat:-1,repeatDelay:1.6})
  gaze.to(pupils,{x:4,y:1,duration:.3}).to(pupils,{x:-3,y:-2,duration:.32},'+=1.45').to(pupils,{x:3,y:2,duration:.27},'+=.7')
  const xTo=gsap.quickTo(pupils,'x',{duration:.19}),yTo=gsap.quickTo(pupils,'y',{duration:.19})
  lookAt=(x,y)=>{
   const r=face.getBoundingClientRect(),dx=x-r.left-r.width*.26,dy=y-r.top-r.height*.4
   const k=4.7/Math.max(8,Math.hypot(dx,dy))
   gaze.pause();xTo(dx*k);yTo(dy*k)
   clearTimeout(releaseGaze)
   releaseGaze=setTimeout(()=>gaze.play(),1350)
  }
 })
}
function syncMotionPreference(){
 if(lastReducedMotion===still.matches)return
 lastReducedMotion=still.matches
 animateAgent();syncField()
}
still.addEventListener('change',syncMotionPreference)
document.addEventListener('pointermove',e=>{if(playful&&!dialog.open&&e.pointerType==='mouse')lookAt?.(e.clientX,e.clientY)})
document.addEventListener('pointerdown',e=>{if(playful&&!dialog.open)lookAt?.(e.clientX,e.clientY)})
function watchInput(){if(!playful)return;const r=q('#send input').getBoundingClientRect();lookAt?.(r.left+r.width/2,r.top)}
q('#send input').addEventListener('focus',watchInput)
q('#send input').addEventListener('input',watchInput)
const fresh=()=>({step:3,site:'全部',brief:'',refs:[],groups:{},memory:['优先考虑有真实上手评测的达人'],sources:[],selected:[],end:0,speed:1,opened:false,msgs:[]})
let shownReady=false,s=fresh(),rev=0,offset=0,busy=false,online=false,modal='',timer,filter='全部',focused='',gesture=null
const dialog=q('dialog'), key='kairos-agent-demo-v1', local=true, headers={'X-Kairos':location.hash.slice(1)||'local','Content-Type':'application/json'}
const now=()=>Date.now()+offset, remaining=()=>Math.max(0,Math.ceil((s.end-now())/1000)), ready=()=>s.step===3&&s.end&&!remaining(), running=()=>s.step===3&&remaining()>0
const pool=orderedCandidates
const chosen=()=>pool().filter(c=>s.selected.includes(c.id))
const stage=()=>ready()?'卡包已就绪':running()?'正在匹配':s.step===5?'分类名单':s.step===4?'挑选达人':s.brief?'准备匹配':'达人匹配'
const clock=()=>remaining()?'00:'+String(remaining()).padStart(2,'0'):'已完成'
function toast(t){(dialog.open?dialog:document.body).append(q('#toast'));q('#toast').textContent=t;q('#toast').className='show';clearTimeout(timer);timer=setTimeout(()=>q('#toast').className='',2400)}
function say(t,type='dot'){s.msgs.push([type,t]);s.msgs=s.msgs.slice(-80)}
function accept(d){if(d.now)offset=d.now-Date.now();rev=d.v;hydrate(d.state);online=true;draw()}
async function poll(){
 if(busy)return
 const old=rev
 try{
 const d=local?JSON.parse(localStorage.getItem(key)||'{"v":0}'):await (await fetch('/state?v='+rev,{headers})).json()
 if(busy||rev!==old)return
 if(d.v!==rev||!online)accept(d)
 else if(d.now)offset=d.now-Date.now()
 }catch{if(online){online=false;draw()}else q('.sync').textContent='连接中断'}
}
async function update(change){
 if(busy)return false
 busy=true
 const previous=structuredClone(snapshot())
 try{
 change()
 let d
 if(local){const cur=JSON.parse(localStorage.getItem(key)||'{"v":0}');if(cur.v!==rev){accept(cur);toast('另一端刚更新，请重试');return false}
 d={state:snapshot(),v:rev+1};localStorage.setItem(key,JSON.stringify(d))}
 else{const res=await fetch('/state',{method:'POST',headers,body:JSON.stringify({state:snapshot(),v:rev})})
 if(res.status===409){accept(await res.json());toast('另一端刚更新，请重试');return false}
 if(!res.ok)throw Error();d=await res.json()}
 accept(d);return true
 }catch{hydrate(previous);online=false;draw();toast('未能保存，请检查连接后重试');return false}finally{busy=false}
}
function summary(){
 return `<button class="summary" data-a="${s.end?'progress':'compose'}"><strong><span class="file">${icon('Layers')}</span>本次匹配${icon('ChevronRight')}</strong><span>参考博主<b>${referenceSummary()}</b></span><span>样本范围<b>${s.site==='全部'?'抖音、B站':s.site} · ${pool().length} 位</b></span></button>`
}
function action(){
 if(!s.brief&&!s.end)return btn('compose','填写需求','PencilLine','primary')
 if(ready())return btn('pack','拆开达人卡包','Layers','primary')
 if(running())return s.speed===1?btn('boost','3 倍加速','Zap','primary'):btn('normal','恢复原速','RotateCcw','secondary')
 if(s.step===3)return btn('start','开始匹配','Play','primary')
 return btn('cards',s.step===4?'挑选达人':'查看名单','Layers','primary')
}
function progress(){return taskDetails()}
function status(){
 const sub=running()?'<span class="time">'+clock()+'</span> · '+s.speed+'×':ready()?'去开包':s.step===4?s.selected.length+' 位已选':s.step===5?s.selected.length+' 位':s.brief?'查看需求':'添加需求'
 const track=running()?'<i class="here"></i>':''
 return `<div class="scene" data-state="${agentMood()}">${workLane()}<button class="identity" data-a="menu" aria-haspopup="dialog" aria-label="小 K，打开助手菜单">${littleK(agentMood())}</button>
 <button class="strip" data-a="${s.end?'progress':'compose'}" aria-label="匹配信息，${stage()}">${running()?'<span class="readout"></span>':''}<span class="mission"><b>${stage()}</b><span>${sub}</span>${icon('ChevronRight')}</span>${track?'<span class="track" aria-hidden="true">'+track+'</span>':''}</button></div>`
}
// 旧对话保留原数据，只在展示时收起已被状态栏替代的过程提示。
function conversation(){
 const rows=[]
 if(!s.brief&&!s.end&&!s.msgs.length)return welcome()
 for(const [type,text] of s.msgs){
  if(type==='brief')continue
  if(type==='dot'&&/^(范围已确认。要我现在开始匹配吗|范围定好了，开始找人吗|候选范围已确认，现在可以开始匹配|正在核对 \d+ 位达人的作品和评分|已开启 3 倍加速，约|已恢复原速。|匹配完成，\d+ 位候选已装进卡包|卡包已拆开。点封面)/.test(text))continue
  if(type==='dot'&&rows.at(-1)?.[0]==='dot')rows.at(-1)[1]+='\n'+text
  else rows.push([type,text])
 }
 if(!s.end&&(s.brief||refList().length))rows.push(['brief',''])
 if(s.end&&refList().some(t=>!sampleFor(t)))rows.push(['dot','未识别的昵称或外部链接已保留，仅按需求和能识别的样本排序。'])
 if(ready()){
  const foil=sleeve.replace(/ id="[^"]*"/g,'').replace(/<button[\s\S]*?<\/button>/g,'').replace('18 位虚构博主',pool().length+' 位候选')
  rows.push(['pack',`<button class="packReady" data-a="pack"><div class="miniPack" inert aria-hidden="true">${foil}</div><span><b>达人卡包已就绪</b><small>${pool().length} 位候选 · 点击拆包</small></span>${icon('ChevronRight')}</button>`])
 }
 return rows.map(([t,m])=>t==='pack'?m:t==='brief'?'<div class="indent">'+summary()+'</div>':`<div class="msg ${t==='me'?'me':'bot'}"><div class="bubble">${esc(m)}</div></div>`).join('')
}
function draw(){
 shownReady=!!ready()
 const chat=q('#chat'), near=chat.scrollHeight-chat.scrollTop-chat.clientHeight<80
 q('header').innerHTML=(framed?'<div class="os" aria-hidden="true"><b>9:41</b><i></i><svg width="56" height="16" viewBox="0 0 56 16" fill="currentColor"><path d="M0 13V9h3v4zm5 0V7h3v6zm5 0V5h3v8zm5 0V3h3v10zM21 6Q28-1 35 6l-2 2q-5-5-10 0zm3 3q4-4 8 0l-2 2q-2-2-4 0zm2.5 3 1.5-1 1.5 1-1.5 2z"/><rect x="38" y="4" width="16" height="9" rx="2"/></svg></div>':'')+`<div class="top"><strong>小 K</strong><span class="online-dot ${online?'connected':''}"></span><span class="sync">${icon(web?'Smartphone':'Monitor')}${online?(local?'本机同步':'已同步'):'未连接'}</span>${btn('menu','<span class="sr">更多</span>','Ellipsis')}</div>`
 if(matchActive())q('#status').innerHTML=status()
 hubRender()
 syncField()
 animateAgent()
 chat.innerHTML='<div class="history">'+(matchActive()?'<div class="date">公开示例 · 示例匹配演示</div>':'')+conversation()+(matchActive()?`<div class="indent cta">${ready()?'':action()}${s.end?btn('new','新匹配','Plus','secondary'):s.brief?btn('compose','修改需求','','secondary'):''}</div>`:'')+'</div>'
 q('#add').innerHTML=icon('Plus');q('#submit').innerHTML=icon('ArrowUp')
 q('#send [data-h=dictate]').innerHTML=icon('Mic');q('#send [data-h=call]').innerHTML=icon('Phone')
 if(near||!chat.dataset.init||s.msgs.length<=4)chat.scrollTop=s.msgs.length?chat.scrollHeight:0
 chat.dataset.init='1'
 if((modal==='pack'&&!ready())||(['compose','scope'].includes(modal)&&s.end)||(['cards','detail'].includes(modal)&&s.step<4))closePanel()
 if(['progress','cards','menu'].includes(modal))panel(modal)
 tick()
}
function closePanel(){endVoice();if(modal==='pack')tearMotion.stop();modal='';if(q('#toast'))document.body.append(q('#toast'));dialog.close();dialog.innerHTML='';gesture=null}
const row=(a,k,t,d='')=>btn(a,`<span>${t}<small>${d}</small></span>${icon('ChevronRight')}`,k,'row')
function panel(name){
 endVoice()
 const scroll=modal===name?dialog.scrollTop:0
 if(modal==='pack')tearMotion.stop()
 modal=name
 let title='',html=''
 if(name==='menu'){
 title='我的小 K';html=`<div class="skin-list" aria-label="切换界面">${skinButtons()}</div><div class="agent-card"><div><strong>个人 Agent</strong><p>${running()?'正在匹配达人。':'当前会话 · '+esc(thread.name)}</p></div></div>`+row('memory','Brain','个人记忆',s.memory.length+' 条')+row('content','FolderOpen','内容库',s.sources.length+' 条会话资料')+(matchActive()?row('cards','Layers','达人名单',s.selected.length+' 位已选'):'')+'<div class="railInner">'+hub('resources','项目资料','FolderOpen')+hub('settings','设置与用量','Settings')+hub('call','与小 K 通话 · 模拟','Phone')+'<button type="button" data-collection>'+icon('Layers')+'卡包与卡牌</button><button type="button" data-intro>'+icon('Play')+'随机预览开屏</button>'+'</div>'
 }else if(name==='compose'){
 title='找达人';html=editor()
 }else if(name==='progress'){
 title='本次匹配';html=progress()+`<p>根据需求关键词和已识别的参考博主排列示例作品。匹配时间为演示值。</p>`+action()+(!s.end?btn('scope','平台筛选','','secondary'):'')
 }else if(name==='scope'){
 title='候选范围';html='<p>选择本轮要查看的平台。只筛选已有的 18 位达人。</p>'+['全部','抖音','B站'].map(t=>row('site:'+t,s.site===t?'CircleCheck':'Layers',t==='全部'?'抖音和 B站':t,catalog.filter(c=>t==='全部'||c.site===t).length+' 位')).join('')
 }else if(name==='memory'||name==='content'){
 const mem=name==='memory',items=mem?s.memory:s.sources
 title=mem?'个人记忆':'内容库'
 html=(mem?'<p>新匹配会保留这些偏好。发「我的偏好」可以查看。</p>':row('progress','FileText','轻薄本选购 · 演示','18 条示例作品 · 抖音和 B站')+'<p>粘贴文字或链接，点选后加入对话。链接仅作记录。</p>')+`<form id="entry"><textarea required maxlength="600" placeholder="${mem?'例如，优先看学生购机内容':'粘贴 Brief、笔记或作品链接'}"></textarea><button class="primary">保存${mem?'记忆':'内容'}</button></form>`+items.map((t,i)=>`<div class="item"><button data-a="use:${i}">${esc(t)}<small>引用到对话 ↗</small></button>${btn('del:'+i,'<span class="sr">删除</span>','Trash2')}</div>`).join('')
 }else if(name==='pack'){
 title='达人卡包';html=`<div id="packStage"><div class="tear-aura"></div>${sleeve.replace('18 位虚构博主',pool().length+' 位候选')}<div class="tear-floor"></div><div class="chest-flare"></div><div id="burst">${Array.from({length:16},(_,i)=>`<i style="--x:${Math.sin(i*2.4)*128};--y:${Math.cos(i*2.4)*130}"></i>`).join('')}</div><div class="rainbow-stream"><canvas width="700" height="660"></canvas></div><div class="dealt">${pool().slice(0,3).map(c=>'<img src="'+c.cover+'">').join('')}</div></div><p>向右撕开顶部封条，查看 ${pool().length} 位候选。</p>`+btn('tear','打开卡包','Layers','primary')
 }else if(name==='cards'){
 if(s.step<4)return panel(ready()?'pack':'progress')
 title=s.step===5?'分类名单':'挑选达人'
 if(s.step===5)html=categorized()
 else{
 const rows=s.step===5?chosen():filter==='已选'?chosen():pool().filter(c=>filter==='全部'||c.site===filter)
 html='<p>点封面看作品。确认后，按作品内容自动分类。</p>'+(s.step===4?'<div class="filters">'+['全部','抖音','B站','已选'].filter(x=>s.site==='全部'||!['抖音','B站'].includes(x)||s.site===x).map(x=>btn('filter:'+x,x,'',filter===x?'active':'')).join('')+'</div>':'')+'<div class="grid">'+rows.map(c=>`<article><button class="cover" data-a="detail:${c.id}"><img src="${c.cover}"><span>${c.tier.key}</span><b>${esc(c.name)}</b></button>${s.step===4?btn('pick:'+c.id,s.selected.includes(c.id)?'已选':'加入',s.selected.includes(c.id)?'Check':'Plus',s.selected.includes(c.id)?'active':''):c.site}</article>`).join('')+'</div>'+(rows.length?'':'<p>尚未选择达人。</p>')+'<div class="sticky">'+(s.step===5?btn('export','下载名单','Download','primary')+btn('edit','重新选择','','secondary'):btn('finish','确认并分类 · '+s.selected.length+' 位','Check','primary'))+'</div>'
 }
 }else if(name==='detail'){
 const c=catalog.find(c=>c.id===focused);title=esc(c.name)
 html=`<img class="work" src="${c.cover}"><p>${c.site} · ${esc(c.topic)}</p><h3>${esc(c.title)}</h3><div class="note">${c.tier.key} · ${c.matchScore.toFixed(1)} 分 · 证据覆盖 ${Math.round(c.scoreCoverage*100)}%<br>${esc(c.tier.reason)}</div><p>虚构作品，仅供体验</p>`+btn('cards','返回名单','Layers','secondary')
 }
 if(q('#toast'))document.body.append(q('#toast'));dialog.className=name;dialog.innerHTML=`<div class="heading"><strong>${title}</strong>${btn('close','<span class="sr">关闭</span>','X')}</div>`+html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=scroll
 if(name==='compose')referenceHint()
 if(name==='pack'){tearMotion.reset();tearMotion.ready()}
}
function tick(){
 syncMotionPreference()
 matchReadout()
 document.querySelectorAll('.time').forEach(el=>el.textContent=clock())
 if(running())q('.track .here')?.style.setProperty('--fill',100*(1-(s.end-now())*s.speed/24000)+'%')
 if(ready()&&!shownReady&&!busy)draw()
}
function start(){if(thread.name==='新对话')thread.name=s.brief.slice(0,15)||'达人匹配';s.end=now()+24000;s.speed=1;s.reported=false}
function changeSite(t){s.site=t;say('范围已更新为'+(t==='全部'?'抖音和 B站':t)+'，共 '+pool().length+' 位。')}
function setRequest(brief,refs){
 s.brief=brief;s.refs=refs
 const msg=brief+(refs.length?'\n参考 '+refs.map(t=>/^https?:/.test(t)?t:'@'+t).join('、'):'')
 if(s.msgs.at(-1)?.[0]==='me'&&s.msgs.at(-1)[1]===s.draftMsg)s.msgs.pop()
 s.draftMsg=msg
 if(msg)say(msg,'me')
}
function reply(t){
 if(!s.end&&!/^(记住|我的偏好|我的记忆|你记得|进度|到哪|还要多久|名单|选了谁|内容库|只看|只要|只选|两个平台|仅看)/.test(t)){
  const request=extractRefs(t.replace(/开始匹配[。！]?$/,''))
  const refs=[...new Set([...refList(),...request.names])]
  if(refs.length>2){toast('最多两位参考博主，请点「参考博主」修改');return}
  const brief=[s.brief,request.brief].filter(Boolean).join(' ').slice(-1200)
  setRequest(brief,refs)
  if(!brief)say('再告诉我想找什么样的达人。')
  else if(refs.length||/开始匹配/.test(t))start()
  return
 }
 say(t,'me')
 if(/^记住/.test(t)){const m=t.replace(/^记住[，：,: ]*/,'');if(m){s.memory.push(m);say('记住了。你可以在「个人记忆」里查看或删除。')}else say('要我记住什么？试试发「记住，优先看数码测评」。')}
 else if(/偏好|记忆|记得/.test(t))say(s.memory.length?'记得。'+s.memory.join('。'):'目前没有保存的偏好。')
 else if(/进度|到哪|还要多久/.test(t))say(stage()+(running()?'，预计还要 '+remaining()+' 秒。':'。')+(s.step>=4?'已选 '+s.selected.length+' 位。':''))
 else if(/开始匹配/.test(t)&&s.step===3&&!s.end&&s.brief)start()
 else if(/加速/.test(t)&&running())boost(3)
 else if(/(只看|只要|改成|平台|只选|仅看|两个平台)/.test(t)&&/抖音|[Bb]站|两个平台/.test(t)&&!s.end)changeSite(/两个平台/.test(t)||(/抖音/.test(t)&&/[Bb]站/.test(t))?'全部':/抖音/.test(t)?'抖音':'B站')
 else if(/名单|选了谁/.test(t))say(chosen().length?'已选 '+chosen().map(c=>c.name).join('、')+'。':'还没有选定达人。')
 else if(/资料|内容库/.test(t))say('当前有 公开示例 的 18 条示例作品。'+(s.sources.length?'另有 '+s.sources.length+' 条补充资料，最近一条是「'+s.sources.at(-1)+'」。':''))
 else if(!s.end)setRequest((s.brief+' '+t).trim(),refList())
 else say('我把这条消息留在当前对话里了。本轮候选范围已固定，可以问我「进度」或「选了谁」。')
}
function boost(speed){s.end=now()+Math.max(0,s.end-now())*s.speed/speed;s.speed=speed}
async function tear(){
 if(!ready()||dialog.dataset.opening)return
 dialog.dataset.opening='1'
 const activeStage=q('#packStage')
 const opening=tearMotion.open([...dialog.querySelectorAll('.dealt img')],async()=>{
 if(modal!=='pack'||!ready())return
 closePanel();filter='全部'
 if(await update(()=>{s.step=4;s.opened=true}))panel('cards')
 },{simultaneous:true})
 if(opening)setTimeout(()=>{if(modal==='pack'&&activeStage===q('#packStage')&&dialog.dataset.opening&&opening.progress()<1)opening.progress(1)},2400)
}
function reset(all){closePanel();filter='全部';update(()=>{if(all){space=initialSpace();s=space.threads[0].data;thread=space.threads[0];project=space.projects[0]}else createThread(thread.pid)})}
window.addEventListener('message',e=>{if(e.source===parent&&e.data==='reset')reset(true)})
dialog.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
dialog.addEventListener('close',()=>delete dialog.dataset.opening)
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return
 const [a,id]=el.dataset.a.split(':')
 if(a==='empty'){dialog.querySelectorAll('[data-ref]')[id].value='';referenceHint();return}
 if(a==='example')return useExample(id)
 if(a==='demo'){
  panel('compose');q('#requirement').value='找做轻薄本评测的达人，重点讲学生购机和性价比。'
  for(const [i,t] of ['弦月实验室','北岸同学'].entries())dialog.querySelectorAll('[data-ref]')[i].value=t
  referenceHint();return
 }
 if(a==='compose'&&!s.end)return panel('compose')
 if(['progress','memory','content','menu','scope','pack','cards'].includes(a)){if(a==='scope'&&s.end)return;if(a==='cards')filter='全部';return panel(a)}
 if(a==='home'||a==='close')return closePanel()
 if(a==='new'){closePanel();if(await update(()=>createThread(thread.pid)))panel('compose');return}
 if(a==='reset'||a==='new'){if(confirm(a==='reset'?'恢复演示并清除本轮数据？':'结束当前对话并清空试选？个人记忆和内容库会保留。'))reset(a==='reset');return}
 if(a==='filter'){filter=id;return panel('cards')}
 if(a==='detail'){focused=id;return panel('detail')}
 if(a==='tear')return tear()
 if(a==='export'){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([chosen().map(c=>[groupOf(c),c.name,c.site,c.title,c.url].join('\t')).join('\n')],{type:'text/plain;charset=utf-8'}));link.download='Kairos-Q3-分类名单.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return
 }
 if(a==='finish'&&!s.selected.length)return toast('请先选择至少一位达人')
 const list=modal==='memory'?s.memory:s.sources
 if(!['pick','del','edit'].includes(a))closePanel()
 const saved=await update(()=>{
 if(a==='site'&&!s.end)changeSite(id)

 if(a==='start'&&s.step===3&&!s.end&&s.brief)start()
 if((a==='normal'||a==='boost')&&running())boost(a==='normal'?1:3)
 if(a==='pick'&&s.step===4)s.selected=s.selected.includes(id)?s.selected.filter(x=>x!==id):[...s.selected,id]
 if(a==='finish'&&s.step===4){s.step=5;saveOutput('达人名单 · '+chosen().length+' 位',chosen().map(c=>[groupOf(c),c.name,c.site,c.url].join(' · ')).join('\n'),'match');say('已确认 '+chosen().length+' 位达人，已按内容方向分类。')}
 if(a==='edit')s.step=4
 if(a==='del')list.splice(+id,1)
 if(a==='use'){if(s.end)say('本轮匹配已开始，请在新匹配中引用这条资料。');else setRequest((s.brief+' '+list[+id]).trim().slice(-1200),refList())}
 })
 if(a==='finish'&&saved)panel('cards')
 if(a==='del')panel(modal)
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 if(['callReply','importText','createProject'].includes(e.target.id))return hubSubmit(e.target)
 if(e.target.id==='matchForm'){
  const brief=q('#requirement').value.trim(),refs=readExamples(),go=e.submitter?.value==='start'
  if(go&&!brief)return toast('请先填写需求')
  if(s.end)return closePanel()
  if(await update(()=>{setRequest(brief,refs);if(go)start()}))closePanel()
  return
 }
 const input=e.target.querySelector('input,textarea'),t=input.value.trim()
 if(!t)return
 if(e.target.id==='send'&&!s.end&&new Set([...refList(),...extractRefs(t).names]).size>2)return toast('最多两位，请点「参考博主」修改')
 if(e.target.id==='send'){if(await update(()=>handleText(t))){input.value='';q('#chat').scrollTop=q('#chat').scrollHeight}}
 else{const name=modal;if(await update(()=>{(name==='memory'?s.memory:s.sources).push(t)}))panel(name)}
})
dialog.onpointerdown=e=>{const el=e.target.closest('.tear-control');if(!el||dialog.dataset.opening)return;el.setPointerCapture(e.pointerId);gesture={x:e.clientX,w:el.getBoundingClientRect().width,p:0}}
dialog.onpointermove=e=>{if(gesture){gesture.p=(e.clientX-gesture.x)/gesture.w;tearMotion.drag(gesture.p)}}
dialog.onpointerup=()=>{if(!gesture)return;const p=gesture.p;gesture=null;if(p>.52||Math.abs(p)<.025)tear();else{tearMotion.reset();tearMotion.ready()}}
dialog.onpointercancel=()=>{gesture=null;if(modal==='pack'){tearMotion.reset();tearMotion.ready()}}
dialog.onkeydown=e=>{if(e.target.closest('.tear-control')&&['Enter',' '].includes(e.key)){e.preventDefault();tear()}}
hydrate(null);draw();poll();setInterval(poll,850);setInterval(tick,250)

// Mobile browser keyboards can shrink the visual viewport independently of CSS dvh.
if(!web&&!framed&&window.visualViewport){
 const fitKeyboard=()=>document.body.style.setProperty('--visible-height',Math.round(visualViewport.height*visualViewport.scale)+'px')
 visualViewport.addEventListener('resize',fitKeyboard)
 fitKeyboard()
}
