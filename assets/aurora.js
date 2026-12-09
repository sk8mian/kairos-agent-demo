// Separate display motion from the shared 24-second demo clock.
let lineMotion
function workLane(){
 const list=pool()
 const frames=[list.at(-1),...list.slice(0,6)].map((c,i)=>`<span class="frame-shot" style="--n:${i}"><img src="${c.cover}" alt=""><small>${String(i||list.length).padStart(2,'0')}</small></span>`).join('')
 return `<div class="work-lane" aria-hidden="true"><div class="filmroll">${frames}</div><div class="scanner"></div><div class="file-stack"><i></i><i></i><i>✓</i></div></div>
 <div class="desk" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
 <div class="terminal-info" aria-hidden="true"><span>DEMO</span><span>${String(list.length).padStart(2,'0')} FILES</span></div>`
}
function syncField(){
 lineMotion?.revert()
 lineMotion=null
 const lane=q('.work-lane')
 if(!lane||still.matches||!window.gsap||!running()||!['aurora','film'].includes(currentSkin))return
 lineMotion=gsap.context(()=>{
  const cards=lane.querySelectorAll('.frame-shot')
  const speed=s.speed===3?1.55:1
  const travel=gsap.timeline({repeat:-1})
  travel.to('.filmroll',{xPercent:-100/7,duration:1.28,ease:'power2.inOut'})
  travel.to('.scanner',{scaleY:.86,opacity:.72,duration:.22,yoyo:true,repeat:1},.45)
  travel.to('.file-stack i:last-child',{y:-5,rotation:4,duration:.15,repeat:1,yoyo:true},.82)
  travel.timeScale(speed)
  // Reuse the strip without snapping the visible works back to their previous positions.
  const covers=pool().map(c=>c.cover)
  let offset=0
  travel.eventCallback('onRepeat',()=>{
   offset=(offset+1)%covers.length
   cards.forEach((card,i)=>{
    const k=(offset+i+covers.length-1)%covers.length
    card.querySelector('img').src=covers[k]
    card.querySelector('small').textContent=String(k+1).padStart(2,'0')
   })
  })
 },lane)
}
function matchReadout(){
 const node=q('.readout')
 if(!node||!running())return
 const ratio=Math.max(0,Math.min(.999,1-(s.end-now())*s.speed/24000))
 const phase=ratio<.3?'读取作品':ratio<.72?'比对偏好':'整理卡包'
 node.textContent=phase+'  '+Math.floor(ratio*100)+'%'
 node.parentNode.style.setProperty('--ratio',ratio*100+'%')
 q('.scene').dataset.phase=ratio<.3?'read':ratio<.72?'check':'pack'
}
