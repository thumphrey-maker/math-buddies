const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try {
  const page=await browser.newPage({viewport:{width:1024,height:768}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:3000/');
  for(const n of [19,20]){
   await page.evaluate(n=>{
    const d=new Date();
    localStorage.setItem('mathBuddies.v2',JSON.stringify({lv:2,appv:20,mute:true,cur:'k',ps:[{id:'k',name:'Sam',level:0,coins:10,eq:{},owned:[],day:{d:[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-'),n,open:false}}]}));
   },n);
   await page.reload();
   await page.waitForSelector('#treasure');
   assert.equal(await page.locator('#claimDaily').count(),n===20?1:0);
   assert.equal(await page.getAttribute('#treasure .bar','aria-valuenow'),String(n));
  }
  await page.click('#claimDaily');
  if(process.env.CAPTURE_DIR) await page.locator('#box').screenshot({path:process.env.CAPTURE_DIR+'/chest.png'});
  await page.click('#cst');
  await page.waitForSelector('.coinBurst');
  const coins=await page.evaluate(()=>MBDebug.state.ps[0].coins);
  assert.ok(coins>=25 && coins<=40);
  await page.click('#okb');
  await page.reload();
  await page.waitForSelector('#treasure');
  assert.match(await page.innerText('#treasure'),/Opened/);
  assert.equal(await page.locator('#claimDaily,#chestgo').count(),0);
  assert.equal(await page.evaluate(()=>MBDebug.state.ps[0].coins),coins);
  assert.deepEqual(errors,[]);
  console.log('Daily chest and single payout passed');
 }finally{await browser.close()}
})();
