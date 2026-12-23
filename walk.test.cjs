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
