// Original Kairos Double Sided v13, five packs, 180 silent frames at 30 fps.
(()=>{
 const preview=!!document.querySelector('#brandPlay')
 const phone=!preview&&!new URLSearchParams(location.search).has('web')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const packs=['Orbit','Solar','Tide','Eclipse','Prism']
 let gallery=null,last=-1
 function draw(){
  try{last=packs.indexOf(localStorage.getItem('kairos.lastPack'))}catch{}
  const options=packs.map((_,i)=>i).filter(i=>i!==last)
  return options[Math.floor(Math.random()*options.length)]
 }
 function collection(){
  if(gallery)return
  if(preview)document.querySelector('.phone iframe')?.contentWindow.postMessage('stopIntro','*')
  else closePanel()
  const modal=gallery=document.createElement('dialog')
  modal.id='packCollection';modal.setAttribute('aria-label','卡包与卡牌')
  modal.innerHTML='<iframe title="卡包与卡牌" src="assets/collection.html"></iframe>'
  modal.onclose=()=>{modal.remove();gallery=null}
  document.body.append(modal);modal.showModal()
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-collection]'))collection()})
 addEventListener('message',e=>{
  if(!gallery||e.source!==gallery.firstChild.contentWindow||current)return
  if(e.data==='exitCollection')return gallery.close()
  const n=e.data?.kairosPack
  if(Number.isInteger(n)&&packs[n])play(false,n)
 })
 let current=null
 function stop(){
  if(!current)return
  const {root,video,delay,blob,controller,focus}=current
  current=null;clearTimeout(delay);controller.abort()
  video.pause();video.removeAttribute('src');video.load()
  if(blob)URL.revokeObjectURL(blob)
  root.close();root.remove();gallery?.firstChild.contentWindow.postMessage("resume","*");focus?.focus({preventScroll:true})
 }
 async function play(auto=false,n=draw()){
  stop()
  if(auto&&reduced.matches)return
  last=n
  try{localStorage.setItem('kairos.lastPack',packs[n])}catch{}
  const src='assets/kairos-'+packs[n].toLowerCase()+'-v13.mp4'
  gallery?.firstChild.contentWindow.postMessage('cover','*')
  const root=document.createElement('dialog')
  root.id='kairosIntro';root.dataset.pack=packs[n]
  root.className='brandIntro '+(phone?'portrait':'wide')
  root.setAttribute('aria-label','Kairos 开屏动画')
  root.innerHTML='<video muted playsinline preload="auto" aria-label="卡包展开，卡牌翻转组成 Kairos K"></video><button class="skip">'+(auto?'跳过':'关闭')+'</button>'+(auto?'':'<span class="packName">'+packs[n]+'</span><div class="brandTools"><button class="toggle">暂停</button><button class="again">重播</button><button class="another">换一包</button></div>')
  const video=root.querySelector('video'),controller=new AbortController()
  const session=current={root,video,controller,focus:document.activeElement}
  document.body.append(root);root.showModal()
  root.querySelector('.skip').onclick=stop
  root.oncancel=e=>{e.preventDefault();stop()}
  video.muted=true;video.playsInline=true
  const toggle=root.querySelector('.toggle')
  function start(){video.play().catch(()=>{if(current===session){if(auto)stop();else toggle.textContent='播放'}})}
  if(toggle){
   root.querySelector('.another').onclick=()=>play()
   toggle.onclick=()=>video.paused?start():video.pause()
   root.querySelector('.again').onclick=()=>{video.currentTime=0;start()}
   video.onpause=()=>toggle.textContent='播放'
   video.onplay=()=>toggle.textContent='暂停'
  }
  video.onended=()=>{if(auto)stop();else toggle.textContent='播放'}
  const fail=()=>{if(current!==session)return;if(auto)return stop();video.replaceWith(Object.assign(document.createElement('img'),{src:'assets/k.svg',alt:'Kairos K'}));root.querySelector('.brandTools').textContent='当前浏览器无法播放此视频'}
  video.onerror=fail
  if(auto)session.delay=setTimeout(stop,10500)
  try{
   if(location.protocol==='file:'||location.hostname.endsWith('.github.io'))video.src=src
   else{
    const res=await fetch(src,{signal:controller.signal})
    if(!res.ok)throw Error()
    const bytes=await res.arrayBuffer()
    if(current!==session)return
    session.blob=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));video.src=session.blob
   }
   start()
  }catch{fail()}
 }
 if(preview){
  document.querySelector('#brandPlay').onclick=()=>{
   document.querySelector('.phone iframe')?.contentWindow.postMessage('stopIntro','*')
   play()
  }
 }else{
  document.addEventListener('click',e=>{if(e.target.closest('[data-intro]')){closePanel();play()}})
  addEventListener('message',e=>{if(e.source===parent&&e.data==='stopIntro')stop()})
  if(phone)play(true)
 }
 reduced.addEventListener('change',()=>{if(reduced.matches)stop()})
 addEventListener('pagehide',stop)
})()
