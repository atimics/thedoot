// Only fictional thread IDs, earned items and the flight record may persist.
function playCity(){
 const solved=new Set(),found=new Set()
 const flight=startFlightGame(here,score)
 const f=flight.state
 here.flight=f
 const book=$('book'),counter=$('counter')
 let quiz=null, quizMode=null
 const gear=['headphones','cap','seal']
 const progress=i=>cases[i].clues.filter(c=>found.has(c.id)).length
 try{
  const data=JSON.parse(localStorage.getItem('doot-cases-v1')||'{}')
  cases.forEach((item,i)=>{
   for(const c of item.clues)if(data.found?.includes(c.id))found.add(c.id)
   if(data.solved?.includes(i)&&progress(i)===3)solved.add(i)
  })
  if(solved.has(gear.indexOf(data.hat)))f.hat=data.hat
  f.seal=solved.has(2)&&!!data.seal
 }catch{}
 function save(){
  try{localStorage.setItem('doot-cases-v1',JSON.stringify({solved:[...solved],found:[...found],hat:f.hat,seal:f.seal}))}catch{}
 }
 function score(event){
  counter.querySelector('span').textContent=f.height?String(f.score):'Best '+f.best
  counter.classList.toggle('lit',!!f.height)
  if(event==='win')notify(f.score===5?'Five in flight! Comet trail unlocked.':f.score+' in one flight!')
  if(event==='land')notify(f.score+' caught in flight · Best '+f.best)
 }
 function flightInfo(){
  sheet('Catch the fireflies')
  el('p','Personal best · '+f.best+' in one flight','kicker')
  el('p','Tap Space or the wing button to take off. Each tap gives you another flap. Hold to climb, release to glide.')
  el('p','Steer with the arrows. Brush past a firefly to catch it. Land to start a fresh streak.')
  el('p',f.best>=5?'Your comet trail glows turquoise.':'Catch five in one flight to earn a glowing turquoise trail.','muted')
  button('Take off',()=>{dialog.close();flap();release()},'tool gold',body,'wing')
 }
 function label(){
  book.innerHTML=icon('book')+'<span></span>'
  book.querySelector('span').textContent=local()?(quizMode?'Guess the '+quizMode:'Random memory'):'Mysteries  '+solved.size+'/3'
  score()
 }
 function clueIndex(id){return local()?-1:cases.findIndex(item=>item.clues.some(c=>c.id===id))}
 function mark(v){
  const n=clueIndex(v.row.thread)
  const clue=n>=0&&!found.has(v.row.thread)
  v.el.classList.toggle('clue',clue)
  v.el.setAttribute('aria-label',(clue?'Clue · ':'')+'Listen to @'+v.row.handle+': '+v.row.text.slice(0,110))
  v.el.querySelector('i').textContent=clue?'✦':'•••'
  v.el.querySelector('b svg').outerHTML=icon(clue?'spark':'chat',clue)
 }
 function notebook(){
  sheet('Waterfront mysteries')
  el('p',solved.size===3?'All cases solved':'Follow the gold stars','kicker')
  el('p','Read the starred conversations across three years. Crack a case to keep its reward.','muted')
  cases.forEach((item,i)=>option(item.title,areas[i]+' · '+(solved.has(i)?item.reward:progress(i)+'/3 clues'),()=>showCase(i),solved.has(i)?'check':'spark'))
 }
 function equip(i){
  if(i===2)f.seal=!f.seal
  else f.hat=f.hat===gear[i]?'':gear[i]
  save()
 }
 function showCase(i){
  const item=cases[i],done=solved.has(i)
  sheet(item.title,notebook)
  el('p',areas[i]+' · '+(done?'Solved':progress(i)+'/3 clues'),'kicker')
  if(done){
   el('p',item.ending)
   const active=i===2?f.seal:f.hat===gear[i]
   button((active?'Put away ':'Bring along ')+item.reward.toLowerCase(),()=>{equip(i);showCase(i)},'tool gold')
   button('Back to the street',()=>dialog.close(),'option',body,'walk')
  }else{
   el('p',item.brief)
   if(progress(i)===3){
    el('p',item.question,'question')
    const feedback=el('div','','feedback')
    feedback.setAttribute('role','status')
    item.choices.forEach((choice,n)=>{
     const b=button(choice,()=>{
      if(n!==item.answer){
       b.disabled=true
       feedback.textContent='That doesn’t quite fit. Check the conversations below.'
       return
      }
      solved.add(i);equip(i);label()
      flight.burst(here.x,234,36,true)
      showCase(i)
     },'option choice',body,'next')
    })
   }
  }
  el('p',done?'Revisit the clues':progress(i)===3?'Your evidence':'Find the voices','kicker evidence')
  for(const clue of item.clues){
   const row=indexById.get(clue.id),seen=found.has(clue.id)
   const b=option(yearOf(row.date)+(seen?' · @'+row.handle:' · Visit the street'),clue.hint,()=>{
    if(seen)return read(row,()=>showCase(i))
    travel(yearOf(row.date),true,row)
    dialog.close()
    notify('Look for the gold star')
   },seen?'check':'pin')
   b.classList.add('lead')
  }
 }
 function hear(row){
  const i=clueIndex(row.thread)
  if(i<0)return
  const fresh=!found.has(row.thread)
  if(fresh){
   found.add(row.thread);save()
   for(const v of visible)if(v.row.thread===row.thread)mark(v)
  }
  const title=solved.has(i)?'Solved':progress(i)===3?'Solve now':(fresh?'Clue found':'Clue')+' · '+progress(i)+'/3'
  const b=button(cases[i].title+' · '+title,()=>showCase(i),'option caseLink',body,'spark')
  b.setAttribute('aria-label',b.textContent)
 }
 function shuffle(a){
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 function startQuiz(){
  const mode=quizMode
  const key=r=>r.date.slice(0,{year:4,month:7,day:10}[mode])
  const dates=[...new Set(rows.map(key))]
  if(!mode||dates.length<2){
   const row=rows[Math.floor(Math.random()*rows.length)]
   read(row)
   return
  }
  const sample=shuffle(rows.slice()).slice(0,5)
  quiz={mode,key,dates,sample,pos:0,right:0}
  quizRound()
 }
 function quizRound(){
  const q=quiz,row=q.sample[q.pos]
  sheet('Guess the '+q.mode)
  if(!row){
   el('p','Round complete','kicker')
   el('p',q.right+' of '+q.sample.length+' correct','question')
   el('p',q.right===q.sample.length?'You could give the clock tower the day off.':'Time plays tricks on us.','muted')
   button('Play again',startQuiz,'tool gold')
   return
  }
  el('p','Post '+(q.pos+1)+' of '+q.sample.length+' · '+q.right+' correct','kicker')
  const article=el('article')
  el('p',row.text,'',article).dir='auto'
  const correct=q.key(row)
  const choices=shuffle(q.dates.filter(y=>y!==correct)).slice(0,2)
  const group=el('div')
  for(const date of shuffle([...choices,correct])){
   const b=button(date,()=>{
    for(const other of group.children)other.disabled=true
    const ok=date===correct
    if(ok)q.right++
    b.classList.add(ok?'right':'wrong')
    const feedback=el('p',(ok?'Right! ':'Posted ')+dateLabel(row.date),'feedback')
    feedback.setAttribute('role','status')
    button(++q.pos===q.sample.length?'See score':'Next post',quizRound,'tool gold')
    button('Visit this memory',()=>{travel(yearOf(row.date),true,row);dialog.close()},'option',body,'pin')
   },'option choice',group,'clock')
  }
 }
 function reset(){
  quiz=null
  if(local()){
   const first=rows[0].date,last=rows.at(-1).date
   quizMode=years.length>1?'year':first.slice(0,7)!==last.slice(0,7)?'month':
    first.slice(0,10)!==last.slice(0,10)?'day':null
  }
  flight.reset();label()
  $('voices').classList.remove('airborne')
 }
 function flap(){
  if(dialog.open)return
  target=null;flight.flap();score()
 }
 function release(){f.held=false}
 function tick(dt,time,dir){
  const up=!!f.height
  flight.tick(dt,time,dir,camera,canvas.width,world.size)
  $('voices').classList.toggle('airborne',f.height>9)
  return up
 }
 $('flap').onpointerdown=e=>{
  e.currentTarget.setPointerCapture(e.pointerId)
  flap()
 }
 $('flap').onlostpointercapture=release
 $('flap').onclick=e=>{if(!e.detail){flap();release()}}
 counter.onclick=flightInfo
 book.onclick=()=>local()?startQuiz():notebook()
 return {flap,release,tick,reset,hear,mark,score}
}
