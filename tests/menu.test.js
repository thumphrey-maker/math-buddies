// Run with node tests/menu.test.js or point GAME_URL at a local development server.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.GAME_URL || require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async () => {
 const browser = await chromium.launch();
 try {
  const page = await browser.newPage({viewport:{width:1024,height:768}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.evaluate(() => localStorage.setItem('mathBuddies.v2',JSON.stringify({
   lv:2, appv:20, mute:true, cur:'kid', ps:[{id:'kid',name:'Bob',level:0,coins:10,eq:{},owned:[],
    tro:{r25:1,s10:1,u3:1,r100:1,st3:1}}]
  })));
  await page.reload();
  await page.waitForSelector('.prizeTrail');
  assert.match(await page.innerText('.trackText'),/6 trophies to go/);
  const fraction = await page.evaluate(() => document.querySelector('.rail span').offsetWidth / document.querySelector('.rail').offsetWidth);
  assert.ok(Math.abs(fraction-5/11)<0.01);
  if (process.env.MENU_SCREENSHOT) await page.screenshot({path:process.env.MENU_SCREENSHOT,fullPage:true});
  for (const tab of ['science','world']) {
   await page.click('[data-tab='+tab+']');
   await page.click('[data-explore="0"]');
   await page.click('[data-option="1"]');
   assert.equal(await page.isVisible('#nextCard'),false);
   await page.click('[data-option="0"]');
   await page.click('#closeCard');
  }
  await page.click('[data-tab=math]');
  await page.click('[data-pick=read]');
  const i = await page.evaluate(() => {const q=MBDebug.read.q; return q.choices.findIndex(c=>c.v===q.a);});
  await page.click('[data-ri="'+i+'"]');
  await page.click('[data-pick=math]');
  const answer = await page.evaluate(()=>MBDebug.run.q.a);
  await page.click('[data-v="'+answer+'"]');
  await page.waitForSelector('.quest');
  await page.reload();
  await page.waitForSelector('.prizeTrail');
  const kid = await page.evaluate(()=>MBDebug.state.ps[0]);
  assert.deepEqual(Object.keys(kid.discovered).sort(),['ice','route']);
  assert.equal(kid.log.length,1);
  assert.equal(kid.rd.log.length,1);
  assert.equal(Object.keys(kid.tro).length,5);
  await page.click('.prizeTrail');
  await page.waitForSelector('.ubercard');
  assert.deepEqual(errors,[]);
  console.log('Menu, prizes, discovery saves and daily questions passed.');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
