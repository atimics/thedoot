const {test}=require('node:test')
const assert=require('node:assert/strict')
const {JSDOM}=require('jsdom')
const fs=require('node:fs')
const vm=require('node:vm')
const {createCanvas}=require('@napi-rs/canvas')

function setup(width=1280,height=720){
 const dom=new JSDOM(fs.readFileSync('dist/index.html','utf8'),{runScripts:'outside-only',url:'https://test.invalid'})
 const w=dom.window
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.onclose?.()}
 const layers=new WeakMap()
 w.HTMLCanvasElement.prototype.getContext=function(){
   if(!layers.has(this)) {
     const canvas=createCanvas(this.width,this.height),ctx=canvas.getContext('2d')
     layers.set(this,canvas)
     const original=ctx.drawImage.bind(ctx)
     ctx.drawImage=(img,...rest)=>original(layers.get(img)||img,...rest)
   }
   return layers.get(this).getContext('2d')
 }
 let tick,now=0
 w.requestAnimationFrame=fn=>tick=fn
 Object.assign(w,{innerWidth:width,innerHeight:height})
 function step(n=1){for(let i=0;i<n;i++)tick(now+=50)}
 const run=code=>vm.runInContext(code,dom.getInternalVMContext())
 for(let src of w.document.scripts)run(fs.readFileSync('dist/'+src.getAttribute('src'),'utf8'))
 const $=id=>w.document.getElementById(id)
 step()
 return {w,run,$,step}
}
test('start with two legible voices, walk both directions and open a conversation',()=>{
 const {w,$,step,run}=setup()
 assert.equal(w.document.querySelectorAll('.voice:not(.tiny)').length,2)
 assert.match($('district').textContent,/Clocktower/)
 for(let key of ['ArrowRight','a']){
  w.dispatchEvent(new w.KeyboardEvent('keydown',{key}))
  step(8)
  w.dispatchEvent(new w.KeyboardEvent('keyup',{key}))
  step()
  assert.ok(Math.abs(run('here.x')-(key==='a'?0:36.8))<1)
 }
 $('listen').click()
 assert.match($('body').textContent,/website|radio/)
 assert.equal(w.document.querySelectorAll('article').length,3)
 $('body').querySelector('article .small').click()
 $('close').click();$('saved').click()
 assert.match($('body').textContent,/1 post across/)
 $('body').querySelector('button').click()
 $('back').click()
 assert.equal($('title').textContent,'Bookmarks')
 w.close()
})
test('jump between places, search across years and travel to the result',()=>{
 const {w,$,step,run}=setup()
 $('district').click()
 $('body').querySelectorAll('button')[1].click()
 step()
 assert.match($('district').textContent,/Station/)
 $('prev').click();assert.equal(run('period'),'2012')
 $('next').click();$('next').click()
 assert.equal(run('period'),'2024')
 $('search').click()
 const q=$('body').querySelector('input')
 q.value='kettle';q.oninput()
 $('body').querySelector('button').click()
 $('body').querySelector('.gold').click()
 step()
 assert.equal(run('period'),'2012')
 assert.match(run('cast[0].row.text'),/kitchen/)
 w.close()
})
test('phone scene shows one conversation',()=>{
 const {w,step}=setup(390,844)
 step(13)
 assert.equal(w.document.querySelectorAll('.voice:not(.tiny)').length,1)
 w.close()
})
test('single-post import remains reachable on a phone when walking through the gap',async()=>{
 const {w,$,step,run}=setup(390,844)
 const file=new Blob([JSON.stringify([{id:'1',text:'<img onerror=alert(1)>',date:'2020-08-08'}])])
 $('import').click()
 await $('file').onchange({target:{files:[file]}})
 assert.equal(run('rows.length'),1)
 run('here.x=camera=180;refresh()')
 step()
 $('listen').click()
 assert.equal($('body').querySelector('img'),null)
 assert.match($('body').textContent,/<img/)
 w.close()
})

