import {CanvasTexture, SRGBColorSpace} from 'three'
import {topics,drawPath} from './content.js'

const black='#161616',red='#c41e3a'
const font='"DM Sans",Arial,sans-serif'
const mono='"IBM Plex Mono",monospace'

export function seed(n=12345){
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}

function canvas(w,h,density,draw){
  const c=document.createElement('canvas')
  c.width=Math.round(w*density);c.height=Math.round(h*density)
  const ctx=c.getContext('2d')
  ctx.scale(c.width/w,c.height/h)
  draw(ctx)
  const texture=new CanvasTexture(c)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return texture
}
function fill(ctx,x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}
function text(ctx,s,x,y,weight,size,color,face=font,tracking=0){
  ctx.fillStyle=color
  ctx.font=weight+' '+size+'px '+face
  ctx.letterSpacing=tracking+'px'
  ctx.fillText(s,x,y);ctx.letterSpacing='0px'
}
function line(ctx,x,y,x2,y2,c,w=1){
  ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()
}
function glyph(ctx,s,x,y,size,c,weight=1.8){
  ctx.save()
  ctx.translate(x,y);ctx.scale(size/24,size/24)
  ctx.lineCap='round';ctx.lineJoin='round'
  ctx.strokeStyle=c;ctx.lineWidth=weight
  ctx.stroke(new Path2D(drawPath(s)));ctx.restore()
}
function gradient(ctx,w,h,stops){
  const g=ctx.createLinearGradient(0,0,w,h)
  stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c))
  return g
}
export function cardArt(w,h,i,compact){
  const t=topics[i]
  return canvas(w,h,compact?2.3:3.2,ctx=>{
    fill(ctx,0,0,w,h,0,gradient(ctx,w,h,['#ffffff','#fdfdfc',i===6?'#fff0f2':'#f6f6f5']))
    if(!i){
      fill(ctx,19,17,43,43,9,'#fce8ec')
      glyph(ctx,t.icon,26,24,29,red,1.85)
      text(ctx,'R²',w-54,45,810,24,red,font,-1)
      text(ctx,t.label,19,96,630,compact?28:26,black,font,-1.1)
      text(ctx,'Which jobs do you',20,124,440,compact?18.5:17,'#5e5c5b',font,-.25)
      text(ctx,'want more of?',20,146,440,compact?18.5:17,'#5e5c5b',font,-.25)
    } else {
      const accent=i===6||i===4
      fill(ctx,14,15,32,32,7,accent?'#fbe4e8':'#efefed')
      glyph(ctx,t.icon,19,20,22,accent?red:'#454747')
      glyph(ctx,'arrow',w-30,17,15,'#858583',1.8)
      const labelSize=compact ? (i===6 ? 22.8 : 24.5) : 21.3
      text(ctx,t.label,15,h-15,610,labelSize,'#171818',font,-.8)
    }
    ctx.lineWidth=1.6;ctx.strokeStyle='#ffffff';ctx.strokeRect(0,0,w,h)
  })
}

// Screen-printed details on the smoked glass and anodized aluminium sheets.
export function plateArt(w,h,type,compact){
  const rand=seed(98)
  return canvas(w,h,compact?.92:1.5,ctx=>{
    const stops={
      red:['#fa4156','#df112d','#9e001c','#ca0926','#fe4357'],
      black:['#414142','#232425','#101112','#242326','#101012'],
      graphite:['#2d2e2f','#202121','#151515','#080809','#18191a'],
      glass:['#5a5b5b','#343536','#232425','#29292a'],
      smoke:['#d4d5d2','#888987','#61625f'],
      white:['#fff','#eeefef','#e7e6e4']
    }[type]
    fill(ctx,0,0,w,h,0,gradient(ctx,w,h,stops))
    if(type==='black'||type==='graphite'||type==='glass'){
      const major=type==='black'
      const col=major?'#ffffff25':'#ffffff17'
      for(let x=20;x<w;x+=18)for(let y=22;y<h;y+=18){
        fill(ctx,x,y,1.55,1.55,1,col)
      }
      for(let x=20;x<w;x+=108)for(let y=22;y<h;y+=108){
        line(ctx,x-3,y,x+4,y,col,1.15);line(ctx,x,y-3,x,y+4,col,1.15)
      }
      if(major) {
        for(let i=0;i<3;i++)fill(ctx,23+i*12,18,5.8,5.8,3,i===0?'#ff2946':'#ffffff70')
        line(ctx,20,44,w-20,44,'#ffffff20')
        for(let i=0;i<6;i++)fill(ctx,375+i*17,20,9,3,1,'#ffffff50')
        for(let j=0;j<21;j++){
          const x=25+j*20
          fill(ctx,x,52,1,j%5?4:8,1,'#ffffff30')
        }
      }
      if(type==='glass'){
        text(ctx,'R²  /  DEVELOPMENT',19,35,400,14,'#ffffffad',mono,.9)
        line(ctx,19,53,w-18,53,'#ffffff38')
        for(let j=0;j<6;j++)fill(ctx,19,83+j*13,w*(.4+rand()*.44),3,1,'#ffffff48')
        for(let j=0;j<32;j++)fill(ctx,19+j*7,205-35*rand(),3,28,1,j<16?'#f52742aa':'#e5e6e544')
      }
    }
    if(type==='red'){
      for(let x=18;x<w;x+=9)for(let y=18;y<h;y+=9)fill(ctx,x,y,1.2,1.2,1,'#ffffff42')
      line(ctx,12,12,12,h-12,'#ffffff4a')
      line(ctx,12,12,w-12,12,'#ffffff4a')
    }
    if(type==='white'){
      for(let i=0;i<6;i++)fill(ctx,14,19+i*11,w*(.54+.28*rand()),3,2,'#29292946')
    }
    // Fine grain keeps wide dark faces and reflected light from banding.
    const pixels=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height)
    for(let i=0;i<pixels.data.length;i+=4) {
      const k=(rand()-.5)*8
      pixels.data[i]+=k;pixels.data[i+1]+=k;pixels.data[i+2]+=k
    }
    ctx.putImageData(pixels,0,0)
  })
}

export function softArt(color){
  return canvas(256,192,1,ctx=>{
    ctx.shadowColor=color;ctx.shadowBlur=27;ctx.shadowOffsetX=350
    fill(ctx,-313,37,182,118,15,color)
  })
}
export function haloArt(){
  return canvas(128,128,1,ctx=>{
    const g=ctx.createRadialGradient(64,64,.5,64,64,64)
    for(const [stop,color] of [[0,'#ffffff'],[.142,'#fff6f7'],[.175,'#ff2844'],[.301,'#ec0024'],[.36,'#ff143260'],[.51,'#ef143131'],[1,'#ff082900']])g.addColorStop(stop,color)
    fill(ctx,0,0,128,128,0,g)
  })
}
