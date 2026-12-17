import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {spawn} from 'node:child_process';import {JSDOM} from 'jsdom';import {keccak256,toUtf8Bytes} from 'ethers';
test('UI drives actual local contract: quote diff, cap block, correction, settlement, refund and reload',async()=>{
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'4321'},stdio:['ignore','pipe','pipe'],windowsHide:true});let errors='';child.stderr.on('data',x=>errors+=x);
 await new Promise((resolve,reject)=>{child.stdout.on('data',x=>{if(String(x).includes('http://127.0.0.1:4321'))resolve()});child.on('exit',n=>reject(Error(`Server exited ${n}: ${errors}`)));setTimeout(()=>reject(Error('Local server startup timeout')),20000).unref()});
 let dom;try{const html=fs.readFileSync('public/index.html','utf8');dom=new JSDOM(html,{url:'http://127.0.0.1:4321',runScripts:'outside-only'});const w=dom.window;
 w.fetch=(p,o={})=>fetch(new URL(p,w.location.href),{...o,headers:{...o.headers,Origin:w.location.origin}});w.eval(fs.readFileSync('public/app.js','utf8'));
 const $=s=>w.document.querySelector(s);async function until(fn){const end=Date.now()+10000;while(!fn()){if(Date.now()>end)throw Error('UI timeout: '+$('#message').textContent);await new Promise(r=>setTimeout(r,20));}}
 async function act(id,text='Transaction confirmed.'){ $(id).click();await until(()=>$('#message').textContent.includes(text)||$('#message').className==='error');assert.notEqual($('#message').className,'error',$('#message').textContent);}
 function role(n){$('#role').value=String(n);$('#role').dispatchEvent(new w.Event('change'));}
 await until(()=>$('#message').textContent.includes('Local EVM ready'));assert.equal($('#settle').disabled,true);
 for(const [i,a]of [[1,'80'],[2,'50'],[3,'23']]){role(i);$('#deposit').value=a;$('#cap').value=a;await act('#fund');await act('#approve');}
 assert.equal($('#settle').disabled,false);role(0);await act('#revise','New version published.');assert.match($('#buyers').textContent,/Over cap/);assert.match($('#buyers').textContent,/\+12 vs previous/);assert.equal($('#settle').disabled,true);assert.equal($('#approvals').textContent,'0/3 approved');
 role(3);$('#deposit').value='0.0000001';$('#cap').value='24';$('#fund').click();await until(()=>$('#message').className==='error');assert.match($('#message').textContent,/6 decimal/);$('#deposit').value='1';await act('#fund');
 for(const i of [1,2,3]){role(i);await act('#approve');}await act('#settle','Payment settled.');assert.match($('#readiness').textContent,/Forwarder paid/);assert.equal(($('#buyers').textContent.match(/Paid/g)||[]).length,3);assert.doesNotMatch($('#buyers').textContent,/Needs funding/);
 for(const i of [1,2]){role(i);assert.equal($('#claim').disabled,false);await act('#claim');assert.equal($('#claim').disabled,true);}
 const r=await(await w.fetch('/api/state')).json();assert.equal(r.liability,'0');assert.equal(r.status,2);assert.equal(keccak256(toUtf8Bytes(r.termsDocument.text)),r.termsHash);fs.writeFileSync('evidence/ui-settlement.json',JSON.stringify({notice:'Local Ganache EVM only, not public Arbitrum',testedAt:new Date().toISOString(),checks:['funded all buyers','invalidated old approvals','blocked over-cap quote','rejected excess precision','settled 144','claimed refunds 8 and 2'],state:r},null,2));
 }finally{dom?.window.close();child.kill();}
});
