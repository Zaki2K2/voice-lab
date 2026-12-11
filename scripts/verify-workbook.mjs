import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const base=process.env.LABS_URL||'http://localhost:3200';
const folder=process.argv[2]||'docs/screenshots/labs/ui/1';
await fs.mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const codes=['setup','a01','a02','a03','a04','a05','a06','a07','a08','a09','a10','sip-lesson-1','a11','a12','a13','a14','a15','a16','a17'];
const report={screenshots:[],errors:[],overflow:[],axe:[],runs:[]};
for(const width of [1440,1024,390]) for(const lang of ['en','ur']) for(const theme of ['light','dark']) {
 const context=await browser.newContext({viewport:{width,height:1000}});
 await context.addInitScript(({lang,theme})=>{localStorage.setItem('voice-lab-lang',lang);localStorage.setItem('voice-lab-theme',theme);},{lang,theme});
 const page=await context.newPage();
 page.on('pageerror',e=>report.errors.push({width,lang,theme,message:e.message}));
 for(const code of ['overview',...codes].filter(code=>!process.env.CASES||process.env.CASES.split(',').includes(code))) {
  await page.goto(base+(code==='overview'?'/labs':`/labs/${code}`),{waitUntil:'networkidle'});
  await page.locator('h1').waitFor();
  if(await page.locator('.workbook-editor').count()) await page.locator('.monaco-editor').first().waitFor({timeout:30000});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  if(overflow)report.overflow.push({code,width,lang,theme});
  const file=`${folder}/${code}-${width}-${lang}-${theme}.jpg`;
  await page.screenshot({path:file,fullPage:true,type:'jpeg',quality:65});report.screenshots.push(file);
  if(lang==='en'&&width===1440) {
   const axe=await new AxeBuilder({page}).analyze();
   const serious=axe.violations.filter(v=>['serious','critical'].includes(v.impact));
   if(serious.length)report.axe.push({code,theme,violations:serious.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});
  }
 }
 await context.close();
 console.log(width,lang,theme,'captured');
}
await fs.writeFile(`${folder}/verification.json`,JSON.stringify(report,null,2));
await browser.close();
console.log(JSON.stringify({screenshots:report.screenshots.length,errors:report.errors.length,overflow:report.overflow.length,axe:report.axe.length}));
if(report.errors.length||report.overflow.length||report.axe.length)process.exitCode=1;
