import {setupReader,pager,setArticle} from './reader.js'
import {topics,stages,icon,services} from './content.js'
import {createScene} from './scene.js'
import {setupInquiry} from './contact.js'
import {setupWork} from './work.js'

const $=(sel,root=document)=>root.querySelector(sel)
const $$=(sel,root=document)=>[...root.querySelectorAll(sel)]
const listen=(sel,fn)=>$$(sel).forEach(b=>b.addEventListener('click',fn))
const two=i=>String(i).padStart(2,'0')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const modal=$('#modal')
$('#copyright-year').textContent=new Date().getFullYear()
let scene, paused=reduced.matches
for(const e of $$('i[data-icon]'))e.innerHTML=icon(e.dataset.icon,e.dataset.size)
const chooseService=setupInquiry()
const pauseWork=setupWork($('#work'),reduced)
$('.service-grid').innerHTML=services.map((d,i)=>`
  <button type="button" class="service" data-service="${i}" aria-haspopup="dialog">
    <span class="service-top">${icon(d.icon,26)} ${icon('arrow',20)}</span>
    <strong>${d.title}</strong>
    <span class="summary">${d.summary}</span>
    <span class="rate">${d.price}</span>
  </button>`).join('')

function setPause(value){
  paused=value
  pauseWork(value)
  document.body.classList.toggle('paused',value)
  const b=$('#motion')
  b.innerHTML=icon(value?'play':'pause',16)
  b.title=b.ariaLabel=value?'Resume motion':'Pause motion'
  scene?.pause(value)
}
setPause(paused)
listen('#motion',()=>setPause(!paused))
reduced.addEventListener('change',()=>setPause(reduced.matches))
// The CSS stack is visible while WebGL starts and on devices without it.
const poster=$('.poster')
poster.innerHTML='<div class="stack">'+topics.map((topic,i)=>
  `<button type="button" class="sheet sheet-${i}" aria-haspopup="dialog" tabindex="-1">${icon(topic.icon,20)}${topic.label}</button>`
).join('')+'</div>'
function usePoster(){
  $('.targets').replaceChildren()
  poster.removeAttribute('aria-hidden')
  $$('.sheet',poster).forEach((b,i)=>{
    b.tabIndex=0
    b.onclick=()=>showTopic(i)
  })
  $('.stage').setAttribute('aria-label','Select a diagram topic to read more.')
}
async function start(){
  await Promise.allSettled([document.fonts.load('600 20px "DM Sans"'),document.fonts.load('400 15px "IBM Plex Mono"')])
  try{
    scene=createScene($('.stage'),i=>showTopic(i),paused)
    scene.blocked(modal.open && mode!=='viewer')
    if(mode==='viewer'){
      scene.viewer(true)
      scene.pick(current)
      $('.viewer-tools').hidden=false
    }
  }catch(error){
    console.info('Using the static diagram on this device.',error.message)
    $('.stage').classList.add('fallback')
    usePoster()
  }
}
start()
addEventListener('pagehide',event=>{if(!event.persisted)scene?.dispose()})

const select=setupReader()
const jump=$('#jump'),nav=$('nav'),toggle=$('.mobile-toggle')
$('#chapters').innerHTML=stages.map((s,i)=>`<a href="#flow" data-chapter="${i}"><span>${two(i+1)}</span>${s}</a>`).join('')
function showChapters(open){
  jump.setAttribute('aria-expanded',open)
  $('#chapters').hidden=!open
}
function menu(open){
  toggle.setAttribute('aria-expanded',open)
  toggle.ariaLabel=open?'Close menu':'Open menu'
  toggle.innerHTML=icon(open?'close':'menu')
  nav.classList.toggle('open',open)
  if(!open)showChapters(false)
}
jump.onclick=()=>showChapters($('#chapters').hidden)
toggle.onclick=()=>menu(!nav.classList.contains('open'))
listen('[data-chapter]',e=>select(topics.findIndex(t=>t.tier===+e.currentTarget.dataset.chapter)))
document.addEventListener('click',e=>{
  // The toggle replaces its SVG. Use the original event path for taps on that icon.
  if(e.composedPath().includes(toggle))return
  if(!e.target.closest('.nav-flow'))showChapters(false)
  if(nav.classList.contains('open')&&(!e.target.closest('.header')||e.target.closest('nav a, .brand, .start')))menu(false)
  const link=e.target.closest('[data-interest]')
  if(link){
    e.preventDefault()
    const topic=link.dataset.interest
    close()
    chooseService(topic)
  }
})
window.addEventListener('resize',()=>{if(innerWidth>900 && nav.classList.contains('open'))menu(false)})
const body=$('.modal-body'),caption=$('.modal-caption'),stage=$('.stage'),home=$('.hero')
const closeButton=$('[data-close]')
let playing=false,current=0,mode='',timer=0,elapsed=0,prev=0,duration=18000
let returnTarget
function unmount(){
  stop()
  if(body.contains(stage)){
    home.insertBefore(stage,$('.scene-tools'))
    scene?.viewer(false)
    scene?.pick(-1)
    $('.chosen',poster)?.classList.remove('chosen')
    select(current)
  }
  body.replaceChildren()
  scene?.blocked(false)
}
function show(type,title,markup){
  if(!modal.open)returnTarget=document.activeElement
  unmount()
  mode=type
  modal.setAttribute('data-view',type)
  caption.textContent=title
  body.innerHTML=markup
  body.scrollTop=0
  if(!modal.open){
    document.body.classList.add('reading')
    modal.showModal()
  }
  scene?.blocked(type!=='viewer')
  closeButton.focus({preventScroll:true})
}
function close(){
  if(!modal.open)return
  unmount()
  document.body.classList.remove('reading')
  modal.close()
  mode=''
  if(returnTarget?.isConnected&&returnTarget!==document.body)returnTarget.focus({preventScroll:true})
}
closeButton.onclick=close
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
modal.addEventListener('click',e=>{if(e.target===modal)close()})
listen('[data-service]',e=>{
  const s=services[Number(e.currentTarget.dataset.service)]
  show('info',s.title,`
    <div class="info-copy">
      <div class="service-label">${icon(s.icon,21)} ${s.price}</div>
      <h2>${s.heading}</h2>
      <p>${s.text}</p>
      <ul>${s.options.map(item=>'<li>'+item+'</li>').join('')}</ul>
      <p class="note">${s.note}</p>
      <a class="primary" href="#contact" data-interest="${s.topic}">${s.topic==='Free AI audit'?'Request a free AI audit':'Ask about '+s.title.toLowerCase()} ${icon('arrow',17)}</a>
    </div>`)
})