test('space launches a glide, catches the opening firefly and lands back on the street',()=>{
 const {w,run,step,$}=setup()
 const press=type=>w.dispatchEvent(new w.KeyboardEvent(type,{key:' ',code:'Space'}))
 press('keydown');step();press('keyup');step(7)
 assert.ok(run('here.flight.height')>55)
 assert.ok($('voices').classList.contains('airborne'))
 assert.equal(run('here.flight.score'),1)
 assert.equal(run('here.flight.best'),1)
 step(30)
 assert.equal(run('here.flight.height'),0)
 assert.equal($('voices').classList.contains('airborne'),false)
 assert.ok(run('here.x')>100)
 w.close()
})

test('trace a case through all three years, reconsider an answer and equip a reward',()=>{
 const {w,run,step,$}=setup()
 const first=selector=>w.document.querySelector(selector)
 $('book').click()
 first('#body .option').click()
 for(const year of ['2018','2012','2024']){
  const lead=[...w.document.querySelectorAll('.lead')].find(b=>b.textContent.startsWith(year))
  lead.click();step()
  assert.equal(run('period'),year)
  const visibleClue=first('.voice.clue:not([hidden])')
  assert.match(visibleClue.getAttribute('aria-label'),/@mossradio/)
  visibleClue.click()
  first('.caseLink').click()
 }
 assert.equal(w.document.querySelectorAll('.choice').length,3)
 first('.choice').click()
 assert.equal(first('.choice').disabled,true)
 w.document.querySelectorAll('.choice')[1].click()
 assert.match($('body').textContent,/umbrella/)
 assert.equal(run('here.flight.hat'),'headphones')
 assert.match($('book').textContent,/1\/3/)
 first('#body .gold').click()
 assert.equal(run('here.flight.hat'),'')
 w.close()
})

test('captain joins the player and can be put away',()=>{
 const {w,run,step,$}=setup()
 run('for(const {id} of cases[2].clues)read(indexById.get(id))')
 $('body').querySelector('.caseLink').click()
 $('body').querySelector('.choice').click()
 $('close').click();step()
 assert.equal(run('here.flight.seal'),true)
 $('book').click();$('body').querySelectorAll('.option')[2].click()
 $('body').querySelector('.gold').click()
 assert.equal(run('here.flight.seal'),false)
 w.close()
})

test('archive memory quiz is private and demo lookalikes never count as clues',async()=>{
 const {w,run,$}=setup()
 const rows=['2019','2022','2025'].map((date,i)=>({id:i?'local'+i:'2018-2-0',text:'Memory '+i,date:date+'-01-01'}))
 $('import').click()
 await $('file').onchange({target:{files:[new Blob([JSON.stringify(rows)])]}})
 assert.equal(w.document.querySelectorAll('.clue').length,0)
 $('book').click()
 assert.equal($('title').textContent,'Guess the year')
 const seen=new Set()
 for(let n=0;n<3;n++){
  const i=Number($('body').querySelector('article').textContent.at(-1))
  seen.add(i)
  const choices=[...w.document.querySelectorAll('.choice')]
  choices.find(b=>b.textContent===rows[i].date.slice(0,4)).click()
  assert.ok(choices.every(b=>b.disabled))
  $('body').querySelector('.gold').click()
 }
 assert.equal(seen.size,3)
 assert.match($('body').textContent,/3 of 3/)
 assert.equal(w.localStorage.length,0)
 w.close()
})

test('a repeated flap rhythm earns the comet trail at different frame rates',()=>{
 const source=fs.readFileSync('dist/flight.js','utf8')
 const create=vm.runInNewContext(source+';startFlightGame',{window:{}})
 for(const dt of [1/15,1/30]){
  const player={x:0,dir:1}
  let wins=0
  const game=create(player,event=>{if(event==='win')wins++})
  const f=game.state
  game.flap();f.held=false
  for(let frame=0;frame<30/dt&&wins===0;frame++){
   if(f.height<100&&f.vy<-110){game.flap();f.held=false}
   game.tick(dt,frame*dt,0,player.x,360,1440)
  }
  assert.equal(wins,1)
  assert.equal(f.best,5)
  game.reset()
  assert.equal(f.best,5)
  assert.equal(f.score,0)
 }
})
