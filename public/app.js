const $=s=>document.querySelector(s);let state=null,pending=false,live=null,browserDemo=null;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function units(raw){const d=state?.decimals??6;const s=String(raw);if(!/^\d+(\.\d+)?$/.test(s))throw Error('Use a non-negative decimal amount');const [a,b='']=s.split('.');if(b.length>d)throw Error(`At most ${d} decimal places`);return BigInt(a)*10n**BigInt(d)+BigInt(b.padEnd(d,'0')||0);}
function fmt(raw){const d=state?.decimals??6;let n=BigInt(raw||0),sign=n<0n?'-':'';if(n<0n)n=-n;const base=10n**BigInt(d);const dec=(n%base).toString().padStart(d,'0').replace(/0+$/,'');return sign+(n/base).toString()+(dec?'.'+dec:'');}
function message(t,error=false){$('#message').textContent=t;$('#message').className=error?'error':'';}
function actor(){return Number($('#role').value)}
function render(){if(!state)return;const st=state;const open=st.status===1;$('#network').textContent=st.mode==='local'?(st.execution==='browser'?'BROWSER EVM · TEST TOKENS':'LOCAL EVM · TEST TOKENS'):'ARBITRUM SEPOLIA · TESTNET';$('#quoteLabel').textContent=st.label;$('#quoteMeta').textContent=`Version ${st.version} · ${['Missing','Open','Paid','Cancelled'][st.status]} · Deadline ${new Date(st.deadline*1000).toLocaleString()}`;$('#total').textContent=fmt(st.total);$('#tokenLabel').textContent=st.tokenLabel;$('#depositUnit').textContent='Deposit additional '+(st.mode==='local'?'TEST':st.tokenLabel.split(' ·')[0]);$('#importLabel').hidden=!live;$('#historyTools').hidden=!live;
 const active=st.rows.filter(r=>r.active),approved=active.filter(r=>r.approved===st.version);$('#approvals').textContent=`${approved.length}/${active.length} approved`;
 $('#buyers').innerHTML=st.rows.map((r,i)=>{const above=BigInt(r.share)>BigInt(r.cap),under=BigInt(r.share)>BigInt(r.deposited);const consent=!r.active?'Removed':st.status===2?'Paid':st.status===3?'Cancelled':above?'Over cap':under?'Needs funding':r.approved===st.version?'Approved':'Awaiting approval';const previous=Array.isArray(st.previous)?st.previous[i]:st.previous?.[r.address.toLowerCase()];const delta=previous!==undefined?BigInt(r.share)-BigInt(previous):0n;return `<tr><td>${esc(r.name)}<small>${esc(r.address.slice(0,8))}…${esc(r.address.slice(-4))}</small></td><td>${fmt(r.share)}<small>${previous&&BigInt(previous)>0n?(delta>0n?'+':'')+fmt(delta)+' vs previous':'Current allocation'}</small></td><td>${fmt(r.cap)}</td><td>${fmt(r.deposited)}<small>Refund credit ${fmt(r.refund)}</small></td><td class="${['Approved','Paid'].includes(consent)?'approved':'blocked'}">${consent}</td></tr>`}).join('');
 const issues=[];for(const r of active){if(BigInt(r.share)>BigInt(r.cap))issues.push(`${r.name.split(' ·')[0]} exceeds their cap`);if(BigInt(r.deposited)<BigInt(r.share))issues.push(`${r.name.split(' ·')[0]} needs funding`);if(r.approved!==st.version)issues.push(`${r.name.split(' ·')[0]} has not approved v${st.version}`);}if(Date.now()/1000>=st.deadline)issues.push('Quote expired');
 $('#readiness').textContent=!open?(st.status===2?'Forwarder paid':'Quote cancelled'):issues.length?'Payment is on hold':'Everyone has agreed';$('#blockers').textContent=!open?'Claim remaining refund credits below.':issues.length?issues.join(' · '):'Every share is funded, within cap and approved for this exact version.';
 for(const b of document.querySelectorAll('button'))b.disabled=pending;
 $('#demoShares').hidden=!!live;$('#liveMembersLabel').hidden=!live;$('#create').disabled=pending||!live||live.readOnly;$('#role').disabled=!!live;
 $('#settle').disabled=pending||!open||issues.length>0;$('#revise').disabled=pending||!open||(st.mode==='local'?actor()!==0:!st.isOrganizer);$('#buyerControls').hidden=st.mode==='local'?actor()===0:!st.ownBuyer;
 for(const id of ['fund','approve','revoke','cancel'])$('#'+id).disabled=pending||!open;$('#claim').disabled=pending||!(st.mode==='local'?st.rows[actor()-1]&&BigInt(st.rows[actor()-1].refund)>0n:BigInt(st.ownRefund||0)>0n);$('#cancel').disabled=pending||!open||(st.mode==='sepolia'&&!st.isOrganizer&&!st.ownBuyer);$('#expire').disabled=pending||!open||Date.now()/1000<st.deadline;
 if(live?.readOnly)for(const id of ['fund','approve','revoke','cancel','claim','expire','settle','revise'])$('#'+id).disabled=true;
 $('#history').innerHTML=st.history.length?st.history.map(r=>`<div class="history-row"><strong>${r.source?esc(r.source)+' · ':''}${esc(r.action)} · block ${esc(r.block)}</strong>${st.mode==='sepolia'?`<a class="mono" href="https://sepolia.arbiscan.io/tx/${esc(r.hash)}" target="_blank" rel="noopener noreferrer">${esc(r.hash)}</a>`:`<span class="mono">${esc(r.hash)}</span>`}<span>${esc(r.gas)} gas</span></div>`).join(''):'<p class="hint">Transactions will appear here. Local actions are real EVM executions on an ephemeral chain, not public testnet evidence.</p>';
 $('#contractInfo').textContent=`Contract ${st.contract} · Token ${st.token} · Terms ${st.termsHash}`;if(!$('#payee').value)$('#payee').value=st.payee;
}
async function read(){if(live){state=await readLive();}else if(browserDemo){state=await browserDemo.state();}else{const r=await fetch('/api/state');if(!r.ok)throw Error('Local EVM server unavailable. Run npm start, or connect a testnet deployment.');state=await r.json();}render();}
async function run(type){if(pending)return;pending=true;render();try{const body={type,actor:actor(),version:state.version};if(type==='fund'){units($('#deposit').value);units($('#cap').value);body.amount=$('#deposit').value;body.cap=$('#cap').value;}if(type==='revise'){body.members=$('#members').value;body.label=$('#reference').value;body.payee=$('#payee').value;if(!live){body.shares=[...document.querySelectorAll('.share')].map(e=>e.value.trim().toLowerCase()==='remove'?null:(units(e.value),e.value));if(!body.shares.some(x=>x!==null))throw Error('Keep at least one buyer');}}
 message('Waiting for transaction confirmation…');if(live){await actionLive(body);await read();}else if(browserDemo){state=await browserDemo.action(body);}else{const r=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const out=await r.json();if(!r.ok)throw Error(out.error);state=out;}
 message(`${type==='revise'?'New version published. Previous approvals are cleared.':type==='settle'?'Payment settled. Excess deposits are available as refund credits.':'Transaction confirmed.'} ${live?'Arbitrum Sepolia test tokens only.':'Local EVM only; no public-chain funds moved.'}`);$('#deposit').value='0';
 }catch(e){message(e.shortMessage||e.message,true)}finally{pending=false;render();}}
