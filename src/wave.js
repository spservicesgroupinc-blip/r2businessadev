// Sample one moving surface for the water, the cards and their projected ports.
const PERIOD = 5.35
const focal = 810
const square = x => x*x
const pulse = x => Math.exp(-square(x))
const clamp = x => Math.max(0,Math.min(1,x))

export function crest(time,u){
  return (time-.47)/3.82 + .060*Math.cos(3.8*u+.94*time)+.021*Math.sin(4.4*u-time*1.24)
}
function elevation(d){
  return pulse(d/.111) - .27*pulse((d-.146)/.071) + .12*pulse((d-.24)/.085)
}

export function pose(tile,time,strength){
  const {u,v}=tile
  const d=crest(time,u)-v
  const h=elevation(d)*strength
  const pitch=(elevation(d-.055)-elevation(d+.055))*.29*strength
  const roll=(elevation(crest(time,u-.19)-v)-elevation(crest(time,u+.19)-v))*.20*strength
  const rise=Math.min(22,tile.h*.215)*(tile.final?1.12:1)
  return {d,h,pitch,roll,dy:-rise*h,z:34*h}
}

// Match CSS perspective, translate3d, rotateX and rotateY in right-to-left order.
export function port(tile,across,vertical){
  const {pitch,roll,dy,z}=tile.pose
  const x=tile.w*(across-.5),y=tile.h*.5*vertical
  const depth=-x*Math.sin(roll)
  const k=focal/(focal-z-y*Math.sin(pitch)-depth*Math.cos(pitch))
  return [tile.x+k*x*Math.cos(roll),tile.y+k*(dy+y*Math.cos(pitch)-depth*Math.sin(pitch))]
}

function water(ctx,w,h,t,last){
  // Soft banks of reflected light on the front and back of the moving ridge.
  const points=[]
  for(let i=0;i<=44;i++)points.push(crest(t,i/22-1)*h)
  ctx.clearRect(0,0,w,h)
  ctx.globalAlpha=clamp(Math.min(t,PERIOD-t)/.25)
  ctx.lineJoin='round'
  function contour(delta,thickness,color){
    ctx.beginPath()
    points.forEach((p,i)=>ctx.lineTo(w*i/44,p+delta*h))
    ctx.lineWidth=thickness;ctx.strokeStyle=color;ctx.stroke()
  }
  for(let i=10;i>=1;i--){
    contour(.064,i*h*.018,'rgba(50,61,72,.019)')
    contour(-.016,i*h*.021,'rgba(255,255,255,.125)')
    contour(-.109,i*h*.011,'rgba(79,97,106,.012)')
  }
  contour(.019,2,'#ffffffdc')
  contour(.028,1.2,'#c41e3a55')
  contour(-.09,1.3,'#ffffffbf')
  contour(-.159,1,'#ffffffab')
  // Two spreading ripples as the crest reaches Societal costs.
  for(const delay of [0,.065]){
    const progress=clamp((last.pose.d+.015-delay)/.30)
    if(!progress||progress===1)continue
    const r=Math.sqrt(progress)
    ctx.beginPath()
    ctx.ellipse(last.x,last.y,last.w*(.43+.85*r),last.h*(.34+.84*r),0,0,Math.PI*2)
    ctx.lineWidth=6*(1-progress)+1
    ctx.strokeStyle='rgba(255,255,255,'+(1-progress)+')'
    ctx.stroke()
    ctx.lineWidth=1.6
    ctx.strokeStyle='rgba(206,15,48,'+.66*(1-progress)+')'
    ctx.stroke()
  }
}

export function animateFlow(graph,buttons,ties){
  const nodes=graph.querySelector('.nodes'),svg=graph.querySelector('.connections')
  const surface=document.createElement('canvas')
  surface.className='water';surface.setAttribute('aria-hidden','true')
  graph.prepend(surface)
  const ctx=surface.getContext('2d')
  svg.innerHTML=ties.map(()=>`<g><path/><path class="trail" pathLength="100"/>
    <circle r="3.5"/><circle r="3.5"/><circle class="drop" r="4.2"/></g>`).join('')
  let tiles=[],w=0,h=0,frame=0,visible=false,previous=0,time=.3
  const stopped=()=>document.body.matches('.paused,.reading')
  function tick(now){
    frame=0
    if(!visible||stopped()||document.hidden||!tiles.length)return
    if(previous)time=(time+Math.min(.05,(now-previous)/1000))%PERIOD
    previous=now
    paint(1)
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame);frame=previous=0
    if(stopped())paint(0)
    else if(visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  function measure(){
    w=graph.clientWidth;h=graph.clientHeight
    if(!w||!h)return
    const ratio=Math.min(1.6,window.devicePixelRatio)
    surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    tiles=buttons.map((el,i)=>{
      const x=nodes.offsetLeft+el.offsetLeft+el.offsetWidth/2
      const y=nodes.offsetTop+el.offsetTop+el.offsetHeight/2
      return {el,x,y,w:el.offsetWidth,h:el.offsetHeight,u:x*2/w-1,v:y/h,final:i===buttons.length-1}
    })
    paint(stopped()?0:1)
    sync()
  }
  function paint(strength){
    if(!tiles.length)return
    for(const tile of tiles){
      const p=tile.pose=pose(tile,time,strength)
      const style=tile.el.style
      style.transform=`perspective(${focal}px) translate3d(0,${p.dy}px,${p.z}px) rotateX(${p.pitch}rad) rotateY(${p.roll}rad)`
      style.setProperty('--swell',clamp(p.h).toFixed(3))
      style.setProperty('--shine',Math.round(110-230*p.pitch)+'deg')
    }
    if(strength)water(ctx,w,h,time,tiles.at(-1))
    else ctx.clearRect(0,0,w,h)
    ties.forEach(([f,t],j)=>{
      const a=tiles[f],b=tiles[t]
      const [x,y]=port(a,f===1?(t===3?.32:.68):.5,1)
      const [x2,y2]=port(b,t===6?.5:(j%2?.66:.34),-1)
      const half=(y2-y)*.57
      const path='M'+x+','+y+' C'+x+','+(y+half)+' '+x2+','+(y2-half)+' '+x2+','+y2
      const [line,trail,start,end,drop]=svg.children[j].children
      line.setAttribute('d',path);trail.setAttribute('d',path)
      start.setAttribute('cx',x);start.setAttribute('cy',y)
      end.setAttribute('cx',x2);end.setAttribute('cy',y2)
      // Follow the cubic from one crest to the next, even on the curved branches.
      const k=clamp(a.pose.d/Math.max(.001,a.pose.d-b.pose.d))
      const u=1-k
      const light=strength*Math.sin(k*Math.PI)
      const s=k*k*(3-2*k)
      drop.setAttribute('cx',x+(x2-x)*s)
      drop.setAttribute('cy',y+(y2-y)*s+3*half*k*u*(u-k))
      drop.style.opacity=trail.style.opacity=String(Math.min(1,light*2.4))
      trail.style.strokeDashoffset=String(34-k*100)
    })
  }
  measure()
  new ResizeObserver(measure).observe(graph)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(graph)
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',sync)
}