// The guide is a timed visual reading with pause, resume and manual controls.
// Moving the existing canvas preserves the live scene and its GPU resources.
function setPlayButton(){
  const btn=$('.play-tour',body)
  if(!btn)return
  btn.innerHTML=icon(playing?'pause':'play',14)+(playing?'Pause tour':elapsed?'Resume tour':'Play tour')
  btn.setAttribute('aria-pressed',playing)
}
function stop(){
  playing=false;prev=0
  cancelAnimationFrame(timer)
  setPlayButton()
}
function run(now){
  if(!playing||!modal.open)return
  if(prev)elapsed+=Math.min(150,now-prev)
  prev=now
  if(elapsed>=duration){
    if(current<topics.length-1)loadCard(current+1)
    else{elapsed=0;stop();$('.meter b').style.transform='scaleX(1)';$('.play-tour').innerHTML=icon('restart',15)+'Replay tour';return}
  }
  $('.meter b').style.transform='scaleX('+elapsed/duration+')'
  timer=requestAnimationFrame(run)
}
function play(){
  if(playing){stop();return}
  if(current===topics.length-1&&elapsed===0)loadCard(0)
  playing=true;prev=0;setPlayButton()
  timer=requestAnimationFrame(run)
}
function loadCard(n){
  current=(n+topics.length)%topics.length
  const detail=$('.detail',body)
  setArticle(detail,current)
  scene?.pick(current)
  $$('.sheet',poster).forEach((el,i)=>el.classList.toggle('chosen',i===current))
  detail.scrollTop=0
  if(body.scrollTop>0 && innerWidth<901 && !playing)body.scrollTop=0
  elapsed=0
  duration=Math.max(13000,(topics[current].body+' '+topics[current].then).split(/\s+/).length*340)
  $('.meter b').style.transform='scaleX(0)'
  setPlayButton()
}
function showTopic(n,autoplay=false){
  if(mode==='viewer'){
    stop();loadCard(n)
    return
  }
  show('viewer','How it works',`
    <div class="viewer">
      <div class="viewer-slot"></div>
      <div class="detail">
        <div class="detail-content" aria-live="polite"></div>
        <div class="play-row">
          <button class="play-tour"></button>
          <div class="meter"><b></b></div>
        </div>
        <div class="pager">${pager()}</div>
      </div>
    </div>
    <div class="viewer-tools">
      <span>${icon('layers',18)} Drag to rotate</span>
      <label>Layer spacing <input type="range" min="0" max="100" value="0"></label>
      <button class="viewer-motion" title="Toggle motion"></button>
    </div>`)
  $('.viewer-slot').append(stage)
  scene?.viewer(true)
  if(!scene || !stage.classList.contains('live'))$('.viewer-tools').hidden=true
  const control=$('.viewer-motion')
  function sync(){
    control.innerHTML=icon(paused?'play':'pause',14)
    control.title=control.ariaLabel=paused?'Resume motion':'Pause motion'
  }
  sync()
  control.onclick=()=>{setPause(!paused);sync()}
  $('.viewer-tools input').oninput=e=>scene?.separate(Number(e.target.value)/100)
  $('.back',body).onclick=()=>{stop();loadCard(current-1)}
  $('.forward',body).onclick=()=>{stop();loadCard(current+1)}
  $('.play-tour').onclick=play
  loadCard(n)
  if(autoplay)play()
}
listen('[data-tour]',()=>showTopic(0,true))
listen('#expand',()=>showTopic(0))
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented)return
  if(e.key==='Escape'&&!modal.open){
    if(!$('#chapters').hidden){showChapters(false);jump.focus()}
    else if(nav.classList.contains('open')){menu(false);toggle.focus()}
  }
  if(mode!=='viewer'||e.target.tagName==='INPUT'||e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();stop();loadCard(e.key==='ArrowRight'?current+1:Math.max(0,current-1))
  }
})
document.addEventListener('visibilitychange',()=>{prev=0})