for(const id of ['fund','approve','revoke','claim','cancel','expire','settle','revise'])$('#'+id).addEventListener('click',()=>run(id));
$('#role').addEventListener('change',()=>{const r=state?.rows[actor()-1];if(r)$('#cap').value=fmt(r.cap||0);render()});
$('#export').addEventListener('click',()=>{const receipt={...state,exportedAt:new Date().toISOString(),notice:state.mode==='local'?'LOCAL EVM ONLY. Not public testnet settlement.':'Arbitrum Sepolia only. Test tokens have no value.'};const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download=`landedsplit-${state.mode}-receipt.json`;link.click();URL.revokeObjectURL(url)});
async function readLive(){const sh=await live.contract.shipment(live.id);const historical=live.recovery?.quotes.flatMap(q=>q.buyers)||[];const buyerAddresses=[...new Map([...sh.buyers,...historical].map(a=>[a.toLowerCase(),a])).values()];const rows=await Promise.all(buyerAddresses.map(async(address,i)=>{const p=await live.contract.positions(live.id,address);return{name:`Buyer ${i+1}`,address,active:p.active,share:String(p.share),cap:String(p.cap),deposited:String(p.deposited),approved:Number(p.approvedVersion),refund:String(await live.contract.claimable(address)),balance:String(await live.token.balanceOf(address))}}));return{mode:'sepolia',id:live.id,contract:await live.contract.getAddress(),token:await live.token.getAddress(),tokenLabel:live.symbol+' · testnet only',decimals:live.decimals,payee:sh.payee,organizer:sh.organizer,isOrganizer:sh.organizer.toLowerCase()===live.address.toLowerCase(),ownBuyer:rows.some(r=>r.active&&r.address.toLowerCase()===live.address.toLowerCase()),ownRefund:String(await live.contract.claimable(live.address)),version:Number(sh.version),deadline:Number(sh.deadline),status:Number(sh.status),termsHash:sh.termsHash,total:String(sh.total),liability:String(await live.contract.totalLiability()),label:'On-chain freight agreement #'+live.id,termsDocument:live.termsDocument&&live.ethers.keccak256(live.ethers.toUtf8Bytes(live.termsDocument.text))===sh.termsHash?live.termsDocument:null,rows,history:live.history,historyCoverage:live.recovery?{fromBlock:live.recovery.fromBlock,toBlock:live.recovery.toBlock,nextBlock:live.recovery.nextBlock,complete:live.recovery.complete,scope:'Coverage applies to recovered contract events only; other recorded/session rows retain their source labels. Refund claims are account-wide; recovery excludes reverted transactions.'}:null,recoveredQuotes:live.recovery?.quotes||[],previous:live.previous};}
async function actionLive(x){if(live.readOnly)throw Error('Read-only view. Connect a testnet wallet to transact.');await live.execute(x);}
function shipmentId(){const n=Number($('#shipmentId').value);if(!Number.isSafeInteger(n)||n<1)throw Error('Enter a positive shipment number');return n;}
function populateMembers(){if(state?.rows)$('#members').value=state.rows.filter(r=>r.active).map(r=>r.address+', '+fmt(r.share)).join('\n');}
$('#connect').addEventListener('click',async()=>{
 if(pending)return;
 const previous={live,state,payee:$('#payee').value,note:$('#modeNote').textContent};
 pending=true;render();
 try{
  if(!window.ethereum)throw Error('Open with a wallet extension supporting Arbitrum Sepolia');
  message('Waiting for wallet connection approval…');
  const {walletClient}=await import('./wallet-client.js');const abi=(await(await fetch('contract.json')).json()).abi;
  live=await walletClient(window.ethereum,$('#deployment').value,shipmentId(),abi);
  $('#payee').value='';await read();populateMembers();
  $('#modeNote').textContent='Connected '+live.address+'. Each wallet approves only its own share. Arbitrum Sepolia test tokens only.';
  message('Wallet connected. Select an existing shipment or create a new one.');
 }catch(e){
  live=previous.live;state=previous.state;$('#payee').value=previous.payee;$('#modeNote').textContent=previous.note;
  const rejected=e.code===4001||e.code==='ACTION_REJECTED'||e.info?.error?.code===4001;
  message(rejected?'Wallet connection cancelled. Your previous view is unchanged.':e.shortMessage||e.message,true);
 }finally{pending=false;render()}
});
$('#create').addEventListener('click',async()=>{if(pending||!live||live.readOnly)return;pending=true;render();try{message('Confirm shipment creation in your testnet wallet…');await live.execute({type:'create',label:$('#newRef').value,payee:$('#newPayee').value,members:$('#newMembers').value,hours:$('#newHours').value});$('#shipmentId').value=String(live.id);$('#payee').value='';await read();populateMembers();message('Shipment '+live.id+' created on Arbitrum Sepolia. Share this contract address and shipment number with your buyers.');}catch(e){message(e.shortMessage||e.message,true)}finally{pending=false;render()}});
$('#importReceipt').addEventListener('change',async()=>{try{if(!state||!live)throw Error('Load the testnet shipment first');const file=$('#importReceipt').files[0];if(!file||file.size>1000000)throw Error('Choose a receipt JSON under 1 MB');const receipt=JSON.parse(await file.text()),d=receipt.termsDocument;if(receipt.contract?.toLowerCase()!==state.contract.toLowerCase()||!d?.text||live.ethers.keccak256(live.ethers.toUtf8Bytes(d.text))!==state.termsHash)throw Error('Receipt does not match this shipment’s current terms hash');live.termsDocument=d;await read();message('Quote text imported and verified against the current on-chain hash.');}catch(e){message(e.message,true)}});
async function start(){try{const browserOnly=new URLSearchParams(location.search).get('demo')==='browser'||!['127.0.0.1','localhost'].includes(location.hostname);if(browserOnly){message('Starting your disposable browser EVM…');const {createDemo}=await import('./browser-evm.js');browserDemo=await createDemo();$('#modeNote').textContent='Real EVM transactions inside your browser. Generated demo roles; no wallet, server or payment needed. Refresh resets this chain.';}await read();message('Local EVM ready. Select a buyer to fund and approve the first quote.');}catch(e){message(e.message,true)}}start();

