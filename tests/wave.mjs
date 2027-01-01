import {pose,port,crest} from '../src/wave.js'
import {ties} from '../src/content.js'
import assert from 'node:assert/strict'
for (const [w,h,xInset,yInset,xGap,yGap] of [[670,560,.04,.07,.023,.076],[354,395,.03,.06,.028,.075],[282,395,.03,.06,.028,.075],[802,490,.08,.06,.04,.08],[540,605,.03,.08,.02,.08]]) {
  const W=w*(1-2*xInset),H=h*(1-2*yInset),cw=(1-5*xGap)*W/6,rh=(1-3*yGap)*H/4
  const tiles=[[1,0],[3,0],[5,0],[2,1],[4,1],[3,2],[3,3]].map(([c,r],i)=>{
    const x=w/2+(c-3)*(cw+xGap*W)
    const y=h*yInset+rh/2+r*(rh+yGap*H)
    return {x,y,w:2*cw+xGap*W,h:rh,u:x*2/w-1,v:y/h,final:i===6}
  })
  let minGap=Infinity,outer=Infinity,minTravel=Infinity
  let peak=tiles.map(()=>0),times=tiles.map(()=>0)
  for(let n=0;n<535;n++){
    const boxes=tiles.map((a,i)=>{
      a.pose=pose(a,n/100,1)
      const p=[port(a,0,-1),port(a,1,-1),port(a,0,1),port(a,1,1)]
      const xs=p.map(x=>x[0]),ys=p.map(x=>x[1])
      const x=Math.min(...xs),X=Math.max(...xs),y=Math.min(...ys),Y=Math.max(...ys)
      outer=Math.min(outer,x,w-X,y,h-Y)
      if(peak[i]<-a.pose.dy){peak[i]=-a.pose.dy;times[i]=n/100}
      return {x,X,y,Y}
    })
    for(const [a,b] of ties)minGap=Math.min(minGap,boxes[b].y-boxes[a].Y)
    for(const [a,b] of [[0,1],[1,2],[3,4]])minGap=Math.min(minGap,boxes[b].x-boxes[a].X)
    for(const [f,t] of ties)minTravel=Math.min(minTravel,tiles[f].pose.d-tiles[t].pose.d)
  }
  console.log(w,h,'clearance',minGap.toFixed(1),'margin',outer.toFixed(1),'rise',Math.round(peak[6]),'timing',times.join(' '))
  assert(minGap>0&&outer>0&&minTravel>0)
  assert(ties.every(([a,b])=>times[a]<times[b]))
}
