// Test upgrades in a fresh Playwright context. Never touch a live player's data.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.GAME_URL || require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
const key = 'mathBuddies.v2';
const v22 = [
 'top:t-blue','top:t-red','top:t-pink','top:t-star','top:t-stripe','top:t-bolt','top:t-heart','top:t-dots','top:t-dino','top:t-rainbow','top:tk-sun','top:ls-rocket','top:ls-flower','top:ls-galaxy','top:h-gray','top:h-purple','top:jersey','top:polo','top:plaid','top:sweater','top:jacket','top:gold-jersey','top:u-champ',
 'dress:d-sun','dress:d-dots','dress:d-flower','dress:d-mint','dress:d-lemon','dress:d-heart','dress:d-sailor','dress:d-pina','dress:d-tutu','dress:d-ruffle','dress:d-butterfly','dress:d-hero','dress:d-rainbow','dress:d-starry','dress:d-princess','dress:d-galaxy','dress:u-champ',
 'bottom:b-jeans','bottom:b-khaki','bottom:b-shorts','bottom:b-jshorts','bottom:b-sport','bottom:b-jog','bottom:b-cargo','bottom:b-camo','bottom:b-plaid','bottom:b-pj','bottom:b-purple','bottom:b-starleg','bottom:b-rainleg','bottom:b-skirt','bottom:b-dskirt','bottom:b-pleat','bottom:b-tutu','bottom:b-overalls','bottom:u-champ',
 'shoes:s-white','shoes:s-red','shoes:s-light','shoes:s-high','shoes:s-boots','shoes:s-rain','shoes:s-sandal','shoes:s-flats','shoes:s-cowboy','shoes:s-bunny','shoes:s-skates','shoes:s-flipper','shoes:s-rocket','shoes:u-champ',
 'head:cap','head:beanie','head:crown','head:tiara','head:wizard','head:cowboy','head:pirate','head:party','head:chef','head:flowers','head:bow','head:catears','head:bunears','head:phones','head:prop','head:viking','head:grad','head:u-crown',
 'face:g-round','face:g-shades','face:g-star','face:g-heart','face:g-nerd','face:g-goggle','face:g-3d','face:g-patch','face:g-rainbow',
 'neck:scarf','neck:bowtie','neck:pearls','neck:medal','neck:bandana','neck:lei','neck:scarf-gold',
 'back:cape-red','back:cape-royal','back:w-fairy','back:w-butter','back:w-angel','back:w-dragon','back:backpack','back:jetpack','back:w-star','back:cape-comet','back:u-cape',
 'hand:balloon','hand:wand','hand:icecream','hand:teddy','hand:lolly','hand:flag','hand:trophy','hand:bouquet','hand:pencil','hand:abacus',
 'pet:cat','pet:dog','pet:bunny','pet:hamster','pet:duck','pet:frog','pet:pig','pet:turtle','pet:bear','pet:fox','pet:penguin','pet:owl','pet:koala','pet:monkey','pet:panda','pet:lion','pet:dino','pet:unicorn','pet:dragon','pet:robot','pet:phoenix',
 'bg:meadow','bg:beach','bg:autumn','bg:snow','bg:jungle','bg:candy','bg:sea','bg:space','bg:numland',
 'house:tent','house:igloo','house:cabin','house:home','house:treehouse','house:castle',
 'deco:flowers','deco:fence','deco:bushes','deco:tree','deco:mailbox','deco:lamp','deco:snowman','deco:birds','deco:kite','deco:pool','deco:balloon','deco:rainbow'
];
const player = {
 id:'alex',name:'Alex',g:'girl',skin:3,hair:12,hc:1,eye:2,coins:412,level:0,
 eq:{top:'t-star',bottom:'b-jeans',dress:'d-mint',shoes:'s-white',head:'tiara',face:null,neck:'medal',back:'w-fairy',hand:'wand',pet:'unicorn',bg:'meadow',house:'treehouse'},
 deco:['flowers'],owned:v22,cheer:'dance',adv:{'0-0':3},tro:{r25:1},lessons:{1:2},trial:{0:9},discovered:{ice:1},
 rd:{v:2,level:0,placed:Date.now(),les:{3:2}},placed:Date.now()
};
(async () => {
 const b = await chromium.launch();
 try {
  const p = await b.newPage({viewport:{width:1024,height:768}});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.on('response',r=>{if(r.status()>=400 && /webp/.test(r.url())) errors.push(r.url());});
  await p.goto(url);
  await p.waitForSelector('.gb .portrait .pose');
  if (process.env.CAPTURE_DIR) await p.screenshot({path:process.env.CAPTURE_DIR+'/new-buddies.png'});
  const raw=JSON.stringify({lv:2,appv:22,cur:player.id,ps:[player],mute:true});
  await p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,raw]);
  await p.reload();
  const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).ps[0],key);
  const check=async()=>{
   const s=await saved();
   for(const field of ['owned','eq','deco','coins','tro','adv','lessons','trial','discovered','cheer','hair','hc','eye','skin']) assert.deepEqual(s[field],player[field],field);
   assert.deepEqual(s.rd.les,player.rd.les);
  };
  await check();
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k+'.snaps'))[0].raw,key),raw);
  assert.deepEqual(await p.evaluate(keys=>keys.filter(k=>!MBArt.IT[k] || /undefined|NaN/.test(MBArt.icon(MBArt.IT[k],MBDebug.state.ps[0]))),v22),[]);
  const capture=async n=>{
   if(!process.env.CAPTURE_DIR)return;
   await p.waitForTimeout(750);
   await p.screenshot({path:process.env.CAPTURE_DIR+'/'+n+'.png'});
  };
  await capture('wardrobe-home');
  for (const width of [1024,390,768]) {
   await p.setViewportSize({width,height:768});
   await p.waitForTimeout(300);
   const pt = await p.evaluate(()=>{
    const m = document.getElementById('house').getScreenCTM();
    const {x,y} = new DOMPoint(385,140).matrixTransform(m);
    return {x,y};
   });
   await p.mouse.click(pt.x,pt.y);
   await p.waitForSelector('#house .building.lit',{state:'attached',timeout:3500});
   await p.mouse.click(pt.x,pt.y);
   await p.waitForSelector('#house .building.lit',{state:'detached',timeout:3500});
  }
  await p.setViewportSize({width:1024,height:768});
  await p.click('[data-pick=lesson]');
  for(const subject of ['math','reading']){
   await p.waitForSelector('.mentor [data-pet="unicorn"]');
   await capture(subject+'-lesson');
   await p.click('.mentor');
   await p.waitForSelector('.mentor .armR[transform]',{state:'attached'});
   await p.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await p.locator('.mentor .idle').evaluate(el=>getComputedStyle(el).animationName),'none');
   await p.click(subject==='math'?'[data-menu]':'#rdback');
   await p.emulateMedia({reducedMotion:'no-preference'});
   if(subject==='math'){await p.click('[data-tab=read]');await p.click('#rdles');}
  }
  await p.reload();
  await check();
  assert.deepEqual(errors,[]);
  console.log('Version 22 wardrobe, rewards, backup and lesson companions passed.');
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