$('#view').addEventListener('click',async()=>{try{
 if(pending)return;pending=true;render();message('Reading public Arbitrum Sepolia state…');
 const ethers=await import('./vendor/ethers.js');if(!ethers.isAddress($('#deployment').value))throw Error('Enter a deployed contract address');
 const provider=new ethers.JsonRpcProvider('https://sepolia-rollup.arbitrum.io/rpc');if(BigInt(await provider.send('eth_chainId',[]))!==421614n)throw Error('Arbitrum Sepolia required');
 const abi=(await(await fetch('contract.json')).json()).abi;const contract=new ethers.Contract($('#deployment').value,abi,provider);const token=new ethers.Contract(await contract.token(),['function symbol() view returns(string)','function decimals() view returns(uint8)','function balanceOf(address) view returns(uint256)'],provider);
 let evidence=null;try{const r=await fetch('testnet-evidence.json');if(r.ok){const e=await r.json();if(shipmentId()===1&&e.complete&&e.chainId===421614&&e.contract.toLowerCase()===(await contract.getAddress()).toLowerCase())evidence=e;}}catch{}
 live={ethers,provider,contract,token,id:shipmentId(),decimals:Number(await token.decimals()),symbol:await token.symbol(),address:ethers.ZeroAddress,history:(evidence?.transactions||[]).map(r=>({action:r.action+(r.status===0?' (reverted)':''),hash:r.hash,gas:r.gasUsed,block:r.block,status:r.status,source:'recorded test run'})),previous:[],termsDocument:evidence?.termsDocument||null,readOnly:true};
 if(Number((await contract.shipment(live.id)).status)===0)throw Error('Shipment does not exist; connect and create one first');
 $('#payee').value='';$('#role').disabled=true;$('#modeNote').textContent='Read-only public Arbitrum Sepolia state. No wallet connection or transaction signatures.';await read();populateMembers();message('Public testnet state loaded. Recorded receipts describe the completed synthetic test run.');
 }catch(e){live=null;message(e.shortMessage||e.message,true)}finally{pending=false;render();}
});

