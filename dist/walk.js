'use strict'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),dialog=document.querySelector('dialog'),body=$('body')
const paths={
 wing:'M3 20 7 8Q8 5 12 4L22 2q0 4-4 6l-7 2 7-1q-1 4-5 5l-5 1 5 1q-2 4-10 4Z',
 book:'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 18h16M8 3v15M12 7h4m-4 4h3',
 spark:'M12 2q1 9 10 10-9 1-10 10Q11 13 2 12 11 11 12 2Z',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 down:'m6 9 6 6 6-6',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
 search:'M18 10a8 8 0 1 0-16 0a8 8 0 1 0 16 0m-2 6 6 6',
 saved:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z',
 import:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',left:'M20 12H4m7 7-7-7 7-7',right:'M4 12h16m-7-7 7 7-7 7',
 help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3v.1',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 clock:'M22 12a10 10 0 1 0-20 0a10 10 0 1 0 20 0M12 6v6l4 2',
 back:'M20 12H4m7 7-7-7 7-7',close:'M6 6l12 12M6 18 18 6',
 chat:'M21 11a9 8 0 0 1-9 8c-1 0-3 0-4-.7L3 21l1.4-5.5A9 8 0 1 1 21 11Z',
 check:'m4 13 5 5L20 6',walk:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'
}
function icon(name,filled=false){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'" fill="'+(filled?'currentColor':'none')+'"/></svg>'}
for(let name of Object.keys(paths))if($(name)){
 $(name).innerHTML=icon(name)
 $(name).title=$(name).getAttribute('aria-label')
}
$('import').innerHTML+='<span>Import archive</span>'
const areas=['Clocktower Square','Central Station','Ferry Landing']
const here={x:0,dir:1,walk:false}
let camera=0,target=null,keys=new Set(),visible=[],cast=[],world=[],rows,groups,years,period,indexById,periodById,threads,bookmarks,area,token=0
let compact=false
const play=playCity()
const mod=(n,k)=>((n%k)+k)%k
const local=()=>rows!==demo
const yearOf=d=>d.slice(0,4)
function dateLabel(date,opts={month:'short',day:'numeric',year:'numeric'}){
 return new Date(date).toLocaleDateString('en-US',{...opts,timeZone:'UTC'})
}
function setData(data){
 rows=data
 bookmarks=new Set()
 if(!local())try{bookmarks=new Set(JSON.parse(localStorage.getItem('doot-stars')||'[]'))}catch{}
 indexById=new Map(rows.map(r=>[r.id,r]))
 groups=new Map();threads=new Map();periodById=new Map()
 // Join only known replies. The earliest post anchors each conversation.
 const leaders=new Map()
 function root(row){
  let path=[],seen=new Set()
  while(row.parent&&indexById.has(row.parent)&&!leaders.has(row.id)&&!seen.has(row.id)){
   path.push(row.id);seen.add(row.id);row=indexById.get(row.parent)
  }
  const id=leaders.get(row.id)||row.id
  for(let p of path)leaders.set(p,id)
  return id
 }
 for(let row of rows){
  const id=root(row)
  if(!threads.has(id))threads.set(id,[])
  threads.get(id).push(row)
  row.thread=id
  const key=yearOf(row.date)
  if(!groups.has(key))groups.set(key,new Map())
  const g=groups.get(key)
  if(!g.has(id))g.set(id,row)
  periodById.set(row.id,key)
 }
 years=[...groups.keys()].sort()
 for(const [key,g] of groups)groups.set(key,[...g.values()])
 $('mode').textContent=local()?'My archive':'Demo city'
 updateStars()
 travel(local()?years.at(-1):'2018',true)
}
function travel(key,reset=false,post=null){
 period=key
 const list=groups.get(key),idx=years.indexOf(key)
 $('prev').disabled=!idx;$('next').disabled=idx===years.length-1
 $('date').innerHTML=icon('clock')+(local()?key:'Oct 17, '+key)
 const size=Math.ceil(list.length/4)*480
 const spacing=[[0],[-50],[-86,86],[-151,0,151],[-192,-71,71,192]]
 world=list.map((row,i)=>{
  const start=i-i%4, positions=spacing[Math.min(4,list.length-start)]
  return {x:start*120+positions[i%4],row,kind:1+i%5}
 })
 world.size=size
 if(reset){
  let found=post&&world.find(a=>a.row.thread===post.thread)
  here.x=found?found.x-30:list.length<3?world[0].x+32:0
  camera=here.x
 }else{here.x=mod(here.x+240,size)-240;camera=here.x}
 stop();play.reset()
 area=null
 for(let v of visible)v.el.remove()
 visible=[]
 refresh()
}
function stop(){keys.clear();target=null;here.walk=false;play.release()}
function resize(){
 canvas.height=360
 canvas.width=Math.round(innerWidth*360/innerHeight)
 compact=canvas.width<350||innerWidth<680
 refresh()
}
function refresh(){
 const w=canvas.width,scale=innerWidth/w,n=world.size
 let a=mod(Math.floor((camera+240)/480),n/480)
 if(area!==a){
  area=a
  $('district').innerHTML=icon('pin')+'<span>'+areaName(a)+'</span>'+icon('down')
 }
 let next=[]
 // Include the nearest voice even in the empty part of a one-post street.
 const radius=Math.max(w/2+24,local()?300:110)
 for(let k=Math.floor((camera-radius+240)/480);k<=Math.floor((camera+radius+240)/480);k++){
  let start=mod(k,n/480)*4
  for(let j=0;j<4;j++){
   let actor=world[start+j];if(!actor)continue
   let x=actor.x+Math.floor(k/(n/480))*n
   if(Math.abs(x-camera)>radius)continue
   let v=visible.find(v=>v.x===x)
   if(!v){
    const el=document.createElement('button'),row=actor.row
    el.className='voice'
    el.innerHTML='<b><span></span>'+icon('chat')+'</b><p></p><i>•••</i>'
    el.querySelector('span').textContent='@'+row.handle
    el.querySelector('p').textContent=row.text.slice(0,250)
    el.setAttribute('aria-label','Listen to @'+row.handle+': '+row.text.slice(0,110))
    el.onclick=()=>read(row)
    $('voices').append(el)
    v={...actor,x,el}
    play.mark(v)
   }
   next.push(v)
  }
 }
 for(let v of visible)if(!next.includes(v))v.el.remove()
 visible=next
 cast=visible.slice().sort((a,b)=>Math.abs(a.x-here.x)-Math.abs(b.x-here.x))
 let taken=[]
 const width=Math.round(Math.min(280,compact?innerWidth*.61:innerWidth*.225,Math.max(170,scale*119)))
 for(let v of cast){
  const cx=innerWidth/2+(v.x-camera)*scale
  let big=taken.length<(compact?1:2)&&Math.abs(v.x-here.x)<116&&cx>width/2+5&&cx<innerWidth-width/2-5&&taken.every(x=>Math.abs(x-cx)>width+12)
  if(big)taken.push(cx)
  v.el.hidden=cx<0||cx>innerWidth
  v.el.classList.toggle('tiny',!big)
  v.el.style.width=big?width+'px':''
  v.el.style.transform='translateX('+Math.round(cx)+'px) translateX(-50%)'
 }
}
function areaName(i){return local()?'Block '+(i+1):areas[i%3]}
let last=0,time=0
function frame(now){
 requestAnimationFrame(frame)
 if(now-last<30||dialog.open)return
 const dt=Math.min(.07,(now-last)/1000);last=now
 let d=Number(keys.has('right'))-Number(keys.has('left'))
 if(d)target=null
 if(target===here.x)target=null
 if(target!=null)d=Math.sign(target-here.x)
 here.walk=!!d
 if(d)here.dir=d
 const flying=play.tick(dt,time,d)
 if(d&&!flying){
  here.x+=d*Math.min(92*dt,target==null?Infinity:Math.abs(target-here.x))
  if(target===here.x)target=null
 }
 let desired=here.x
 if(!flying&&compact&&cast[0]&&Math.abs(cast[0].x-here.x)<96){
  const delta=cast[0].x-here.x
  desired+=Math.sign(delta)*Math.min(Math.abs(delta)*.69,canvas.width*.32)
 }
 let moving=Math.abs(desired-camera)>.1
 if(moving)camera+=(desired-camera)*Math.min(1,dt*7)
 if(d||moving||flying)refresh()
 time+=dt
 streetArt(canvas,camera,here,cast,time,+period)
}
function el(tag,text,cls='',parent=body){
 const e=document.createElement(tag)
 if(cls)e.className=cls
 if(text!=null)e.textContent=text
 parent.append(e);return e
}
function button(label,run,cls='small',parent=body,symbol=''){
 let b=el('button',null,cls,parent)
 if(symbol)b.innerHTML=icon(symbol)
 b.append(label);b.onclick=run;return b
}
function option(label,detail,run,symbol='chat',selected=false){
 let b=button('',run,'option'+(selected?' selected':''),body,symbol)
 let span=el('span',null,'',b)
 el('strong',label,'',span);el('em',detail,'',span)
 b.insertAdjacentHTML('beforeend',icon(selected?'check':'next'))
 return b
}
function sheet(title,back){
 stop()
 $('title').textContent=title
 $('back').hidden=!back;$('back').onclick=back||null
 body.replaceChildren();body.scrollTop=0
 if(!dialog.open)dialog.showModal()
 $('close').focus()
}
function notify(msg){
 $('notice').textContent=msg;$('notice').hidden=false
 clearTimeout(token);token=setTimeout(()=>$('notice').hidden=true,2600)
}
function updateStars(){
 $('saved').innerHTML=icon('saved',bookmarks.size>0)
 $('saved').classList.toggle('active',bookmarks.size>0)
}
function read(row,back){
 sheet('Conversation',back)
 el('p',local()?'My archive':'Demo city · Fictional posts','kicker')
 play.hear(row)
 const thread=threads.get(row.thread),at=thread.indexOf(row)
 let start=Math.max(0,at-12),end=Math.min(thread.length,start+25)
 if(start)button('Earlier posts',()=>read(thread[start-1],back),'tool gold')
 let focus
 for(let r of thread.slice(start,end)){
  const a=el('article',null,row===r?'focus':'')
  if(r===row)focus=a
  let top=el('div',null,'row',a)
  button('@'+r.handle,()=>browse('author',r.handle,()=>read(row,back)),'author',top)
  let star=button('',()=>{
   if(bookmarks.has(r.id))bookmarks.delete(r.id);else bookmarks.add(r.id)
   if(!local())try{localStorage.setItem('doot-stars',JSON.stringify([...bookmarks]))}catch{}
   updateStars();paintStar()
  },'small',top)
  function paintStar(){
   let set=bookmarks.has(r.id)
   star.innerHTML=icon('saved',set);star.classList.toggle('active',set)
   star.title=set?'Remove bookmark':'Bookmark post';star.setAttribute('aria-label',star.title)
  }
  paintStar()
  el('small',dateLabel(r.date)+' · '+r.date.slice(11,16)+' UTC','',a)
  if(r.parent&&!indexById.has(r.parent))el('div','Parent post absent from archive','muted',a)
  if(r.parent&&indexById.has(r.parent))el('div','Replying to @'+indexById.get(r.parent).handle,'muted',a)
  el('p',r.text,'',a).dir='auto'
  if(local()&&/^\d+$/.test(r.id)){
   const l=el('a','Open original on X ↗','',a)
   l.href='https://x.com/i/status/'+r.id;l.target='_blank';l.rel='noopener noreferrer'
  }
 }
 if(end<thread.length)button('Later posts',()=>read(thread[end],back),'tool gold')
 button('Walk to this post',()=>{travel(periodById.get(row.id),true,row);dialog.close()},'tool gold',body,'pin')
 if(at>0)body.scrollTop=focus.offsetTop-120
}
function browse(kind,query='',back){
 const search=kind==='search',saved=kind==='saved'
 sheet(search?'Search the city':saved?'Bookmarks':'@'+query,back)
 let input
 if(search){
  input=el('input');input.type='search';input.placeholder='Words, phrases, @handles'
  input.setAttribute('aria-label','Search all years')
  input.value=query;input.focus()
 }
 const summary=el('p','','muted'),list=el('div')
 function results(){
  list.replaceChildren()
  const q=query.toLowerCase().trim()
  const matches=rows.filter(r=>search?(!q||('@'+r.handle+' '+r.text).toLowerCase().includes(q)):saved?bookmarks.has(r.id):r.handle===query).reverse()
  summary.textContent=matches.length?matches.length+' post'+(matches.length===1?'':'s')+' across all years':saved?'Bookmark a post inside a conversation to keep it here.':'No posts found.'
  if(saved&&local())summary.textContent+=' Archive bookmarks last until you leave this session.'
  let pos=0
  function more(){
   for(const r of matches.slice(pos,pos+30)){
    const b=option('@'+r.handle+' · '+dateLabel(r.date),r.text.slice(0,160),()=>read(r,()=>browse(kind,query,back)))
    list.append(b)
   }
   pos+=30
   if(matches.length>pos){
    const next=button('Show more',()=>{next.remove();more()},'tool gold',list)
   }
  }
  more()
 }
 if(search)input.oninput=()=>{query=input.value;results()}
 results()
}
function places(){
 sheet('City map')
 el('p',local()?'Posts are arranged along the street by date.':'Choose a stop along the waterfront. Walk either way to circle back.','muted')
 const count=world.size/480
 if(count>10){
  const index=el('input')
  index.type='number';index.min=1;index.max=count;index.placeholder='Block number (1–'+count+')'
  index.required=true
  button('Go to block',()=>{if(index.reportValidity())jump(Number(index.value)-1)},'tool gold')
 }
 function jump(i){here.x=camera=i*480+(world[i*4+2]&&!world[i*4+3]?32:0);play.reset();refresh();dialog.close()}
 const start=Math.max(0,Math.min(count-10,area-4))
 for(let i=start;i<Math.min(count,start+10);i++){
  const part=world.slice(i*4,i*4+4)
  const description=local()?dateLabel(part[0].row.date)+' · '+part.length+' conversations':['Café, record shop, clock tower','Railway, arcade, all-night diner','Bookshop, market, harbour'][i]
  option(areaName(i),description,()=>jump(i),'pin',i===area)
 }
}
function timeline(){
 sheet('Time travel')
 el('p','Visit the same street in another year. Each stop shows conversations from that year.','muted')
 for(let key of years)option(key,groups.get(key).length+' conversations',()=>{travel(key);dialog.close()},'clock',period===key)
}
function archive(){
 sheet('Import archive')
 el('p','Your posts stay in this tab.','kicker')
 el('p','Choose your X archive ZIP, tweets.js file or JSON export. The Doot reads posts, dates, author names and reply links locally.')
 el('p','Private messages and media are skipped. Up to 100,000 posts, 120 MiB of selected data. Reload to return to the demo.','muted')
 let msg=el('p','','muted');msg.setAttribute('role','status')
 let choose=button('Choose file',()=>$('file').click(),'tool gold',body,'import')
 if(local())button('Return to demo city',()=>{setData(demo);dialog.close()},'tool gold')
 $('file').onchange=async e=>{
  let f=e.target.files[0];if(!f)return
  e.target.value='';msg.textContent='Reading posts…';choose.disabled=true
  try{
   let data=await window.readArchive(f)
   if(!dialog.open||!msg.isConnected)return
   setData(data);dialog.close();notify(data.length+' post'+(data.length===1?'':'s')+' · '+years.length+' year'+(years.length===1?'':'s'))
  }catch(err){msg.textContent=err.message;choose.disabled=false}
 }
}
function help(){
 sheet('The Doot')
 el('p',local()?'My archive · '+rows.length+' posts':'Demo city · Fictional posts','kicker')
 el('p','You’re the yellow bird. Walk with A and D, the arrow keys, or a tap on the pavement. Hold a direction to keep moving.')
 el('p','Tap Space or the wing to flap. Hold to climb. Steer through five glowing fireflies in one flight to win a comet trail.')
 el('p',local()?'Open the book to play a memory game with your posts.':'Look for gold stars. Open Mysteries to follow a clue through time and earn something to wear.')
 el('p','Tap a speech bubble or a bird to listen. E opens the nearest thread. Select a handle to find more by that author.')
 el('p','The district name opens the map. The clock tower takes you to another year. Search covers every year.')
 el('p',local()?'Only posts in your file are visible. Missing replies stay missing. Archive bookmarks are temporary.':'These neighbours are fictional. Try the radio station in each of the three years.','muted')
 button(local()?'Manage archive':'Import your archive',archive,'tool gold',body,'import')
}
for(let [name,fn] of Object.entries({home:help,help,mode:localOrHelp,district:places,import:archive,saved:()=>browse('saved'),search:()=>browse('search'),date:timeline,close:()=>dialog.close(),listen:()=>cast.length?read(cast[0].row):places()}))$(name).onclick=fn
function localOrHelp(){if(local())archive();else help()}
for(let [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>travel(years[years.indexOf(period)+delta])
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Fullscreen unavailable')}
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{stop();$('file').onchange=null}
const arrow={a:'left',d:'right',arrowleft:'left',arrowright:'right'}
window.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
 let key=e.key.toLowerCase()
 if(arrow[key]){keys.add(arrow[key]);e.preventDefault()}
 if(e.code==='Space'&&!e.target.closest?.('input')){
  e.preventDefault()
  if(!e.repeat)play.flap()
  return
 }
 if(e.repeat)return
 if(key==='e')$('listen').click()
 if(key==='/'){e.preventDefault();browse('search')}
 if(key==='?')help()
})
window.addEventListener('keyup',e=>{keys.delete(arrow[e.key.toLowerCase()]);if(e.code==='Space')play.release()})
window.addEventListener('blur',stop)
for(let id of ['left','right']){
 let b=$(id),origin
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);origin=here.x;keys.add(id)}
 b.onlostpointercapture=()=>keys.delete(id)
 b.onclick=e=>{
  keys.delete(id)
  if(!e.detail||Math.abs(here.x-origin)<10)target=here.x+(id==='left'?-1:1)*45
 }
}
canvas.onpointerdown=e=>{
 let x=camera+(e.clientX/innerWidth-.5)*canvas.width,y=e.clientY/innerHeight*360
 if(here.flight.height){here.dir=x>=here.x?1:-1;play.flap();play.release();return}
 const bird=cast.find(v=>Math.abs(v.x-x)<18&&y>=229&&y<275)
 if(bird)return read(bird.row)
 if(Math.abs(mod(x+240,1440)-240)<25&&y>50&&y<153)return timeline()
 if(y<218){here.dir=x>=here.x?1:-1;play.flap();play.release();return}
 target=x
}
window.addEventListener('resize',resize)
setData(demo)
resize()
requestAnimationFrame(frame)
