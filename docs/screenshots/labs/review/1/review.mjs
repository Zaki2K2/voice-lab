import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const folder='docs/screenshots/labs/review/1';
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={screenshots:[],violations:[],overflow:[],errors:[],keyboard:[],interactions:[]};
for(const [width,lang,theme,codes] of [
 [390,'en','light',['a12','a13','a17']], [390,'ur','dark',['a12','a15']],
 [1024,'en','dark',['a02','a09']], [1024,'ur','light',['overview','a10']],
 [1440,'en','light',['a01','a09','a11']], [1440,'ur','dark',['a15']]
]) {
 const context=await browser.newContext({viewport:{width,height:1000}});
 await context.addInitScript(({lang,theme})=>{localStorage.setItem('voice-lab-lang',lang);localStorage.setItem('voice-lab-theme',theme);},{lang,theme});
 const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 for(const code of codes) {
  await page.goto('http://localhost:3200'+(code==='overview'?'/labs':`/labs/${code}`),{waitUntil:'networkidle'});
  await page.locator('h1').waitFor();
  if(['a01','a09','a11'].includes(code)) {
   const buttons=page.getByRole('button',{name:/Reveal diagram:/});
   for(const button of await buttons.all())await button.evaluate(b=>b.click());
  }
  await page.evaluate(()=>window.scrollTo(0,0));
  const file=`${folder}/${code}-${width}-${lang}-${theme}.jpg`;
  await page.screenshot({path:file,fullPage:true,type:'jpeg',quality:75});report.screenshots.push(file);
  const overflow=await page.evaluate(()=>({window:innerWidth,document:document.documentElement.scrollWidth,items:[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,15).map(e=>({tag:e.tagName,class:e.className,right:e.getBoundingClientRect().right}))}));
  if(overflow.document>width)report.overflow.push({code,width,lang,theme,...overflow});
  const axe=await new AxeBuilder({page}).analyze();
  for(const v of axe.violations)report.violations.push({code,width,lang,theme,id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))});
  await fs.writeFile(`${folder}/review.json`,JSON.stringify(report,null,2));
  if(code==='a12'&&width===390&&lang==='en') {
   const answer=page.getByRole('textbox').first();await answer.fill('My test SDP answer');await page.reload({waitUntil:'networkidle'});
   report.interactions.push({test:'A12 answer persisted',pass:(await page.getByRole('textbox').first().inputValue())==='My test SDP answer'});
   await page.getByRole('button',{name:'Reveal workbook answer'}).first().focus();await page.keyboard.press('Enter');
   report.keyboard.push({test:'A12 reveal by Enter',pass:await page.getByText('m=audio 30000 RTP/AVP 8 0 101, sendrecv → PCMA',{exact:true}).isVisible()});
  }
  if(code==='a17') {
   await page.getByRole('textbox').first().fill('one two three');
   report.interactions.push({test:'A17 counter updates',pass:await page.getByText('3/150 words',{exact:true}).isVisible()});
  }
  if(code==='a10') {
   const header=page.getByRole('button',{name:'Max-Forwards: 70',exact:true});await header.focus();await page.keyboard.press('Enter');
   report.keyboard.push({test:'A10 header by Enter',pass:await page.getByText('It may pass through 70 more hops before being rejected as a loop. (p. 20)',{exact:true}).isVisible()});
  }
 }
 await context.close();
}
await fs.writeFile(`${folder}/review.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify({screenshots:report.screenshots.length,overflow:report.overflow.length,violations:report.violations.map(v=>({code:v.code,id:v.id,impact:v.impact})),errors:report.errors,keyboard:report.keyboard,interactions:report.interactions}));
await browser.close();
