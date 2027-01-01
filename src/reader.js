import {topics,stages,icon,ties} from './content.js'
import {animateFlow} from './wave.js'
const $=(sel,root=document)=>root.querySelector(sel)
const two=i=>String(i).padStart(2,'0')
const count=topics.length

export const pager=()=>`<button type="button" class="back" aria-label="Previous step">${icon('left',19)}</button>
  <span class="position"></span>
  <button type="button" class="forward primary">Next step ${icon('right',18)}</button>`

export function setArticle(container,index) {
  const t=topics[index]
  $('.detail-content',container).innerHTML=`
    <div class="reader-top">${icon(t.icon,22)} Stage ${two(t.tier+1)} <span> / </span> ${stages[t.tier]}</div>
    <h3>${t.heading}</h3>
    <p>${t.body}</p>
    <p>${t.then}</p>
    <a href="#contact" data-interest="${t.service}" class="text-link">Ask about ${t.service.startsWith('AI')?t.service:t.service.toLowerCase()} ${icon('arrow',15)}</a>`
  $('.position',container).textContent=two(index+1)+' / '+two(count)
  $('.forward',container).innerHTML=index===count-1?`Start over ${icon('restart',17)}`:`Next step ${icon('right',18)}`
  $('.back',container).disabled=index===0
}

export function setupReader(){
  const nodes=$('.nodes'),connections=$('.connections'),detail=$('.reader .detail')
  const graph=$('.graph')
  let selected=0
  const buttons=topics.map((t,i)=>{
    const b=document.createElement('button')
    b.className='node node-'+i;b.type='button'
    b.innerHTML=icon(t.icon,24)+`<span>${t.label}</span>`
    b.addEventListener('click',()=>select(i))
    b.addEventListener('pointerenter',()=>highlight(i))
    b.addEventListener('pointerleave',()=>highlight(selected))
    b.addEventListener('focus',()=>highlight(i))
    b.addEventListener('blur',()=>highlight(selected))
    nodes.appendChild(b)
    return b
  })
  animateFlow(graph,buttons,ties)
  function highlight(i){
    ties.forEach(([f,t],j)=>connections.children[j]?.classList.toggle('hot',f===i||t===i))
  }
  function select(i){
    selected=(i+count)%count
    buttons.forEach((el,n)=>el.setAttribute('aria-pressed',n===selected))
    highlight(selected)
    setArticle(detail,selected)
  }
  $('.pager',detail).innerHTML=pager()
  $('.back',detail).onclick=()=>select(selected-1)
  $('.forward',detail).onclick=()=>select(selected+1)
  select(0)
  return select
}
