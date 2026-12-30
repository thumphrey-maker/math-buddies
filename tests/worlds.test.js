const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.GAME_URL || 'http://127.0.0.1:3000/';
const capture = process.env.CAPTURE_DIR;
(async () => {
 const browser = await chromium.launch();
 try {
  const page = await browser.newPage({viewport:{width:1180,height:820},reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror',e => errors.push(e.message));
  await page.addInitScript(() => {
   window.spoken = [];
   window.SpeechSynthesisUtterance = class { constructor(text){ this.text = text; } };
   Object.defineProperty(window,'speechSynthesis',{value:{
    getVoices: () => ['Samantha','Evan (Enhanced)','Ava (Enhanced)'].map(name => ({name,lang:'en-US',localService:true})),
    speak: u => spoken.push(u), cancel: () => {}
   }});
  });
  await page.goto(url);
  await page.click('[data-g=boy]');
  for (const [g,v] of [['boy','Evan'],['girl','Ava']]) {
   await page.click('[data-gender='+g+']');
   await page.click('[data-listen]');
   assert.equal(await page.evaluate(()=>spoken.at(-1).voice.name.split(' ')[0]),v);
  }
  await page.fill('#nm','Alex');
  await page.click('#mk');
  await page.click('#pskip');
  const ids = await page.evaluate(()=>Object.keys(MBArt.PLACE));
  assert.equal(ids.length,9);
  for (const bg of ids) {
   await page.evaluate(bg=>{
    const state=MBDebug.state,p=state.ps[0];
    Object.assign(p,{level:23,adv:{'0-0':3,'0-1':2}});
    Object.assign(p.eq,{bg,pet:'dog',house:'cabin'});
    p.owned.push('bg:'+bg,'pet:dog','house:cabin');
    localStorage.setItem('mathBuddies.v2',JSON.stringify(state));
   },bg);
   await page.reload();
   await page.waitForSelector('#scene[data-place='+bg+']');
   assert.ok(await page.evaluate(async id=>{
    const img = new Image(); img.src='images/'+id+'.webp'; await img.decode();
    return getComputedStyle(document.querySelector('.side')).backgroundImage.includes(img.src);
   },bg));
   if(capture) await page.locator('.side').screenshot({path:capture+'/'+bg+'.png'});
  }
  await page.click('#saynext');
  assert.equal(await page.evaluate(()=>spoken.at(-1).voice.name),'Ava (Enhanced)');
  await page.click('[data-mv=adv]');
  assert.equal(await page.locator('.trail').count(),4);
  for(const width of [1180,820,390]){
   await page.setViewportSize({width,height:820});
   for(const [i,id] of ['meadow','beach','snow','space'].entries()){
    const world=page.locator('.world').nth(i);
    assert.ok((await world.locator('.trail').evaluate(el=>getComputedStyle(el).backgroundImage)).includes('map-'+id+'.webp'));
    assert.equal(await world.locator('.node').count(),7);
    assert.ok(await world.locator('.trail').evaluate(el=>{
     const r=el.getBoundingClientRect(); if(r.width > el.parentElement.clientWidth+1) return false;
     if([...el.querySelectorAll('.tline')].some(line=>getComputedStyle(line).backgroundColor!=='rgba(0, 0, 0, 0)')) return false;
     return [...el.querySelectorAll('.node .c,.node .bl,.node .me')].every(n=>{
      const b=n.getBoundingClientRect();
      return b.left>=r.left && b.right<=r.right && b.top>=r.top && b.bottom<=r.bottom;
     });
    }),width+' '+id+' clipped node');
    if(capture && width===1180) await world.screenshot({path:capture+'/map-'+id+'.png'});
   }
  }
  await page.click('[data-w="3"][data-s="0"]');
  await page.waitForSelector('body.focus');
  assert.match(await page.evaluate(()=>document.body.style.getPropertyValue('--field')),/space.webp/);
  assert.deepEqual(errors,[]);
  console.log('Voice switching, scenery, stage layout and Adventure background passed.');
 } finally { await browser.close(); }
})();
