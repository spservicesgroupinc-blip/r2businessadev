import {icon} from './content.js'

export function setupWork(section,reduced){
  const get=selector=>section.querySelector(selector)
  const track=get('.clients'),slides=[...track.querySelectorAll('a')]
  const total=slides.length
  const toggle=get('[data-auto]'),count=get('.work-count'),status=get('.work-status')
  const two=n=>String(n).padStart(2,'0')
  const wrap=n=>((n%total)+total)%total
  let index=0,position=0,destination=0,frame=0,timer=0,drag=null,ignoreClickUntil=0
  let visible=false,hover=false,paused=true

  // Wrap each project on the far side of the viewport, keeping a single real link per site.
  function paint(value){
    position=value
    slides.forEach((slide,i)=>{
      const offset=wrap(i-value+total/2)-total/2
      const size=1-Math.min(1,Math.abs(offset))*.07
      slide.style.transform='translate3d('+offset*100+'%,0,0) scale('+size+')'
    })
  }
  function update(){
    slides.forEach((slide,i)=>{
      slide.tabIndex=i===index?0:-1
      if(i===index)slide.setAttribute('aria-current','true')
      else slide.removeAttribute('aria-current')
    })
    get('[data-current]').textContent=two(index+1)
    count.style.setProperty('--progress',(index+1)/total)
  }
  function schedule(){
    clearTimeout(timer)
    if(visible&&!paused&&!hover&&!drag&&!document.hidden&&!document.body.classList.contains('reading')){
      timer=setTimeout(()=>move(1,false),4200)
    }
  }
  function pause(value){
    paused=value
    toggle.innerHTML=icon(paused?'play':'pause',15)
    toggle.title=paused?'Play slideshow':'Pause slideshow'
    toggle.setAttribute('aria-label',toggle.title)
    schedule()
  }
  function move(delta,manual=true){
    cancelAnimationFrame(frame)
    const start=position
    destination+=delta
    const finish=destination
    index=wrap(finish)
    update()
    if(manual)status.textContent=slides[index].textContent.trim()+', '+(index+1)+' of '+total
    const began=performance.now()
    function step(now){
      const t=reduced.matches?1:Math.min(1,Math.max(0,(now-began)/480))
      paint(start+(finish-start)*(1-(1-t)**3))
      if(t<1)frame=requestAnimationFrame(step)
      else paint(finish)
    }
    step(began)
    schedule()
  }
  track.classList.add('sliding')
  slides.forEach(slide=>{slide.draggable=false})
  get('[data-count]').textContent=two(total)
  get('.work-controls').hidden=false
  paint(0)
  update()
  get('[data-prev]').onclick=()=>move(-1)
  get('[data-next]').onclick=()=>move(1)
  toggle.onclick=()=>pause(!paused)
  section.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    pause(true)
    move(e.key==='ArrowLeft'?-1:1)
    if(track.contains(e.target))slides[index].focus({preventScroll:true})
  })
  track.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))pause(true)})
  track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}})
  track.addEventListener('pointerleave',()=>{hover=false;schedule()})
  track.addEventListener('dragstart',e=>e.preventDefault())
  track.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    ignoreClickUntil=0
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:slides[0].offsetWidth,offset:0,active:false}
    schedule()
  })
  track.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=drag.x-e.clientX
    if(!drag.active){
      if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(drag.y-e.clientY))return
      drag.active=true
      drag.start=position
      cancelAnimationFrame(frame)
      track.setPointerCapture(e.pointerId)
      track.classList.add('drag')
    }
    drag.offset=Math.max(-1,Math.min(1,dx/drag.width))
    paint(drag.start+drag.offset)
  })
  function release(e){
    if(!drag||(e.pointerId!==undefined&&drag.id!==e.pointerId))return
    const last=drag
    drag=null
    if(!last.active){schedule();return}
    track.classList.remove('drag')
    ignoreClickUntil=performance.now()+400
    const commit=e.type==='pointerup'&&Math.abs(last.offset*last.width)>=Math.min(48,last.width*.16)
    const target=Math.round(last.start)+(commit?Math.sign(last.offset):0)
    move(target-destination)
  }
  for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,release)
  track.addEventListener('lostpointercapture',e=>{if(e.target===track)release(e)})
  track.addEventListener('click',e=>{
    if(e.detail&&performance.now()<ignoreClickUntil)e.preventDefault()
  },true)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    schedule()
  }).observe(track)
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',schedule)
  return pause
}
