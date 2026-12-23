// Run with npm test after installing Chromium, or set TREE_BROWSER=chrome.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const url = name => pathToFileURL(path.resolve(name)).href;
async function run() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),'tree-check-'));
  const browser = await chromium.launch({
    channel: process.env.TREE_BROWSER || undefined,
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    page.setDefaultTimeout(20000);
    const errors = [], net = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',req=>{if(/^https?:/.test(req.url()))net.push(req.url())});
    await page.goto(url('index.html'));
    await page.waitForFunction(()=>typeof design!=='undefined' && !$('save').disabled);
    assert.equal(await page.locator('.box').count(), 5);
    assert.equal(await page.evaluate(()=>navigator.mediaDevices ? running : false),false);
    assert.equal(await page.evaluate(()=>!!gl),true);
    for(const i of [0,1,2,3,5,6,7,4]) {
      await page.click('#styles');
      await page.click('[data-idx="'+i+'"]');
      await page.waitForFunction(i=>design===i&&(i===0||live===i),i);
      assert.equal(await page.evaluate(()=>gl.getError()),0);
    }
    for (const i of [0,1,2,4,5,3]) {
      if(await page.locator('#swatches').isHidden()) await page.click('#palette');
      await page.locator('#swatches button').nth(i).click();
      assert.equal(await page.evaluate(()=>hue),i);
    }
    console.log('PASS 8 styles / 6 color controls');
    await page.click('#sound');
    await page.waitForFunction(()=>context.state==='running');
    await page.click('#sound');
    await page.click('#again');
    await page.waitForFunction(()=>performance.now()-t0<1500);
    await page.mouse.move(460,340);
    await page.mouse.down();
    await page.mouse.move(720,340);
    await page.mouse.up();
    assert.ok(await page.evaluate(()=>extra>1));
    console.log('PASS audio / replay / drag');
    await page.click('#address');
    await page.fill('#recipient','小雪 🎄');
    await page.fill('#blessing','一起去看雪 <3');
    await page.click('#put');
    await page.click('#address');
    await page.fill('#recipient','不要保存');
    await page.click('#noEdit');
    assert.equal(await page.textContent('#named'),'小雪 🎄');
    const box = page.locator('.box').nth(2);
    const msg='冬日相册 🎄\n<test> & "hello"';
    await box.click();
    await page.click('#edit');
    await page.fill('#name','   ');
    await page.click('#keep');
    assert.match(await page.innerText('#err'),/名字/);
    await page.fill('#name','照片 🎄');
    await page.fill('#words',msg);
    await page.setInputFiles('#pick','docs/preview.jpg');
    await page.waitForSelector('#listing img');
    await page.click('#listing button');
    assert.equal(await page.locator('#listing img').count(),0);
    await page.setInputFiles('#pick','docs/preview.jpg');
    await page.waitForSelector('#listing img');
    await page.evaluate(()=>{
      const d = new DataTransfer();
      d.items.add(new File([new Uint8Array(20*1024*1024)],'test.dat'));
      $('pick').files=d.files;
      $('pick').dispatchEvent(new Event('change'));
    });
    assert.match(await page.innerText('#err'),/20 MB/);
    assert.equal(await page.evaluate(()=>draft.length),1);
    await page.click('#keep');
    await page.waitForFunction(()=>$('msg').textContent.includes('已保存'));
    await page.reload();
    await page.waitForFunction(()=>gifts[2].title==='照片 🎄');
    assert.deepEqual(await page.evaluate(()=>[design,hue,natural]),[4,3,false]);
    console.log('PASS editing / remove / size limit / local persistence');
    const output=path.join(dir,'gift.html');
    const download=page.waitForEvent('download');
    await page.click('#save');
    await (await download).saveAs(output);
    await page.goto(url(output));
    await page.setViewportSize({width:390,height:844});
    await box.click();
    assert.equal(await page.textContent('#note'),msg);
    await page.waitForFunction(()=>document.querySelector('#files img')?.naturalWidth>0);
    assert.deepEqual(await page.evaluate(()=>[design,hue,natural]),[4,3,false]);
    assert.equal(await page.textContent('#named'),'小雪 🎄');
    assert.equal(await page.textContent('#dear'),'一起去看雪 <3');
    console.log('PASS mobile greeting / edit / cancel / export');
    for(let i=0;i<5;i++)await page.click('#next');
    assert.equal(await page.textContent('#heading'),'照片 🎄');
    await page.click('#close');
    assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
    console.log('PASS offline export / image / Unicode / mobile / 5 gift boxes');
    await page.evaluate(()=>{
      let p=Array.from({length:21},()=>({x:.5,y:.4}));
      p[5].x=.39;p[17].x=.61;p[4].x=.34;
      gesture(p,2000);
      p[4].x=.49;gesture(p,2120);gesture(null,2200);gesture(p,2290);
      if(card.open)throw Error('Interrupted pinch opened the gift');
      gesture(p,2350);
      if(!card.open||current!==2)throw Error('Pinch did not open gift 3');
      p[4].x=.34;gesture(p,2750);p[4].x=.5;gesture(p,3300);gesture(p,3420);
      if(card.open)throw Error('Pinch did not close gift');
    });
    console.log('PASS simulated hand landmarks / interrupted pinch');
    assert.deepEqual(errors,[]);
    assert.deepEqual(net,[]);
    console.log('PASS no external requests or uncaught script errors');
  }finally{
    await browser.close();
    await fs.rm(dir,{recursive:true,force:true});
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});

