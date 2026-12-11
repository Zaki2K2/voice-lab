import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const folder=process.env.FOLDER||'docs/screenshots/labs/run/2';await fs.mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const cases=[['setup','tool_checks.py'],['a02','sampling_lab.py'],['a03','wav_lab.py'],['a04','measure_decoder.py'],['a05','measure_recording.py'],['a06','resample_lab.py'],['a07','rtp_lab.py'],['a08','measure_codecs.py'],['a10','sip_headers_lab.py'],['sip-lesson-1','sip_retransmit_lab.py'],['a11','sip_codes_lab.py'],['a12','sdp_lab.py'],['a13','analyze.py'],['a14','jitter_lab.py'],['a15','ice_lab.py'],['a16','ws_lab.py'],['a17','a17_lab.py']];
const report=[];
for(const [code,filename] of cases.filter(([code])=>!process.env.CASES||process.env.CASES.split(',').includes(code))){
 const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(`http://localhost:3200/labs/${code}`,{waitUntil:'networkidle'});
  const section=page.locator('.workbook-runner');
  await section.getByRole('button',{name:filename,exact:true}).click();
  const button=section.getByRole('button',{name:'Run',exact:true});await button.click();
  await section.getByText('✓ Run completed',{exact:true}).waitFor({timeout:65000});
  const output=await section.locator('.workbook-console').innerText();
  await page.screenshot({path:`${folder}/${code}-local-1440-en-light.jpg`,fullPage:true,type:'jpeg',quality:65});
  report.push({code,filename,success:true,output,errors});
 }catch(e){report.push({code,filename,success:false,error:String(e),errors});await page.screenshot({path:`${folder}/${code}-failed.jpg`,fullPage:true});}
 await page.close();await fs.writeFile(`${folder}/results.json`,JSON.stringify(report,null,2));console.log(code,report.at(-1).success?'PASS':'FAIL');
}
await browser.close();if(report.some(r=>!r.success||r.errors.length))process.exitCode=1;
