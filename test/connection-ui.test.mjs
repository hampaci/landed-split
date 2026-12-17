import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {JSDOM} from 'jsdom';import * as ethers from 'ethers';
import {setup} from './harness.mjs';import * as walletModule from '../public/wallet-client.js';
test('wallet connection UI preserves an existing read-only session when extension is absent or permission is rejected',async()=>{
 const h=await setup(6,421614);let dom;try{
 await h.create();const contract=await h.escrow.getAddress(),token=await h.token.getAddress();
 dom=new JSDOM(fs.readFileSync('public/index.html','utf8'),{url:'http://127.0.0.1:4317',runScripts:'outside-only'});const w=dom.window,$=s=>w.document.querySelector(s);
 // Only module loading and RPC transport are substituted. The app handlers,
 // ethers wallet client and deployed EVM contract execute unchanged.
 w.__modules={ethers:{...ethers,JsonRpcProvider:class{constructor(){return h.provider}}},walletModule};
 w.fetch=async p=>p==='contract.json'?{ok:true,json:async()=>({abi:h.escrow.interface.fragments})}:p==='testnet-evidence.json'?{ok:false}:{ok:true,json:async()=>({mode:'local',status:1,version:1,deadline:Math.floor(Date.now()/1000)+3600,total:'120000000',tokenLabel:'Local TEST',contract,token,termsHash:h.hash('Freight quote A'),label:'Initial local view',payee:h.addresses[4],rows:[],history:[],decimals:6})};
 const code=fs.readFileSync('public/app.js','utf8').replaceAll("import('./vendor/ethers.js')",'Promise.resolve(window.__modules.ethers)').replaceAll("import('./wallet-client.js')",'Promise.resolve(window.__modules.walletModule)');w.eval(code);
 async function until(f){const end=Date.now()+10000;while(!f()){if(Date.now()>end)throw Error($('#message').textContent);await new Promise(r=>setTimeout(r,10))}}
 await until(()=>$('#message').textContent.includes('Local EVM ready'));$('#deployment').value=contract;$('#view').click();await until(()=>$('#message').textContent.includes('Public testnet state loaded'));
 const snapshot=()=>({roleDisabled:$('#role').disabled,quote:$('#quoteMeta').textContent,buyers:$('#buyers').textContent,payee:$('#payee').value,importHidden:$('#importLabel').hidden,historyHidden:$('#historyTools').hidden,createDisabled:$('#create').disabled,note:$('#modeNote').textContent});
 const before=snapshot();assert.equal(before.roleDisabled,true);$('#connect').click();await until(()=>$('#message').className==='error');assert.match($('#message').textContent,/wallet extension/);assert.deepEqual(snapshot(),before);
 let rejectPermission,requests=0,sends=0;
 w.ethereum={request:async x=>{if(x.method==='eth_chainId')return'0x66eee';if(x.method==='eth_accounts')return[];if(x.method==='eth_requestAccounts'){requests++;return new Promise((_,reject)=>{rejectPermission=reject})}if(x.method==='eth_sendTransaction')sends++;return h.chain.request(x)}};
 $('#connect').click();await until(()=>!!rejectPermission);assert.equal($('#connect').disabled,true);$('#connect').click();assert.equal(requests,1);
 rejectPermission(Object.assign(Error('User rejected request'),{code:4001}));await until(()=>$('#message').textContent.includes('connection cancelled'));assert.deepEqual(snapshot(),before);assert.equal(sends,0);assert.equal($('#connect').disabled,false);
 }finally{dom?.window.close();await h.close()}
});
