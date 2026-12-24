// All positions in the artwork use logical pixels. World x=0 is the station clock.
const streetArt = (() => {
let c, seed, w, sky, skyYear, reflection, blocks=new Map()
const ink='#110f29', edge='#211a36', R=Math.round, sin=Math.sin
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
function pick(list){return list[rand(list.length)]}
function rect(x,y,width,height,color){
 c.fillStyle=color;c.fillRect(R(x),R(y),R(width),R(height))
}
function line(x,y,u,v,color,weight=1){
 const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
 for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,weight,weight,color)
}
function oval(x,y,a,b,color){
 for(let i=-b;i<=b;i++){let r=R(a*Math.sqrt(1-i*i/(b*b)));rect(x-r,y+i,2*r+1,1,color)}
}
function grad(y,h,...colors){
 let g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 rect(x-r,y-r,r*2,r*2,g)
}
function layer(width,height,paint){
 const old=c,l=document.createElement('canvas');l.width=width;l.height=height
 c=l.getContext('2d');paint();c=old;return l
}
function twilight(){
 const colors=skyYear<2016?['#0e1b3e','#204574','#50789f','#86afbe','#ffcc9a']:
  skyYear>=2022?['#231436','#653066','#b1517b','#fc867b','#ffce7b']:
  ['#131736','#34346c','#825294','#ef818b','#ffb372']
 seed=918
 rect(0,0,w,268,grad(0,223,...colors))
 for(let j=0;j<w*.29;j++){
  let x=rand(w),y=rand(135)
  rect(x,y,1,1,pick(['#ffe5bf','#ffffff70','#d29cf2','#ffffff44']))
  if(j%18===1){rect(x-1,y,3,1,'#fff4dc');rect(x,y-2,1,5,'#fff4dc');glow(x,y,6,'#ffe0c962')}
 }
 const m=R(w*.615)
 glow(m,64,52,'#ffdeb83f')
 for(let i=-12;i<=12;i++){
  let r=R(Math.sqrt(144-i*i)),cut=6-Math.sqrt(Math.max(0,121-(i+4)**2))
  rect(m-r,64+i,Math.min(2*r+1,Math.max(0,cut+r)),1,'#ffedbb')
 }
 for(let j=0;j<28;j++){
  let x=rand(w),y=82+rand(105)
  const col=pick(['#dc789342','#62488466','#f3a1a739'])
  for(let k=0;k<12;k++)rect(x+rand(95)-50,y+rand(10),rand(55)+5,rand(4)+1,col)
 }
}
function skyline(){
 seed=43
 for(let z=0;z<3;z++){
  for(let x=-10;x<1100;){
   let a=10+rand(29),y=120+rand(68)+z*27
   let tone=pick([['#905782','#995e86','#a66788'],['#644b81','#735285','#69477a'],['#423664','#493866','#523868']][z])
   rect(x,y,a,263-y,tone)
   rect(x+2,y-5,a/2,9,tone)
   if(rand(2)){let n=rand(35);rect(x+4,y-n,1,n,tone);rect(x+4,y-n,1,1,'#ffc0a1')}
   rect(x+a-4,y,4,260-y,'#3b275025')
   for(let i=x+3;i<x+a-3;i+=4)for(let j=y+4;j<255;j+=6)
    if(!rand(3))rect(i,j,2,rand(2)+1,pick(['#ffb48b99','#f7a5b670','#ffca8980','#fce8ae']))
   x+=a-1
  }
 }
}
function tower(x,year){
 c.save();c.translate(x,0)
 rect(-19,117,38,143,'#433057');rect(-15,120,24,130,'#724367')
 for(let i=-12;i<=10;i+=8)rect(i,133,4,107,'#462e55')
 for(let y=128;y<=221;y+=23){
  rect(-20,y,40,3,'#302445');rect(-20,y,40,1,'#986486')
  for(let i=-12;i<=10;i+=8)rect(i,y+8,2,9,'#ffb369')
 }
 rect(-21,91,42,39,'#332644');rect(-18,92,36,34,'#804761')
 for(let i=0;i<31;i++){
  let a=4+R(18*(i/30)**1.6)
  rect(-a,61+i,a*2,1,'#25203f');rect(-a+2,61+i,a*.65,1,'#514375')
 }
 rect(-24,90,48,4,'#251d36');rect(-23,90,46,1,'#be7080')
 rect(-1,43,2,21,ink);rect(-4,57,8,3,edge);oval(0,44,2,2,'#ffcc79');glow(0,44,7,'#ffb044aa')
 for(let a of [-1,1]){rect(a*18-2,79,4,13,'#332542');rect(a*18,75,1,8,ink)}
 oval(0,109,16,16,'#32203e');oval(0,109,14,14,'#ff9c5c');oval(0,109,12,12,'#ffe3a1')
 glow(0,109,32,'#ffb9516b')
 for(let i=0;i<12;i++)rect(11*sin(i*Math.PI/6),109+11*Math.cos(i*Math.PI/6),1,2,'#7b3b47')
 line(0,109,-5,105,'#592d42',2);line(0,109,8*sin(year),109-8*Math.cos(year),'#592d42')
 oval(0,109,1,1,ink);c.restore()
}
function shop(left,width,h,name,kind){
 const roof=['#95385a','#1f5265','#4e447e'][kind],trim=['#ed6870','#65d5bf','#b78df5'][kind],wall=['#63304a','#2a354c','#51315a'][kind]
 c.save();c.translate(left,255-h)
 rect(0,0,width,h,ink);rect(3,2,width-6,h-3,wall)
 for(let y=3;y<h-4;y+=4)for(let x=4+rand(8);x<width-10;x+=10)
  rect(x,y,8,3,pick(['#060a222f','#e281780f','#08082119','#faccac0d']))
 rect(11,-12,width*.37,13,edge);rect(width-22,-17,12,19,edge)
 rect(width-23,-18,14,2,'#835077')
 rect(-3,-4,width+6,8,ink);rect(-2,-4,width+4,2,trim);rect(0,-2,width,3,roof)
 for(let y=11;y<h-82;y+=36) for(let x=10;x<width-18;x+=25){
  rect(x-2,y-2,19,26,ink)
  rect(x,y,15,21,rand(3)?grad(y,21,'#ed7060','#ffd890'):grad(y,21,'#252747','#634267'))
  rect(x+1,y,3,18,'#50213880');rect(x+11,y,4,18,'#50213880')
  rect(x+7,y,1,22,edge);rect(x,y+7,15,2,edge)
  rect(x-3,y+22,21,2,'#966079')
  if(rand(2)){rect(x-2,y+15,19,1,ink);for(let i=0;i<19;i+=3)rect(x+i-2,y+15,1,7,ink)}
 }
 let y=h-75
 rect(-2,y,width+4,22,ink);rect(1,y+2,width-2,16,roof)
 rect(2,y+3,width-4,13,edge)
 c.textAlign='center';c.font='bold 12px monospace'
 c.shadowColor=trim;c.shadowBlur=6;c.fillStyle=trim
 c.fillText(name,width/2,y+14);c.shadowBlur=0
 rect(4,h-48,width-8,48,ink)
 for(let x=8;x<width-14;x+=21){
  rect(x,h-45,18,33,grad(h-45,33,'#cf5650','#ffb158','#ffe274'))
  rect(x,h-20,18,1,edge);rect(x,h-36,18,1,edge)
  for(let i=0;i<8;i++){
   let a=rand(7)+2;rect(x+rand(17),h-12-a,2,a,roof)
  }
  rect(x+6,h-45,1,11,edge);oval(x+6,h-33,3,2,'#fff0a3')
  glow(x+6,h-33,14,'#ffad2990')
 }
 rect(width-33,h-47,29,47,edge);rect(width-29,h-43,21,42,roof)
 rect(width-27,h-41,17,25,grad(h-41,25,'#d26658','#ffc166'))
 rect(width-13,h-14,3,2,'#ffe295')
 for(let i=-4;i<width+4;i+=8){
  let odd=((i+4)/8)%2
  rect(i,h-56,8,11,odd?roof:trim);oval(i+3,h-46,4,3,odd?wall:roof)
  rect(i,h-55,8,2,odd?'#ffffff2e':'#fff5c474')
 }
 rect(-5,h-58,width+10,2,ink)
 for(let x=4;x<width;x+=38)glow(x,h-25,51,'#ff7a3423')
 c.restore()
}
function leaves(x,y,r){
 const colors=['#171831','#222344','#30335b','#483768','#714478']
 for(let j=0;j<50;j++){
  let a=rand(r*2)-r,b=rand(r*2)-r
  if(a*a+b*b>r*r)continue
  let k=rand(6)+3
  oval(x+a,y+b,k+2,k,colors[b<0?2:0]);oval(x+a,y+b-3,k,k-1,colors[b<0?3:1])
  for(let l=0;l<7;l++)rect(x+a+rand(k*2)-k,y+b-k+rand(4)-3,3,2,colors[b<0?4:2])
 }
}
function lamp(x){
 rect(x-2,184,4,73,ink);rect(x-4,246,8,12,ink);rect(x-5,255,10,3,ink)
 rect(x-1,195,1,51,'#744254');rect(x-6,188,12,3,ink)
 rect(x-5,173,10,16,ink);rect(x-7,171,14,3,ink)
 oval(x,171,5,4,ink);rect(x-1,163,2,6,ink)
 rect(x-3,174,7,13,'#ffad40');rect(x-2,175,4,11,'#fffad2')
 glow(x,181,34,'#ffa53899');glow(x,181,13,'#ffbb5988')
}
function lights(a,b,y,d){
 const curve=t=>y+R(sin(t*Math.PI)*d)
 for(let x=a;x<=b;x++){
  const h=curve((x-a)/(b-a))
  rect(x,h,1,1,edge)
  if((x-a+10)%18===0){
   rect(x,h,1,5,edge);oval(x,h+5,1,2,'#ffdd87');glow(x,h+5,9,'#ff982492')
  }
 }
}
function block(i,year){
 let k=(i%3+3)%3
 const key=k+':'+year
 if(blocks.has(key))return blocks.get(key)
 const art=layer(480,360,()=>{
  c.translate(240,0);seed=k*849+31
  if(!k)tower(0,year)
  if(k===1){
   // Elevated railway and signal box
   rect(-180,174,360,10,edge)
   for(let x=-170;x<=170;x+=54){
    rect(x,184,8,80,edge)
    line(x,208,x+21,184,edge,3);line(x,208,x-21,184,edge,3)
   }
   for(let x=-133;x<132;x+=67){
    rect(x,147,66,27,'#222641');rect(x+2,149,62,20,'#5b4b78')
    for(let q=4;q<60;q+=12)rect(x+q,152,10,10,'#ffd180')
    rect(x+1,165,64,2,'#e07569')
   }
  }
  if(k===2){
   for(let j=0;j<4;j++){
    const x=-114+j*66,h=105+rand(54)
    rect(x,h,3,130,'#322647');line(x,h,x-55,224,edge);line(x,h,x+46,224,edge)
    for(let s=0;s<18;s++)rect(x+3,h+s,18-s,1,'#e0666e')
   }
  }
  rect(-240,227,480,40,'#524064')
  for(let a=0;a<300;a++)rect(rand(480)-240,227+rand(20),rand(10)+1,1,pick(['#ee8584','#ffb27c','#745787','#382b57']))
  rect(-240,235,480,2,ink);rect(-240,242,480,1,ink)
  for(let a=-240;a<240;a+=12)rect(a,235,2,20,ink)
  for(let s of [-1,1]){
   const x=s*133
   rect(x-4,145,7,108,ink);line(x,217,x+s*26,180,ink,4)
   leaves(x,163,32);leaves(x+s*16,136,22);leaves(x-s*19,180,19)
   leaves(x-s*24,240,12)
   rect(s*108-1,192,2,62,ink)
  }
  shop(-243,94,year<2018?123:160,['CAFE','ARCADE','BOOKS'][k],k)
  shop(149,94,year<2015?116:136,['RECORDS','DINER','MARKET'][k],(k+1)%3)
  for(let x of [-99,99])lamp(x)
  lights(-164,-99,136,11);lights(-99,99,149,20);lights(99,164,136,11)
  for(let x of [-99,99])rect(x-1,134,2,37,ink)
  for(let x of [-53,53]){
   rect(x-17,244,34,2,ink);rect(x-17,247,34,2,ink);rect(x-18,251,36,2,ink)
   rect(x-14,253,3,4,ink);rect(x+11,253,3,4,ink)
  }
  rect(-240,255,480,37,grad(255,37,'#815573','#514065','#32294f'))
  for(let j=0;j<5;j++){
   let y=256+j*7
   rect(-240,y,480,1,'#261c425e')
   for(let x=-240+(j%2)*12;x<240;x+=24){
    rect(x,y,1,7,'#22183066');rect(x+1,y+1,23,1,'#ffb59236')
    rect(x+1,y+2,22,5,pick(['#2a173718','#ffb19215','#20072511']))
   }
  }
  for(let x of [-200,-99,99,200]){
   glow(x,255,36,'#ff9d5359')
   for(let j=0;j<33;j++)rect(x+rand(38)-19,256+rand(31),rand(10)+1,1,'#ffc57868')
  }
  rect(-240,290,480,3,'#957093');rect(-240,293,480,9,ink)
  for(let x=-240;x<240;x+=15){rect(x,293,14,5,'#383050');rect(x,290,1,3,edge)}
 })
 blocks.set(key,art)
 if(blocks.size>9)blocks.delete(blocks.keys().next().value)
 return art
}
// Character faces point right before reflection. Accessories distinguish speakers.
function bird(x,y,kind,dir,t,walking=false,scale=1,f=null){
 const [belly,wing,shade]=[
  ['#ffdc4c','#ffa428','#dd5324'],['#70dde4','#428bc9','#315199'],
  ['#f197aa','#d86988','#973465'],['#ac93ef','#8b66c7','#484199'],
  ['#e5d8bf','#a58477','#73517d'],['#8fd591','#50a58b','#357785']
 ][kind]
 c.save();c.translate(R(x),R(y));c.scale(dir*scale,scale)
 oval(0,-1,f?.height?8:13,2,'#16133488')
 if(f){
  c.translate(0,-R(f.height))
  if(f.squish){const k=sin(f.squish*Math.PI*5);c.scale(1+.14*k,1-.17*k)}
  if(f.height)c.rotate(-f.vy*.00065)
 }
 for(let i of [-1,1]){
  let off=f?.height?-3:walking?R(3*sin(t*15))*i:0
  rect(i*4+off-1,-6,2,6,ink);rect(i*4+off,-2,4,2,ink)
 }
 c.translate(0,walking?-R(Math.abs(sin(t*15))*2):R(sin(t*2+x)*.6))
 // Stepped outline, tail and cheeks
 for(let a=0;a<7;a++)rect(-15+a,-14+a,8,4,ink)
 for(let a=0;a<5;a++)rect(-14+a,-13+a,7,2,wing)
 oval(0,-13,11,10,ink);oval(2,-19,9,9,ink)
 oval(0,-13,9,8,shade);oval(0,-14,9,8,belly);oval(2,-19,8,7,belly)
 oval(4,-12,5,5,'#fff1bd');oval(-5,-12,4,4,wing)
 rect(-7,-14,5,1,belly);rect(4,-21,3,4,ink);rect(5,-21,1,1,'white')
 if((t+kind*2)%4<.12)rect(4,-21,3,3,belly)
 rect(2,-16,3,1,'#ff8464')
 rect(9,-19,4,5,ink);rect(13,-18,2,3,ink);rect(9,-18,4,2,'#ff9d32')
 if(kind===0){
  rect(-9,-10,3,3,'#ffe573')
  rect(-8,-19,8,4,'#c52c41');rect(-7,-18,12,3,'#ff5035');rect(-12,-17,6,3,'#ac2340')
  rect(-15,-16,5,3,'#fc4b3b');rect(-4,-29,3,4,ink);rect(-3,-28,1,4,belly)
  rect(-7,-29,3,3,ink);rect(-6,-28,2,2,belly)
  if(f?.height){
   const flap=R(sin(t*22)*7)
   for(let i=0;i<12;i++){
    let y=-13+R(i*flap/11)
    rect(-5-i,y-2,2,8-R(i/3),ink)
    rect(-5-i,y-1,2,6-R(i/3),i<9?'#ffd43a':'#fff1a0')
   }
   for(let i=0;i<9;i++)rect(-15-i,-17+R(1.8*sin(i*.55+t*10)),2,3,'#e73938')
  }
  if(f?.hat==='headphones'){
   oval(0,-25,9,6,ink);oval(0,-24,7,5,belly)
   rect(-10,-25,4,9,ink);rect(-10,-22,8,10,ink)
   rect(-9,-21,6,8,'#30b8c3');rect(-8,-20,2,5,'#b5fcff')
  }else if(f?.hat==='cap'){
   rect(-8,-32,19,8,ink);rect(-6,-34,15,3,ink)
   rect(-7,-31,17,5,'#42418a');rect(-6,-32,15,2,'#655dba')
   rect(-7,-27,18,2,'#e3aa45');rect(-2,-25,16,2,ink)
   oval(3,-29,2,2,'#ffda70')
  }
 }else if(kind===1||kind===4){
  oval(0,-25,9,6,ink);oval(0,-25,8,5,shade);rect(-9,-25,20,4,ink)
  rect(-8,-25,18,3,kind===1?'#e55449':wing);rect(-4,-32,4,3,ink)
 }else if(kind===2){
  rect(-10,-26,3,10,ink);rect(-9,-28,15,3,ink);rect(-10,-21,6,7,ink);rect(-9,-20,4,5,'#ffcf72')
 }else if(kind===3){
  rect(-10,-26,23,3,ink);rect(-6,-31,14,7,ink);rect(-5,-28,12,2,'#c76857')
 }else {rect(2,-22,7,6,ink);rect(3,-21,4,2,'#95d3f3');rect(-7,-21,10,1,ink)}
 c.restore()
}
const distant=layer(1100,270,skyline)
function draw(canvas,cam,player,cast,t,year){
 c=canvas.getContext('2d')
 if(w!==canvas.width||skyYear!==year){
  skyYear=year
  w=canvas.width;sky=layer(w,268,twilight)
  reflection=layer(w,60,()=>{})
 }
 c.drawImage(sky,0,0)
 const s=R(cam*.24)%1100
 for(let x=-s-1100;x<w;x+=1100)c.drawImage(distant,x,0)
 const origin=Math.floor(w/2)-R(cam)
 for(let i=Math.floor((-origin+240)/480);i<=Math.floor((w-origin+240)/480);i++)
  c.drawImage(block(i,year),origin+i*480-240,0)
 rect(0,300,w,60,grad(300,60,'#252145','#0d112e'))
 // Use one snapshot of the quay instead of copying the full canvas for each ripple.
 reflection.getContext('2d').drawImage(canvas,0,234,w,60,0,0,w,60)
 for(let j=0;j<60;j++){
  let x=R(2*sin(t*2+j*4)+sin(j+t*3)*3)
  c.drawImage(reflection,0,59-j,w,1,x,300+j,w,1)
 }
 rect(0,300,w,60,grad(300,60,'#251c4980','#0a102ac9','#0b1028f7'))
 seed=554
 for(let i=0;i<w*.65;i++){
  let x=rand(w),y=rand(58)
  rect(x+sin(t*1.3+i)*4,300+y,rand(14)+1,1,pick(['#e9768729','#5f6fb13a','#ffbc7338','#17163455']))
 }
 for(let i=0;i<w*.068;i++){
  const x=(rand(w)+origin%w+w+4*sin(t+i))%w,y=100+rand(170)+6*sin(.5*t+i)
  if(sin(i+t)>-.34){rect(x,y,1,1,'#ffeb90');glow(x,y,4,'#ffb33788')}
 }
 const f=player.flight
 if(f){
  for(const bug of f.bugs){
   const x=R(origin+bug.x),y=R(bug.y),v=R(1+sin(t*15+bug.x))
   glow(x,y,17,'#ffde4b99')
   oval(x-3,y-2-v,2,1,'#caffee');oval(x+3,y-2-v,2,1,'#caffee')
   oval(x,y,3,4,'#50254b');oval(x,y+1,2,2,'#ffcc20')
   rect(x-1,y,3,2,'#fffcc6')
   rect(x+5,y+3,1,1,'#ffe048')
  }
  for(const p of f.trail){
   const r=R(p.life*7)
   oval(origin+p.x,p.y,r,r+1,f.best>=5?'#6ef6db99':'#ffdd7899')
  }
  if(f.ripple){
   const k=(.55-f.ripple)*70
   for(const side of [-1,1])rect(origin+f.landX+side*k-3,279,6,1,'#fff1ab')
  }
 }
 for(const a of cast){
  const distance=Math.abs(a.x-(f?.landX??0))
  const hop=f?.ripple&&distance<85?Math.max(0,10*sin((.55-f.ripple-distance*.002)*9)):0
  bird(origin+a.x,269-hop,a.kind,a.x>player.x?-1:1,t)
 }
 if(f?.seal){
  c.save();c.translate(R(origin+f.companionX),R(283+2*sin(t*5)))
  c.scale(f.companionX<player.x?1:-1,1)
  oval(0,-5,10,5,ink);oval(-10,-7,4,2,ink);oval(5,-10,7,7,ink)
  oval(-1,-5,8,4,'#7884b1');oval(5,-10,6,6,'#a1b6d4');oval(7,-8,4,3,'#fff1ce')
  rect(5,-13,2,3,ink);rect(10,-10,3,2,ink);rect(-12,-7,4,1,'#b2cef1')
  rect(-1,-16,13,2,ink);rect(1,-19,10,3,'#fff8e8');rect(5,-18,2,2,'#ffc12b')
  c.restore()
 }
 bird(origin+player.x,281,0,player.dir,t,player.walk&&!f?.height,1.2,f)
 let x=R(origin+player.x),y=233+R(sin(t*3)*1.5)
 if(!f?.height)for(let i=0;i<5;i++)rect(x-5+i,y+i,11-2*i,2,'#ffea82')
 if(f){
  if(f.flash>0)glow(x,260-f.height,38,'#ffdc5880')
  for(const p of f.particles){
   const size=p.life>.21?2:1
   rect(origin+p.x,p.y,size,size,p.color)
   if(p.life>.75){rect(origin+p.x-2,p.y,6,1,p.color);rect(origin+p.x,p.y-2,1,6,p.color)}
  }
 }
}
return draw
})()
