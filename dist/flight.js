// Fireflies are local to a block. Only the visible part of a street is simulated.
function startFlightGame(bird, onScore) {
 const flight = {
  height:0, vy:0, vx:0, held:false, score:0, best:0,
  trail:[], particles:[], bugs:[], ripple:0, flash:0, squish:0,
  hat:'', seal:false, companionX:0, sparkle:0
 }
 const caught = new Set()
 let lastCatch=null
 const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 try {flight.best=Math.min(99999,Math.max(0,Number(localStorage.getItem('doot-flight'))||0))} catch {}
 function burst(x,y,count,big=false){
  for(let i=0;i<(reduced?3:count);i++){
   const a=i*Math.PI*2/count,speed=(big?85:34)+Math.random()*26
   flight.particles.push({x,y,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed-29,
    life:big?1:.58,color:['#fffcdc','#ffe253','#62e8e2','#ffa4ab'][i%4]})
  }
 }
 function reset(){
  Object.assign(flight,{height:0,vy:0,vx:0,held:false,score:0,ripple:0,flash:0,squish:0,
   companionX:bird.x-26*bird.dir,sparkle:0})
  flight.trail=[];flight.particles=[];flight.bugs=[]
  caught.clear();lastCatch=null
 }
 function flap(){
  if(!flight.height){
   flight.score=0
   flight.vx=bird.dir*92
   burst(bird.x,276,9)
   onScore()
  }
  flight.held=true
  flight.vy=flight.height>135?68:245
  flight.height=Math.max(1,flight.height)
  flight.squish=0
 }
 function tick(dt,t,d,camera,width,span){
  const f=flight
  f.ripple=Math.max(0,f.ripple-dt)
  f.flash=Math.max(0,f.flash-dt)
  f.squish=Math.max(0,f.squish-dt)
  f.sparkle=Math.max(0,f.sparkle-dt)
  if(f.height){
   const speed=d?d*148:bird.dir*87
   f.vx+=(speed-f.vx)*(1-Math.exp(-dt*10))
   bird.x+=f.vx*dt
   f.vy=Math.max(-175,f.vy-(f.held?155:340)*dt)
   if(f.held&&f.vy<0)f.vy=140
   f.height=Math.min(176,f.height+f.vy*dt)
   if(f.height>=176)f.vy=0
   if(f.height<=0){
    f.height=0
    f.squish=.2
    f.ripple=.55
    f.landX=bird.x
    burst(bird.x,276,13)
    if(f.score)onScore('land')
    caught.clear();lastCatch=null
   }
  }
  if(!reduced&&f.height)f.trail.push({x:bird.x-11*bird.dir,y:266-f.height,life:.4})
  f.trail=f.trail.filter(p=>(p.life-=dt)>0)
  for(const p of f.particles){p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=105*dt;p.life-=dt}
  f.particles=f.particles.filter(p=>p.life>0)
  f.companionX+=(bird.x-28*bird.dir-f.companionX)*(1-Math.exp(-dt*5))
  f.bugs=[]
  const half=width/2+36
  for(let i=Math.floor((camera-half+240)/480);i<=Math.floor((camera+half+240)/480);i++){
   const block=((i%(span/480))+span/480)%(span/480)
   for(const [j,offset] of [-153,12,153].entries()){
    const id=block*3+j
    if(caught.has(id)||lastCatch===id)continue
    const x=i*480+offset+Math.sin(t*1.6+id)*5
    if(Math.abs(x-camera)>half)continue
    const y=[117,185,112,169,102,146,106,162,117][id%9]+Math.sin(t*2.6+id)*5
    if(f.height&&Math.hypot(bird.x-x,262-f.height-y)<28){
     lastCatch=id;caught.add(id);f.score++;f.flash=.42
     const win=f.score%5===0
     burst(x,y,win?42:14,win)
     if(win)f.sparkle=1
     if(f.score>f.best){
      f.best=f.score
      try{localStorage.setItem('doot-flight',String(f.best))}catch{}
     }
     onScore(win?'win':'catch')
    }else f.bugs.push({x,y})
   }
  }
  // On short streets, a completed lap refreshes the swarm ahead of the bird.
  if(caught.size===span/160){
   caught.clear()
  }
 }
 return {state:flight,tick,flap,reset,burst}
}
