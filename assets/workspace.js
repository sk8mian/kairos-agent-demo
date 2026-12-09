// Project-wide files, local drafts per conversation and a synchronized active thread.
const jobs=[
 ['达人匹配','Layers','找做轻薄本评测的达人，参考 @弦月实验室、@北岸同学',/达人匹配|找.{0,15}(达人|博主|红人|KOL)|匹配达人|参考博主|@|^https?:/i],
 ['内容生成','WandSparkles','写一篇面向大学新生的轻薄本选购短视频脚本',/写一|写个|帮我写|文案|内容生成|生成内容|脚本|起草|小红书笔记/],
 ['需求梳理','NotebookPen','整理需求，面向学生推广轻薄本，目标是提升认知',/需求梳理|梳理.*需求|整理需求|整理.*[Bb]rief|拆解.*需求/],
 ['策略规划','Compass','给新生开学季的数码内容做投放策略',/策略|规划|投放方案/],
 ['内容审核','ClipboardCheck','审核这段文案「这款电脑绝对是学生党的最佳选择」',/审核|审稿|审查|检查.*(内容|文案|脚本)/],
 ['投后复盘','ChartColumn','复盘本轮投放，核对曝光、互动和未回收的数据',/复盘|投后|效果分析/]
]
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
const emptyProject=(id,name)=>({id,name,files:[],outputs:[],links:[]})
const newThread=(pid,name='新对话',data=fresh())=>({pid,id:uid(),name,data})
function initialSpace(legacy){
 const p=emptyProject('q3','轻薄本选购 · 演示'),personal=emptyProject('solo','独立对话')
 p.files.push({title:'轻薄本选购 · 演示 · 资料说明',text:'演示资料包含抖音、B站各 9 条虚构作品。每位达人一条作品，仅供本次原型演示，不能代表账号长期水平。'})
 const t=newThread('q3','新对话');t.id='welcome'
 const threads=[t]
 if(legacy?.msgs?.length)threads.push(newThread('q3','上次达人匹配',legacy))
 return {schema:3,projects:[p,personal],threads,active:t.id,usage:{messages:0,voice:0,calls:0},prefs:legacy?.memory||[]}
}
let space,thread,project,mode=null,focusDoc=null,voice=null,voiceTimer,voiceStart,recognizer
const drafts=new Map(),folded=new Set()
const findProject=pid=>space.projects.find(p=>p.id===pid)
const filesOf=()=>project.id==='solo'?thread.private||(thread.private=emptyProject('solo','独立对话')):project
function hydrate(state){
 const old=thread?.id
 space=state?.schema===3?state:initialSpace(state)
 thread=space.threads.find(t=>t.id===space.active)||space.threads[0]
 project=findProject(thread.pid);s=thread.data
 if(s.step<3)s.step=3
 s.memory=space.prefs
 if(old!==thread.id){
  if(old)drafts.set(old,q('#send input').value)
  q('#send input').value=drafts.get(thread.id)||''
  mode=null;filter='全部';focusDoc=null
  if(modal)closePanel()
  q('#chat').removeAttribute('data-init')
 }
}
function snapshot(){thread.data=s;space.prefs=s.memory;return space}
function selectThread(id){space.active=id}
function createThread(pid,name,data){
 const t=newThread(pid,name,data)
 space.threads.unshift(t);selectThread(t.id)
}
const matchActive=()=>!!(s.brief||s.end||s.refs?.length)
const mini=(key,label,ico)=>`<button type="button" data-h="${key}" aria-label="${label}" title="${label}">${icon(ico)}</button>`
const hub=(key,label,ico='',cl='')=>`<button type="button" data-h="${key}" class="${cl}">${icon(ico)}<span>${label}</span></button>`
function sidebar(){
 const groups=space.projects.map(p=>{
 const open=!folded.has(p.id)
 return `<div class="proj">${hub('fold:'+p.id,esc(p.name),p.id==='solo'?'MessageCircle':'FolderOpen','pname '+(open?'open':''))}${mini('create:'+p.id,p.id==='solo'?'新建独立对话':'新建'+esc(p.name)+'会话','Plus')}</div>`+(open?space.threads.filter(t=>t.pid===p.id).map(t=>hub('select:'+t.id,esc(t.name),null,'thread '+(t.id===thread.id?'active':''))).join(''):'')
 }).join('')
 return `<div class="logo"><img src="assets/k.svg">Kairos${mini('left','收起会话','PanelLeftClose')}</div>${hub('create:'+project.id,'新对话','MessageSquarePlus','new')}<div class="library">${hub('create:solo','新建独立对话','MessageCircle')}${hub('project','新建项目','FolderPlus')}<h5>项目与会话</h5>${groups}</div>${hub('settings','设置与用量','Settings','settings')}`
}
const connections=['邮箱','飞书','企业微信','钉钉','Slack']
function rail(){
 const p=filesOf()
 return `<div class="railHead"><strong>${project.id==='solo'?'会话资料':'项目资料'}</strong>${mini('right','收起资料','PanelRightClose')}</div>
 <h5>文件包 · ${p.files.length}</h5>${p.files.map((f,i)=>hub('file:'+i,esc(f.title),'FileText')).join('')}${hub('addfile','添加文件或文本','Plus','muted')}
 <h5>邮箱与 IM · 模拟</h5>${hub('links',p.links.length?'已模拟连接 '+p.links.length+' 项':'管理连接','MessagesSquare')}
 <h5>产出物 · ${p.outputs.length}</h5>${p.outputs.map((a,i)=>hub('output:'+i,esc(a.title),'FileText')).join('')||'<p>完成任务后，结果会保存在这里。</p>'}`
}
function chooseJobs(){
 return '<div class="jobs">'+jobs.map(([t,k],i)=>hub('job:'+i,t,k)).join('')+'</div>'
}
function welcome(){
 return `<div class="welcome"><h2>今天想做什么？</h2><p>直接告诉小 K，或选一项开始。</p>${chooseJobs()}<small>本地原型 · 使用示例数据和模板</small></div>`
}
function hubRender(){
 q('aside').innerHTML=sidebar()
 q('#rail').innerHTML=rail()
 q('.top').innerHTML=mini('left','项目与会话','PanelLeft')+`<button class="currentName" data-h="left"><strong>${esc(project.name)}</strong><small>${esc(thread.name)}</small></button>`+q('.top .sync').outerHTML+mini('right','项目资料','PanelRight')+btn('menu','<span class="sr">个人助手</span>','Ellipsis')
 if(!matchActive()){
 q('#status').innerHTML=`<div class="scene" data-state="idle"><button class="identity" data-a="menu" aria-label="小 K · 个人助手">${littleK('idle')}</button><button class="agentName" data-a="menu">小 K ${icon('ChevronDown')}</button></div>`
 }
 const input=q('#send input')
 input.placeholder=mode===null?'发消息给小 K…':jobs[mode][0]+'…'
 q('#quick').innerHTML=mode===null?(s.msgs.length||matchActive()?hub('jobs','工作场景','Grid2X2'):'')+(matchActive()?btn('progress','本次匹配','ListFilter'):'')+(s.outputId?hub('recent','查看产出','FileText'):''):hub('clear',jobs[mode][0],'X','chosenJob')+hub('example','填入示例','Sparkles')
 if(modal==='drawer'||modal==='resources'||modal==='links'||modal==='settings')hubPanel(modal)
}
function detect(t){
 if(mode!==null)return mode
 return [4,5,2,3,1,0].find(i=>jobs[i][3].test(t))
}
function writeResult(i,t){
 const input=t.slice(0,1200),subject=input.replace(/^.*?[「“]/,'').replace(/[」”]$/,'')
 const warning=['最佳','第一','保证','绝对','100%','唯一','最强'].filter(k=>t.includes(k))
 const corpus=s.context||''
 const focus=input.replace(/^(请|帮我|给我|生成|写一篇|写个|整理需求|做一个|审核这段文案|复盘本轮投放|内容生成|策略规划|投后复盘|内容审核|需求梳理)[，,：: ]*/g,'').replace(/(脚本|文案|短视频|笔记)$/,'')
 const draftsByType=[
 '',
 /轻薄本|电脑/.test(t)?'标题｜上大学，电脑该怎么选？\n开场｜每天背着电脑去上课，你更在意重量，还是一整天不用找插座？\n演示｜先把电脑和充电器一起放进书包，再打开课程资料、视频会议和笔记软件，展示切换过程。\n收尾｜把你常用的专业软件列出来，先确认能运行，再决定预算。':'标题｜'+focus+'，从一个真实场景开始\n开场｜你在做这件事时，哪一步最花时间？\n演示｜围绕「'+focus+'」，先展示原来的做法，再用相同任务演示新方法。保留关键操作和结果画面。\n收尾｜说清楚适用条件，邀请观众分享自己的做法。',
 '核心需求｜'+input+'\n目标人群｜'+(/新生|学生/.test(t)?'学生群体':'待确认')+'\n传播目标｜'+(/声量|认知/.test(t)?'提升认知与声量':'待确认')+'\n还需确认｜预算、排期、交付形式和验收指标。',
 '主线｜'+focus+'\n第一轮｜用一个高频场景测试两种开头，记录同平台、同周期的阅读与互动。\n第二轮｜选取评论里最常见的问题，补一条实际操作演示。\n复核｜结合可比样本决定是否扩大投放，预算和阈值待确认。',
 '审核对象｜'+subject+'\n检查结果｜'+(warning.length?'发现需核实的表述「'+warning.join('、')+'」。请补充适用条件与证据。':'未命中示例词表，事实、数字和授权仍需人工核对。')+'\n修改参考｜'+subject.replace(/绝对是|保证|100%/g,'').replace(/最佳|最强|唯一|第一/g,'可考虑的')+'\n此结果仅为词表初筛。',
 '复盘范围｜'+focus+'\n已知资料｜'+(corpus?'已引用项目资料，指标需逐项确认。':'尚未引用平台报表。')+'\n数据缺口｜曝光、互动和实际费用均待核实。\n下一步｜按平台核对作品链接、统计时点与缺失项，再比较同口径表现。'
 ]
 return draftsByType[i]+(corpus?'\n\n引用资料｜'+corpus.slice(0,600):'')
}
function saveOutput(title,text,kind){
 const p=filesOf(),id=uid()
 p.outputs.unshift({id,title,text,kind,from:thread.name})
 s.outputId=id;if(kind==='match')s.matchOutput=id
}
function handleText(t){
 const kind=detect(t)
 space.usage.messages++
 if(thread.name==='新对话')thread.name=t.slice(0,16)
 if(kind>0){
  say(t,'me');s.lastTask=t
  const result=writeResult(kind,t)
  saveOutput(jobs[kind][0]+' · '+t.slice(0,15),result,kind)
  say(result+'\n\n已存入'+(project.id==='solo'?'会话':'项目')+'产出物 · 模板示例')
 }else if(kind===0||/^(记住|我的偏好|我的记忆|进度|还要多久|名单|选了谁|内容库|只看|只要|只选|两个平台|仅看|加速|开始匹配)/.test(t)||(!s.end&&matchActive())){
  reply(t)
 }else{
  const earlier=s.msgs.filter(([k])=>k==='me').at(-1)?.[1]
  say(t,'me')
  say(/刚才|上次|上一条/.test(t)&&earlier?'上一条是「'+earlier+'」。':s.context?'这段对话已引用「'+s.context.slice(0,55)+'」。你可以继续补充，或选择工作场景。':'已记在本次对话。可以继续补充，也可以选一个工作场景处理这段内容。')
 }
 mode=null
}
function hubPanel(name){
 if(modal==='pack')tearMotion.stop()
 if(modal!==name&&voice)endVoice()
 modal=name
 const p=filesOf(),u=space.usage
 let title='',body=''
 if(name==='drawer'){title='项目与会话';body='<div class="sideInner">'+sidebar()+'</div>'}
 if(name==='resources'){title=project.id==='solo'?'会话资料':'项目资料';body='<div class="railInner">'+rail()+'</div>'}
 if(name==='settings'){
  title='设置与用量'
  body=`<h3>外观</h3><div class="skin-list">${skinButtons()}</div><h3>本地演示用量</h3><p>根据本次原型操作计数，不代表真实账单或模型用量。</p>${[['发送消息',u.messages],['语音输入',u.voice],['模拟通话',u.calls],['项目产出',space.projects.reduce((n,p)=>n+p.outputs.length,0)]].map(([t,n])=>'<div class="metric">'+t+'<strong>'+n+'</strong></div>').join('')}${btn('memory','个人记忆','Brain','secondary')}`
 }
 if(name==='jobs'){title='工作场景';body=chooseJobs()+'<p>内容与分析使用本地模板。达人匹配仅使用 公开示例 虚构样本。</p>'}
 if(name==='project'){title='新建项目';body='<form id="createProject"><input required maxlength="40" aria-label="项目名称" placeholder="项目名称"><button class="primary">创建并开始对话</button></form>'}
 if(name==='addfile'){title='添加项目资料';body=`<form id="importText"><p>仅保存在当前${project.id==='solo'?'独立对话':'项目'}。可选择文本文件或粘贴内容。</p><input id="localNote" type="file" accept=".txt,.md,text/plain,text/markdown"><input aria-label="资料名称" required maxlength="90" placeholder="资料名称"><textarea aria-label="资料正文" required maxlength="8000" placeholder="粘贴内容，最多 8000 字"></textarea><button class="primary">保存资料</button></form>`}
 if(name==='links'){
  title='邮箱与 IM'
  body='<p>模拟连接 · 不登录、不读取账号，也不向外发送消息。</p>'+connections.map(t=>hub('link:'+t,esc(t)+'<small>'+(p.links.includes(t)?'解除模拟连接':'模拟连接')+'</small>',t==='邮箱'?'Mail':'MessagesSquare','linkRow')).join('')
 }
 if(name==='doc'){
  const d=focusDoc
  title=d.title;body=`<p>${d.from?'来自 '+esc(d.from)+' · 演示产出':'项目资料'}</p><div class="docText">${esc(d.text)}</div><div class="cta">${hub('cite','引用到对话','Paperclip','primary')}${hub('download','下载','Download','secondary')}</div>`
 }
 if(name==='dictate'){
  title='语音输入'
  body=`<p>默认演示转写，不开启麦克风。停止后可编辑，确认后填入输入框。</p><div class="voiceState" role="status">模拟转写中</div><textarea aria-label="转写内容" maxlength="600" id="transcript"></textarea><div class="cta">${hub('stop','停止','Square','primary')}${hub('cancelVoice','取消','X','secondary')}</div><div id="localSpeech"></div>`
 }
 if(name==='call'){
  title='与小 K 通话'
  body=`<div class="callFace">${littleK('idle')}<strong>模拟通话 · <span id="elapsed">00:00</span></strong><p>不拨号、不采集声音。输入文字模拟连续发言。</p></div><div class="turns" role="log">小 K　想先处理什么？</div><form id="callReply"><input required maxlength="500" aria-label="模拟发言" placeholder="输入这轮想说的话"><button class="primary">发言</button></form><div class="callBtns">${hub('mute','静音','MicOff','secondary')}${hub('hang','挂断','PhoneOff','hang')}</div>`
 }
 if(q('#toast'))document.body.append(q('#toast'))
 dialog.className='agentPanel '+name
 dialog.innerHTML=`<div class="heading"><strong>${esc(title)}</strong>${mini('dismiss','关闭','X')}</div>`+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 if(name==='dictate'||name==='call')beginVoice(name)
}
function endVoice(){
 clearInterval(voiceTimer);voiceTimer=null;voice=null
 if(recognizer){recognizer.onend=null;recognizer.onresult=null;recognizer.onerror=null;recognizer.abort();recognizer=null}
}
function beginVoice(name){
 endVoice();voice=name;voiceStart=Date.now()
 if(name==='call'){
  voiceTimer=setInterval(()=>{const n=Math.floor((Date.now()-voiceStart)/1000);if(q('#elapsed'))q('#elapsed').textContent=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')},500)
  update(()=>space.usage.calls++)
 }else{
  const text=mode!==null?jobs[mode][2]:'写一篇给大学新生的轻薄本选购脚本'
  const field=q('#transcript');field.readOnly=true
  let n=0;voiceTimer=setInterval(()=>{field.value=text.slice(0,++n);if(n>=text.length)stopVoice()},105)
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  if(SR?.available&&'processLocally' in SR.prototype){
   SR.available({langs:['zh-CN'],processLocally:true}).then(r=>{
    if(r==='available'&&modal==='dictate'&&q('#transcript')===field)q('#localSpeech').innerHTML=hub('speech','使用本机中文识别','Mic','secondary')
   }).catch(()=>{})
  }
 }
}
function stopVoice(){
 endVoice()
 if(modal!=='dictate')return
 q('#transcript').readOnly=false
 q('.voiceState').textContent='已停止 · 可编辑'
 q('dialog .cta').innerHTML=hub('applyVoice','填入输入框','Check','primary')+hub('cancelVoice','取消','X','secondary')
}
function localSpeech(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition
 endVoice();voice='speech'
 const field=q('#transcript')
 field.value='';field.readOnly=true
 q('.voiceState').textContent='本机识别中'
 q('dialog .cta').innerHTML=hub('stop','停止','Square','primary')+hub('cancelVoice','取消','X','secondary')
 try{
  const r=recognizer=new SR();r.lang='zh-CN';r.processLocally=true;r.interimResults=true;r.continuous=true
  r.onresult=e=>{field.value=Array.from(e.results,x=>x[0].transcript).join('').slice(0,600)}
  r.onend=()=>stopVoice()
  r.onerror=()=>{stopVoice();toast('无法使用本机识别，可直接输入文字')}
  r.start()
 }catch{stopVoice();toast('本机识别不可用')}
}
function pickMode(i){
 closePanel()
 if(i===0){if(s.end)panel('cards');else panel('compose');return}
 mode=i;hubRender();const input=q('#send input');input.focus()
}
async function handleHub(key){
 const [a,id]=key.split(':'),input=q('#send input'),p=filesOf()
 if(a==='dismiss'||a==='cancelVoice'||a==='hang')return closePanel()
 if(a==='stop')return stopVoice()
 if(a==='speech')return localSpeech()
 if(a==='mute'){
  const f=q('#callReply'),muted=!f.querySelector('input').disabled
  for(const el of f.elements)el.disabled=muted
  q('[data-h=mute] span').textContent=muted?'取消静音':'静音'
  return
 }
 if(a==='applyVoice'){
  const t=q('#transcript').value.trim();if(!t)return toast('请先输入文字')
  if(input.value.length+t.length>input.maxLength)return toast('内容太长，请删减后再填入')
  input.value+=t;closePanel();input.focus();return update(()=>space.usage.voice++)
 }
 if(a==='left'||a==='right'){
  if(modal==='resources'||modal==='drawer')return closePanel()
  if(web&&innerWidth>=740&&currentSkin!=='bare'){
   document.body.classList.toggle(a==='left'?'hideSide':'showRail')
   return
  }
  return hubPanel(a==='left'?'drawer':'resources')
 }
 if(a==='fold'){folded.has(id)?folded.delete(id):folded.add(id);return hubRender()}
 if(a==='select'||a==='create'){
  closePanel();folded.delete(id)
  return update(()=>a==='select'?selectThread(id):createThread(id))
 }
 if(a==='job')return pickMode(Number(id))
 if(a==='clear'){mode=null;return hubRender()}
 if(a==='example'){input.value=jobs[mode][2];input.focus();return}
 if(a==='link')return update(()=>{p.links=p.links.includes(id)?p.links.filter(t=>t!==id):[...p.links,id]})
 if(a==='recent'||a==='file'||a==='output'){
  focusDoc=a==='recent'?p.outputs.find(d=>d.id===s.outputId):(a==='file'?p.files:p.outputs)[id]
  if(!focusDoc)return toast('资料已更新，请重新打开')
  return hubPanel('doc')
 }
 if(a==='cite'){
  const d=focusDoc;closePanel()
  return update(()=>{s.context=d.title+'\n'+d.text;say('已引用「'+d.title+'」。','dot')})
 }
 if(a==='download'){
  const link=document.createElement('a');link.download=focusDoc.title+'.txt';link.href=URL.createObjectURL(new Blob([focusDoc.text],{type:'text/plain;charset=utf-8'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return
 }
 hubPanel(a)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b){e.preventDefault();handleHub(b.dataset.h)}})
document.addEventListener('change',async e=>{
 if(e.target.id!=='localNote')return
 const file=e.target.files[0],form=e.target.form
 if(!file)return
 if(file.size>32000||!/[.](txt|md)$/i.test(file.name))return toast('请选择 8000 字以内的 TXT 或 Markdown 文件')
 const text=await file.text()
 if(text.length>8000)return toast('文件超过 8000 字')
 form.querySelector('input:not([type=file])').value=file.name
 form.querySelector('textarea').value=text
})
async function hubSubmit(form){
 const field=form.querySelector('input:not([type=file])'),value=field.value.trim()
 if(!value)return
 if(form.id==='createProject'){
  const id=uid();closePanel();await update(()=>{space.projects.unshift(emptyProject(id,value));createThread(id)})
 }else if(form.id==='importText'){
  const text=form.querySelector('textarea').value.trim()
  if(!text)return toast('请填写资料正文')
  if(await update(()=>filesOf().files.unshift({title:value,text})))hubPanel('resources')
 }else if(form.id==='callReply'){
  if(field.disabled)return
  if(await update(()=>handleText(value))){
   field.value=''
   const log=q('.turns');if(!log)return
   log.textContent+='\n我　'+value+'\n小 K　'+(s.msgs.at(-1)?.[0]==='dot'?s.msgs.at(-1)[1]:stage())
   log.scrollTop=log.scrollHeight;field.focus()
  }
 }
}
window.addEventListener('pagehide',endVoice)