window.addEventListener('message',async e=>{
 if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='landedsplit:demo'||!new URLSearchParams(location.search).has('guided'))return;
 const reply={type:'landedsplit:demo-result',id:e.data.id};try{
 if(live||!browserDemo)throw Error('Disposable browser EVM not ready');const a=e.data.action;
 if(a.type!=='status'){
  if(!['fund','approve','revise','settle','claim'].includes(a.type)||!Number.isInteger(a.actor)||a.actor<0||a.actor>3)throw Error('Invalid demo action');
  $('#role').value=String(a.actor);$('#role').dispatchEvent(new Event('change'));
  if(a.type==='fund'){$('#deposit').value=a.amount;$('#cap').value=a.cap;}
  await run(a.type);if($('#message').className==='error')throw Error($('#message').textContent);
 }
 reply.state=state;
 }catch(err){reply.error=err.message}e.source.postMessage(reply,e.origin);
});

$('#recover').addEventListener('click',async()=>{if(!live||pending)return;pending=true;render();try{
 message('Recovering mined contract history. No transaction will be sent.');const {recoverHistory}=await import('./history.js');
 const c=await recoverHistory({provider:live.provider,contract:live.contract,shipmentId:live.id,deploymentTransaction:$('#historyDeployment').value.trim(),checkpoint:live.recovery,onProgress:p=>{$('#historyCoverage').textContent=`Read through block ${p.nextBlock-1} of snapshot ${p.toBlock}.`;}});
 live.recovery=c;const merged=new Map([...live.history,...c.history].map(r=>[r.hash,r]));live.history=[...merged.values()].sort((a,b)=>b.block-a.block);
 const current=await live.contract.shipment(live.id),previous=c.quotes.find(q=>q.version===Number(current.version)-1);if(previous)live.previous=Object.fromEntries(previous.buyers.map((a,i)=>[a.toLowerCase(),previous.shares[i]]));
 await read();populateMembers();$('#historyCoverage').textContent=`${c.complete?'Complete for':'Partial coverage of'} blocks ${c.fromBlock}–${c.toBlock}. ${c.complete?'Successful contract events recovered. Recorded/session rows retain source labels; the recorded failed control is not discovered from logs.':'Click again to continue from block '+c.nextBlock+'.'}`;
 message(c.complete?'Mined history recovered. Quote versions and removed buyers are included in the receipt export.':'History batch recovered. Click again to continue the remaining range.');
 }catch(e){message(e.shortMessage||e.message,true)}finally{pending=false;render()}});
