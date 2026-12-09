const skins={clean:'清简',aurora:'极光',bare:'留白',film:'胶片',paper:'手帐',terminal:'终端',meadow:'草地'}
let currentSkin
function setSkin(key){
 currentSkin=Object.hasOwn(skins,key)?key:'clean'
 document.body.dataset.skin=currentSkin
}
function skinButtons(){
 return Object.entries(skins).map(([k,v])=>`<button type="button" aria-pressed="${k===currentSkin}" data-skin-id="${k}"><i aria-hidden="true"></i>${v}</button>`).join('')
}
const skinParams=new URLSearchParams(location.search)
setSkin(skinParams.get('skin')||(skinParams.has('playful')?'meadow':'clean'))
