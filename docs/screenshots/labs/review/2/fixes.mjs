import { chromium,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const b=await chromium.launch({channel:'chrome',headless:true}), report={errors:[],axe:[],overflow:[],screenshots:[],answerGates:[]};
for(const [code,width,lang,theme] of [['a12',390,'en','light'],['a15',390,'ur','dark'],['a02',1440,'en','dark'],['a15',1440,'ur','dark']]) {
 const c=await b.newContext({viewport:{width,height:1000}});await c.addInitScript(({lang,theme})=>{localStorage.setItem('voice-lab-lang',lang);localStorage.setItem('voice-lab-theme',theme);},{lang,theme});
 const p=await c.newPage();p.on('pageerror',e=>report.errors.push({code,message:e.message,stack:e.stack}));
 await p.goto('http://localhost:3200/labs/'+code,{waitUntil:'networkidle'});await expect(p.locator('.monaco-editor')).toBeVisible({timeout:30000});
 const axe=await new AxeBuilder({page:p}).analyze();report.axe.push({code,width,lang,theme,violations:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
 report.overflow.push({code,width,overflow:await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});
 const file=`docs/screenshots/labs/review/2/${code}-${width}-${lang}-${theme}.jpg`;await p.screenshot({path:file,fullPage:true,type:'jpeg',quality:75});report.screenshots.push(file);
 if(code==='a12')report.answerGates.push({code,comparisonsHidden:await p.getByRole('button',{name:'Reveal saved comparison (includes answers)',exact:true}).isVisible(),knowledgeHidden:await p.getByRole('button',{name:'Reveal knowledge gained (includes answers)',exact:true}).isVisible()});
 await c.close();
}
await fs.writeFile('docs/screenshots/labs/review/2/fixes.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await b.close();
