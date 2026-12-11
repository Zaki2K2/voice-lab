import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
const b=await chromium.launch({channel:'chrome',headless:true});
const c=await b.newContext({viewport:{width:1440,height:1000}}),p=await c.newPage();
const report={errors:[],diagrams:[],tests:[]};p.on('pageerror',e=>{report.errors.push({url:p.url(),message:e.message,stack:e.stack});fs.writeFile('docs/screenshots/labs/review/2/focused.json',JSON.stringify(report,null,2));});
await p.goto('http://localhost:3200/labs/a12',{waitUntil:'networkidle'});
await p.getByRole('button',{name:'Reveal workbook answer',exact:true}).first().focus();await p.keyboard.press('Enter');
await expect(p.locator('span[lang="en"]').filter({hasText:'m=audio 30000 RTP/AVP 8 0 101, sendrecv → PCMA'})).toBeVisible();report.tests.push('A12 keyboard reveal passed');
await p.getByRole('button',{name:'Hide answers',exact:true}).click();
await expect(p.locator('span[lang="en"]').filter({hasText:'m=audio 30000 RTP/AVP 8 0 101, sendrecv → PCMA'})).not.toBeVisible();report.tests.push('A12 hide answers passed');
await p.getByRole('button',{name:'Run',exact:true}).click();await expect(p.getByText('✓ Run completed',{exact:true})).toBeVisible({timeout:65000});
await p.locator('.workbook-editor-card').screenshot({path:'docs/screenshots/labs/review/2/a12-runner-live.png'});report.tests.push('A12 live local run passed');
for(const code of ['a01','a09','a11']) {
 await p.goto('http://localhost:3200/labs/'+code,{waitUntil:'networkidle'});
 for(const btn of await p.getByRole('button',{name:/Reveal diagram:/}).all())await btn.evaluate(e=>e.click());
 const diagrams=p.locator('.workbook-diagram');
 for(let i=0;i<await diagrams.count();i++){const f=`docs/screenshots/labs/review/2/${code}-diagram-${i+1}.png`;await diagrams.nth(i).screenshot({path:f});report.diagrams.push(f);}
}
await fs.writeFile('docs/screenshots/labs/review/2/focused.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await b.close();

