import * as T from 'three'
import {cardArt,plateArt,softArt,haloArt} from './art.js'
import {topics,ties} from './content.js'

const PI=Math.PI, AX=.438, AY=.684
const sx=Math.sin(AX),cx=Math.cos(AX),sy=Math.sin(AY),cy=Math.cos(AY)
const W=866,H=760,OX=1400-W/2,OY=H/2
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const mix=(a,b,k)=>a+(b-a)*k
const V=(...a)=>new T.Vector3(...a)

// Author the rest pose in a design frame, then solve for points on different
// depth planes. The camera, the wires and the clickable surfaces share a rig.
function unproject(x,y,z){
  const px=(x-OX+sy*z)/cy
  return V(px,(OY-y+sx*(sy*px+cy*z))/cx,z)
}
const screenSlope=sx*sy/cy
function outline(w,h,r) {
  const x=w/2,y=h/2,s=new T.Shape()
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y)
  s.absarc(x-r,-y+r,r,-PI/2,0,false)
  s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2,false)
  s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI,false)
  s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5,false)
  return s
}
function faceGeometry(w,h,r) {
  const geo=new T.ShapeGeometry(outline(w,h,r),6)
  const uv=geo.attributes.uv,pos=geo.attributes.position
  for(let i=0;i<pos.count;i++)uv.setXY(i,.5+pos.getX(i)/w,.5+pos.getY(i)/h)
  return geo
}

