import {icon} from './content.js'

export function setupWork(section,reduced){
  const get=selector=>section.querySelector(selector)
  const track=get('.clients'),slides=[...track.querySelectorAll('a')]
  const total=slides.length, middle=Math.floor(total/2)
  const toggle=get('[data-auto]'),count=get('.work-count'),status=get('.work-status')
  const two=n=>String(n).padStart(2,'0')
  const wrap=n=>((n%total)+total)%total
  let index=0,width=0,home=0,timer=0,settling=0,blockedUntil=0
  let visible=false,hover=false,paused=true,drag=null,touch=null,flick=0,wheelDistance=0,automatic=false
  const passive={passive:true}

  function schedule(){
    clearTimeout(timer)
    if(visible&&!paused&&!hover&&!touch&&!drag&&!settling&&!document.hidden&&!document.body.classList.contains('reading')){
      timer=setTimeout(()=>move(1,true),4200)
    }
  }
  function pause(value){
    paused=value
    toggle.innerHTML=icon(paused?'play':'pause',15)
    toggle.title=paused?'Play slideshow':'Pause slideshow'
    toggle.setAttribute('aria-label',toggle.title)
    schedule()
  }

  // Reorder only after scrolling stops. The centered link and its neighbors stay
  // in the same visible positions, with room for another swipe in either direction.
  function center(){
    slides.forEach((slide,i)=>{
      slide.style.order=wrap(i-index+middle)
      slide.tabIndex=i===index?0:-1
      if(i===index)slide.setAttribute('aria-current','true')
      else slide.removeAttribute('aria-current')
    })
    get('[data-current]').textContent=two(index+1)
    count.style.setProperty('--progress',(index+1)/total)
    track.scrollLeft=home
  }
  function measure(){
    width=slides[0].getBoundingClientRect().width
    home=(middle+.5)*width-track.clientWidth/2
    if(width>0)center()
  }
  function afterScroll(){
    clearTimeout(timer)
    clearTimeout(settling)
    settling=setTimeout(settle,130)
  }
  function settle(){
    settling=0
    if(drag||touch||!width)return
    const delta=Math.round((track.scrollLeft-home)/width)
    const intent=flick||(Math.abs(wheelDistance)>=36?Math.sign(wheelDistance):0)
    flick=wheelDistance=0
    track.classList.remove('drag')
    // A short, deliberate flick can land back on the same native snap point.
    if(!delta&&intent){move(intent);return}
    if(delta){
      const hadFocus=track.contains(document.activeElement)
      index=wrap(index+delta)
      center()
      if(hadFocus)slides[index].focus({preventScroll:true})
      if(!automatic)status.textContent=slides[index].textContent.trim()+', '+(index+1)+' of '+total
    }
    automatic=false
    schedule()
  }
  function move(delta,auto=false){
    if(!width)return
    automatic=auto
    flick=wheelDistance=0
    track.scrollTo({left:home+delta*width,behavior:reduced.matches?'instant':'smooth'})
    afterScroll()
  }

  track.classList.add('sliding')
  slides.forEach(slide=>{slide.draggable=false})
  get('[data-count]').textContent=two(total)
  get('.work-controls').hidden=false
  measure()
  new ResizeObserver(measure).observe(track)
  track.addEventListener('scroll',afterScroll,passive)
  // The browser handles horizontal touch and trackpad scrolling, momentum and
  // vertical page panning. No touch event is canceled or captured.
  track.addEventListener('touchstart',e=>{
    const p=e.touches[0]
    touch={x:p.clientX,y:p.clientY,multi:e.touches.length>1}
    automatic=false
    flick=wheelDistance=blockedUntil=0
    clearTimeout(timer)
  },passive)
  track.addEventListener('touchend',e=>{
    if(!touch||e.touches.length)return
    const p=e.changedTouches[0],dx=touch.x-p.clientX,dy=touch.y-p.clientY
    if(!touch.multi&&Math.abs(dx)>Math.max(22,Math.abs(dy)*1.25)){
      flick=Math.sign(dx)
      blockedUntil=performance.now()+400
    }
    touch=null
    afterScroll()
  },passive)
  track.addEventListener('touchcancel',()=>{touch=null;flick=0;afterScroll()},passive)
  track.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return
    automatic=false
    wheelDistance+=e.deltaX
    afterScroll()
  },passive)

  // Only a mouse needs drag-to-scroll. Keep clicks on a stationary card intact.
  track.addEventListener('dragstart',e=>e.preventDefault())
  track.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,left:track.scrollLeft,moved:false}
    automatic=false
    blockedUntil=flick=wheelDistance=0
    clearTimeout(timer)
  })
  window.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=drag.x-e.clientX
    if(!drag.moved){
      if(Math.abs(dx)<5)return
      drag.moved=true
      track.classList.add('drag')
      track.setPointerCapture(e.pointerId)
    }
    track.scrollLeft=drag.left+dx
  })
  function release(e){
    if(!drag||(e.pointerId!==undefined&&drag.id!==e.pointerId))return
    const last=drag
    drag=null
    if(!last.moved){schedule();return}
    blockedUntil=performance.now()+400
    const dx=last.x-e.clientX
    const step=e.type==='pointerup'&&Math.abs(dx)>=20?Math.sign(dx):0
    move(step)
  }
  for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,release)
  track.addEventListener('lostpointercapture',e=>{if(e.target===track)release(e)})
  track.addEventListener('click',e=>{
    if(e.detail&&performance.now()<blockedUntil)e.preventDefault()
  },true)
  toggle.onclick=()=>pause(!paused)
  section.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    pause(true)
    move(e.key==='ArrowLeft'?-1:1)
  })
  track.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))pause(true)})
  track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}})
  track.addEventListener('pointerleave',()=>{hover=false;schedule()})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(track)
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',schedule)
  return pause
}