// A narrow studio light is reflected in the rounded bevels as the rig tilts.
function edgeMaterial(type) {
  const pale=type==='card'||type==='white',red=type==='red'
  return new T.ShaderMaterial({
    uniforms:{base:{value:pale?V(.79,.795,.8):red?V(.74,.025,.106):V(.115,.116,.12)},metal:{value:pale?.27:red?.6:1}},
    vertexShader:`
      varying vec3 N;
      void main(){
        N=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 base;uniform float metal;varying vec3 N;
      void main(){
        vec3 n=normalize(N);
        vec3 r=reflect(vec3(0.,0.,-1.),n);
        float s=pow(1.-abs(r.y-.36)*.59,14.)*.64 + pow(max(0.,1.-abs(r.x+.36)),16.)*.38;
        float rim=pow(1.-abs(n.z),4.);
        vec3 c=base*(.85+.3*n.y-.08*n.x)+metal*(s+.25*rim);
        gl_FragColor=vec4(c,1.);
      }`
  })
}
function surfaceTexture(map,opacity,card){
  const m=new T.MeshBasicMaterial({map,transparent:opacity<1,opacity,depthWrite:opacity>=1})
  if(!card) {
    m.onBeforeCompile=(shader)=>{
      shader.vertexShader='varying vec3 panelPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      panelPos = vec3(position.xy/780.,normalMatrix[2][0]);`)
      shader.fragmentShader='varying vec3 panelPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float d=abs(panelPos.x+.68*panelPos.y+panelPos.z+.3);
      diffuseColor.rgb+=vec3(.032,.032,.034)*pow(max(0.,1.-d),4.);`)
    }
  }
  return m
}

const SEG=60
function conduit(group,id){
  // A view-facing strip follows a cubic in 3D. A single pass draws a luminous
  // core, the blurred falloff, and a small moving front on every connection.
  const p=new T.BufferAttribute(new Float32Array((SEG+1)*6),3)
  const other=new T.BufferAttribute(new Float32Array((SEG+1)*6),3)
  const geo=new T.BufferGeometry(),uv=[],ids=[]
  for(let i=0;i<=SEG;i++){
    uv.push(i/SEG,-1,i/SEG,1)
    const j=2*i
    if(i)ids.push(j-2,j-1,j,j,j-1,j+1)
  }
  geo.setAttribute('position',p);geo.setAttribute('tangent3',other)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids)
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{time:{value:0},emphasis:{value:0},phase:{value:[0,.13,.24,.39,.5,.58,.8][id]}},
    vertexShader:`
      attribute vec3 tangent3;
      varying vec2 st;
      void main(){
        st=uv;
        vec4 pos=modelViewMatrix*vec4(position,1.);
        vec2 d=normalize(mat3(modelViewMatrix)*tangent3).xy;
        pos.xy+=normalize(vec2(d.y,-d.x))*uv.y*12.;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      uniform float time,emphasis,phase;varying vec2 st;
      void main(){
        float x=abs(st.y);
        float f=fract((time*.275-phase)*1.85);
        float wave=1.-smoothstep(0.,.35,abs(f*1.5-st.x));
        float a=1.-smoothstep(.059,.158,x);
        float fringe=exp(-x*5.25)*(.44+emphasis*.5+wave*.9);
        float d=1.-smoothstep(.006,.06,abs(f*1.5-st.x)*.93+x*.16);
        vec3 c=mix(vec3(.81,.012,.128),vec3(1.,.118,.239),a+wave*.52);
        c+=vec3(.22,.91,.84)*d;
        gl_FragColor=vec4(c,min(1.,a+fringe)*(1.+emphasis*.2));
      }`
  })
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=6
  group.add(mesh)
  const path=new T.CubicBezierCurve3(),tmp=V()
  return (a,b,dirA,dirB,t,k)=>{
    path.v0.copy(a);path.v1.copy(a).add(dirA)
    path.v2.copy(b).add(dirB);path.v3.copy(b)
    for(let i=0;i<=SEG;i++) {
      path.getPoint(i/SEG,tmp)
      p.setXYZ(i*2,tmp.x,tmp.y,tmp.z);p.setXYZ(i*2+1,tmp.x,tmp.y,tmp.z)
    }
    for(let i=0;i<=SEG;i++){
      const j=Math.min(i+1,SEG)*2,q=Math.max(0,i-1)*2
      const x=p.getX(j)-p.getX(q),y=p.getY(j)-p.getY(q),z=p.getZ(j)-p.getZ(q)
      other.setXYZ(i*2,x,y,z);other.setXYZ(i*2+1,x,y,z)
    }
    p.needsUpdate=other.needsUpdate=true
    mat.uniforms.time.value=t;mat.uniforms.emphasis.value=k
  }
}

export function createScene(host,open,paused){
  const canvas=host.querySelector('canvas')
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
  renderer.setClearColor(0,0)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,1,5000)
  camera.position.z=2300
  const compact=matchMedia('(max-width: 800px)').matches
  const root=new T.Group()
  const panels=[],cards=[],links=[]
  scene.add(root)
  root.rotation.set(AX,-AY,0)
  const meshes=new Map(),materials=new Map()
  const keep=(cache,id,fn)=>{if(!cache.has(id))cache.set(id,fn());return cache.get(id)}
  const black=softArt('#000000'),crimson=softArt('#e70026'),shine=haloArt()
  const quad=new T.PlaneGeometry(1,1)
  function soft(parent,map,x,y,z,w,h,strength,order,color){
    const m=new T.MeshBasicMaterial({map,color:color||0xffffff,depthWrite:false,transparent:true,opacity:strength})
    const mesh=new T.Mesh(quad,m)
    mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.renderOrder=order
    parent.add(mesh)
    return mesh
  }
  function panel(type,x,y,pw,ph,z,thick,rad,options={}){
    const {id=-1,opacity=1,glow=0,shadow=.74,drift=1}=options
    const card=id>=0,w=pw/cy,h=ph/cx
    const center=unproject(x,y,z)
    const el=new T.Group()
    el.position.copy(center);root.add(el)
    const bevel=card?1.55:Math.min(thick*.22,2),depth=thick-bevel*2
    const body=keep(meshes,[w,h,rad,thick].join('/'),()=>{
      const g=new T.ExtrudeGeometry(outline(w-bevel*2,h-bevel*2,rad-bevel),{
        curveSegments:4,steps:1,depth,bevelEnabled:true,bevelSegments:3,bevelSize:bevel,bevelThickness:bevel
      })
      g.translate(0,0,-depth-bevel)
      // Only the bevel and side walls are visible within the permitted
      // orbit. Draw them together. The printed face is a separate layer.
      const sides=g.groups.find(group=>group.materialIndex===1)
      g.setDrawRange(sides.start,sides.count)
      g.clearGroups()
      return g
    })
    const edge=keep(materials,type,()=>edgeMaterial(type))
    const side=new T.Mesh(body,edge)
    el.add(side)
    const paper=card?cardArt(w,h,id,compact):plateArt(w,h,type,compact)
    const face=new T.Mesh(faceGeometry(w-bevel*1.25,h-bevel*1.25,rad-bevel*.58),surfaceTexture(paper,opacity,card))
    face.position.z=.07;face.renderOrder=opacity===1?0:2
    el.add(face)
    const blur=soft(el,black,3,-17,-thick-14,w*(card?1.55:1.38),h*(card?1.97:1.5),shadow,card?4:1)
    const light=(glow||card)?soft(el,crimson,10,-7,-thick-4,w*1.56,h*1.89,glow,5):null
    const p={el,w,h,face,center,blur,light,id,glow,shadow,drift,hover:0,phase:panels.length*2.67}
    panels.push(p)
    if(card)cards.push(p)
    return p
  }
  function sheet(kind,left,top,pw,ph,z,depth,opts={}){
    return panel(kind,left+pw/2,top+ph/2+pw/2*screenSlope,pw,ph,z,depth,9,opts)
  }
  // Rear tabs, graphite backplane, inset data window and lower front sheets.
  sheet('smoke',1214,84,317,657,-214,7,{opacity:.57,shadow:.24})
  sheet('red',1119,70,151,417,-156,8,{opacity:.95,shadow:.22,glow:.075})
  sheet('black',960,60,594,760,-104,12,{shadow:.29,drift:.4})
  sheet('red',822,94,155,240,-22,6,{glow:.12,shadow:.3,drift:1.4})
  sheet('glass',1210,260,334,214,-2,6,{opacity:.85,shadow:1})
  sheet('graphite',810,253,378,696,28,11,{shadow:.88,drift:.57})
  sheet('red',797,491,270,345,62,9,{glow:.44,drift:1.15})
  sheet('black',778,444,322,167,114,9,{shadow:.83})
  sheet('graphite',866,568,566,430,125,11,{drift:.49})
  sheet('red',1137,519,248,153,146,7,{glow:.64})
  sheet('glass',805,677,177,162,181,7,{shadow:.68,opacity:.92})
  sheet('red',747,717,125,83,207,7,{glow:.3})

  // Every white tile is an independent solid. Tiers share the original 3-2-1-1 structure.
  panel('card',838,177,195,158,160,7,10,{id:0,glow:.085,shadow:.32})
  panel('card',1052,203,171,81,89,6,8,{id:1})
  panel('card',1059,321,171,81,100,6,8,{id:2})
  panel('card',944,426,171,81,181,6,8,{id:3})
  panel('card',1169,468,181,81,179,6,8,{id:4,glow:.58})
  panel('card',1040,570,186,81,240,6,8,{id:5})
  panel('card',1251,644,180,81,274,6,8,{id:6,glow:.43})

  // The white center, red ring and soft halo share a reusable texture.
  const portInk=new T.MeshBasicMaterial({map:shine,transparent:true,depthWrite:false})
  function port(card,pos) {
    const ring=new T.Mesh(quad,portInk)
    ring.position.set(card.w*pos[0]/2,card.h*pos[1]/2,1)
    ring.renderOrder=7
    card.el.add(ring)
    return {ring,world:V()}
  }
  const anchors=[
    [[.25,-1],[-.48,1],[0,-106,8],[-28,102,0]],
    [[-1,-.21],[.31,1],[-47,0,5],[-17,110,0]],
    [[1,-.18],[.44,1],[94,0,0],[15,133,0]],
    [[.2,-1],[-.4,1],[0,-68,3],[0,66,0]],
    [[-.3,-1],[-.45,1],[0,-76,20],[-16,64,0]],
    [[-.07,-1],[.54,1],[0,-70,10],[0,54,0]],
    [[1,0],[-1,0],[38,0,6],[-38,0,2]]
  ]
  for(const [i,[source,end]] of ties.entries()){
    const [a,b,c,d]=anchors[i]
    links.push({source,end,a:port(cards[source],a),b:port(cards[end],b),from:V(...c),to:V(...d),paint:conduit(root,i)})
  }
  const overlay=host.querySelector('.targets')
  const aborter=new AbortController(),signal=aborter.signal
  const on=(el,ev,handler,opts={})=>el.addEventListener(ev,handler,{...opts,signal})
  let id=-1,focus=-1,drag=null,block=false,blockedUntil=0,frameId=0
  let mx=0,my=0,mX=0,mY=0,dx=0,dy=0,dX=0,dY=0
  let shown=false,freeze=paused,lost=false,time=.7,last=0,settling=0,destroyed=false
  let selected=-1,wide=false,spread=0,spreadTo=0,appear=freeze?1:0
  let width=0,height=0,density=1,quality=1,slow=0,stats=0
  const screen=V()
  for(const c of cards) {
    const hit=document.createElement('button')
    hit.type='button';hit.className='target'
    hit.ariaLabel='Read about '+topics[c.id].label.toLowerCase()
    hit.setAttribute('aria-haspopup','dialog')
    overlay.append(hit)
    c.hit=hit
    c.corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>V(c.w*x/2,c.h*y/2,0))
    on(hit,'pointerenter',e=>{if(e.pointerType!=='touch'&&!drag){id=c.id;wake()}})
    on(hit,'pointerleave',()=>{if(id===c.id){id=-1;wake()}})
    on(hit,'focus',()=>{if(hit.matches(':focus-visible')){focus=c.id;wake()}})
    on(hit,'blur',()=>{focus=-1;wake()})
    on(hit,'click',e=>{
      if(e.detail && performance.now()<blockedUntil)return
      id=-1;open(c.id)
    })
  }
  function size(){
    const box=host.getBoundingClientRect()
    width=box.width;height=box.height
    if(!height||!width)return
    const small=width/height<1.04 || width<570
    const scale=wide?Math.min(width/800,height/784):small?Math.min(width/712,height/753):Math.min(width/840,height/765)
    const midX=wide?57:small?51:18,midY=wide?0:small?-3:4
    camera.left=midX-width/scale*.5;camera.right=midX+width/scale*.5
    camera.top=midY+height/scale*.5;camera.bottom=midY-height/scale*.5
    camera.updateProjectionMatrix()
    density=Math.min(Math.max(devicePixelRatio,1.55),compact?2.25:1.85,Math.sqrt(2150000/(width*height)))
    renderer.setPixelRatio(quality*density)
    renderer.setSize(width,height,false)
    wake()
  }
  function placeHit(c){
    // Raster and keyboard targets use identical world transforms, including
    // lift during hover. A 2D affine transform is exact for this ortho camera.
    const pts=c.corners.map(pt=>{
      screen.copy(pt).applyMatrix4(c.el.matrixWorld).project(camera)
      return [(screen.x+1)*width/2,(1-screen.y)*height/2]
    })
    const [a,b,,d]=pts
    c.hit.style.transform='matrix('+[(b[0]-a[0])/100,(b[1]-a[1])/100,(d[0]-a[0])/100,(d[1]-a[1])/100,a[0],a[1]].map(x=>x.toFixed(4)).join(',')+')'
  }
  function render(dt){
    const emphasis=focus>=0?focus:id>=0?id:selected
    const dragRate=drag?1:1-Math.exp(-dt*6.4)
    const blend=1-Math.exp(-dt*6)
    mx=mix(mx,mX,blend);my=mix(my,mY,blend)
    dx=mix(dx,dX,dragRate);dy=mix(dy,dY,dragRate)
    if(!freeze) time+=dt
    appear=freeze?1:Math.min(1,appear+dt*.8)
    const opening=(1-appear)**3
    spread=mix(spread,spreadTo,1-Math.exp(-dt*10))
    root.rotation.set(AX+Math.cos(time*.57)*.011-my*.054+dy+opening*.041,-AY+Math.sin(time*.46)*.016+mx*.118+dx+opening*.065+spread*.052,0)
    root.position.y=Math.sin(time*.72)*4.1+my*4+opening*16
    root.position.x=mx*4+opening*20
    for(const p of panels){
      const {el,center,drift,phase,light,blur}=p
      const k=p.hover=mix(p.hover,emphasis===p.id&&emphasis>=0?1:0,freeze?1:1-Math.exp(-dt*11))
      const lift=freeze?0:k
      const faded=selected>=0&&p.id>=0&&p.id!==emphasis
      const brightness=mix(p.face.material.color.r,faded?.57:1,blend)
      p.face.material.color.setScalar(brightness)
      const extra=(center.z-62)*(.86*spread+.24*opening)
      el.position.copy(center)
      el.position.y+=Math.sin(time*.94+phase)*5.6*drift+lift*9+extra*.34+opening*8*Math.cos(phase)
      el.position.z+=Math.sin(time*.82+phase)*6.3*drift+lift*38+extra
      el.position.x+=lift*19+extra*.23
      el.rotation.y=lift*.29
      el.rotation.x=lift*-.18
      el.scale.setScalar(1+lift*.065)
      if(light)light.material.opacity=mix(p.glow,p.id===0?.42:.77,k)
      blur.material.opacity=mix(p.shadow,1,k)
      blur.position.y=-17-k*12
    }
    root.updateMatrixWorld(true);camera.updateMatrixWorld()
    for(const c of cards)placeHit(c)
    for(const l of links){
      const {a,b,source,end,from,to}=l, intensity=Math.max(cards[source].hover,cards[end].hover)
      a.world.copy(a.ring.position).applyMatrix4(cards[source].el.matrix)
      b.world.copy(b.ring.position).applyMatrix4(cards[end].el.matrix)
      l.paint(a.world,b.world,from,to,time,intensity)
      const radius=34+intensity*5
      a.ring.scale.set(radius,radius,1)
      b.ring.scale.set(radius,radius,1)
    }
    renderer.render(scene,camera)
    if(!host.classList.contains('live'))host.classList.add('live')
  }

  function tick(now){
    frameId=0
    if(!shown||lost||destroyed||block||document.hidden)return
    const elapsed=last?(now-last)/1000:.0167
    last=now
    render(clamp(elapsed,.001,.05))
    if(++stats>16 && elapsed>.029 && elapsed<.15 && !freeze)slow++
    if(stats>=90){
      if(slow>48&&quality>.7){quality*=.82;size()}
      stats=0;slow=0
    }
    if(!frameId&&(!freeze||now<settling))frameId=requestAnimationFrame(tick)
    else last=0
  }
  function wake(){
    settling=performance.now()+920
    if(!frameId&&shown&&!lost&&!block&&!destroyed&&!document.hidden) frameId=requestAnimationFrame(tick)
  }
  const hero=document.querySelector('.hero')
  function steer(e){
    if(drag && drag.pointerId===e.pointerId){
      if(!drag.live && Math.abs(e.clientX-drag.x)>5){
        drag.live=true;id=-1;host.classList.add('dragging')
        host.setPointerCapture(e.pointerId)
      }
      if(drag.live){
        dX=clamp((e.clientX-drag.x)/width,-.44,.44)*1.15
        dY=clamp((e.clientY-drag.y)/height,-.32,.32)*.55
        wake();return
      }
    }
    if(e.pointerType==='touch'||freeze)return
    const box=host.getBoundingClientRect()
    mX=clamp((e.clientX-box.left)/box.width*2-1,-1,1)
    mY=clamp((e.clientY-box.top)/box.height*2-1,-1,1)
    wake()
  }
  on(hero,'pointermove',steer,{passive:true})
  on(host,'pointermove',e=>{if(wide)steer(e)},{passive:true})
  const reset=()=>{mX=mY=0;id=-1;wake()}
  on(hero,'pointerleave',reset)
  on(host,'pointerleave',()=>{if(wide)reset()})
  on(host,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,pointerId:e.pointerId,live:false}
  })
  function end(e){
    if(!drag||e.pointerId!==undefined&&drag.pointerId!==e.pointerId)return
    if(drag.live)blockedUntil=performance.now()+320
    drag=null;dX=dY=0;host.classList.remove('dragging');wake()
  }
  for(const event of ['pointerup','pointercancel','blur'])on(window,event,end)
  on(host,'lostpointercapture',end)
  on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;host.classList.remove('live')})
  on(canvas,'webglcontextrestored',()=>{lost=false;last=0;wake()})
  on(document,'visibilitychange',()=>{last=0;wake()})
  const resize=new ResizeObserver(size)
  const view=new IntersectionObserver(entries=>{shown=entries[0].isIntersecting;last=0;wake()})
  resize.observe(host);view.observe(host);size()
  render(.016)
  return {
    viewer(flag){
      wide=flag;id=focus=selected=-1
      mX=mY=dX=dY=spreadTo=spread=0
      size();last=0;wake()
    },
    pick(i){selected=i;id=focus=-1;wake()},
    separate(k){spreadTo=k;wake()},
    pause(flag){freeze=flag;if(flag){mX=mY=0}wake()},
    blocked(flag){block=flag;last=0;wake()},
    dispose(){
      destroyed=true;aborter.abort();resize.disconnect();view.disconnect()
      cancelAnimationFrame(frameId)
      const items=new Set()
      scene.traverse(o=>{
        if(o.geometry)items.add(o.geometry)
        if(o.material)for(const m of [o.material].flat()){items.add(m);if(m.map)items.add(m.map)}
      })
      items.forEach(i=>i.dispose());renderer.dispose();overlay.replaceChildren()
    }
  }
}
