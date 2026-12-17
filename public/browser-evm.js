import {BrowserProvider,ContractFactory,parseUnits,keccak256,toUtf8Bytes} from './vendor/ethers.js';

// A genuine disposable EVM in the visitor's browser. Never a public-network wallet.
export async function createDemo(){
 if(!globalThis.Ganache)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL('./vendor/ganache.js',import.meta.url);s.onload=resolve;s.onerror=()=>reject(Error('Browser EVM download failed. Please reload.'));document.head.append(s)});
 const chain=Ganache.provider({logging:{quiet:true},chain:{chainId:1337,hardfork:'shanghai'},wallet:{totalAccounts:5},miner:{timestampIncrement:1}});
 const provider=new BrowserProvider(chain);provider.pollingInterval=10;
 const signers=await Promise.all(Array.from({length:5},(_,i)=>provider.getSigner(i))),addresses=await Promise.all(signers.map(s=>s.getAddress()));
 const [T,L]=await Promise.all(['fixture.json','contract.json'].map(async p=>(await fetch(p)).json()));
 const token=await new ContractFactory(T.abi,T.bytecode,signers[0]).deploy(6);await token.waitForDeployment();
 const escrow=await new ContractFactory(L.abi,L.bytecode,signers[0]).deploy(await token.getAddress());await escrow.waitForDeployment();
 const unit=x=>parseUnits(String(x),6),hash=x=>keccak256(toUtf8Bytes(x));
 for(let i=1;i<=3;i++){await(await token.mint(addresses[i],unit(1000))).wait();await(await token.connect(signers[i]).approve(await escrow.getAddress(),unit(1000))).wait()}
 const block=await provider.getBlock('latest');await(await escrow.create(addresses[4],block.timestamp+86400,hash('Freight quote A'),addresses.slice(1,4),[60,40,20].map(unit))).wait();
 let history=[],previous=[0,0,0],label='Q-101 · Initial freight quote',termsDocument={encoding:'utf8',text:'Freight quote A'};
 async function state(){const s=await escrow.shipment(1);return{mode:'local',execution:'browser',chainId:1337,id:1,contract:await escrow.getAddress(),token:await token.getAddress(),tokenLabel:'Browser TEST · not official USDG',decimals:6,organizer:addresses[0],payee:s.payee,version:Number(s.version),deadline:Number(s.deadline),status:Number(s.status),termsHash:s.termsHash,total:String(s.total),liability:String(await escrow.totalLiability()),label,previous,termsDocument,history,rows:await Promise.all(addresses.slice(1,4).map(async(address,i)=>{const p=await escrow.positions(1,address);return{name:['Ana · Textiles','Bruno · Ceramics','Carla · Stationery'][i],address,active:p.active,share:String(p.share),cap:String(p.cap),deposited:String(p.deposited),approved:Number(p.approvedVersion),refund:String(await escrow.claimable(address)),balance:String(await token.balanceOf(address))}}))}}
 async function action(x){const c=escrow.connect(signers[x.actor]);let t,newTerms,newLabel,old;
 switch(x.type){case'fund':t=await c.fund(1,unit(x.amount),unit(x.cap));break;case'approve':t=await c.approveQuote(1,x.version);break;case'revoke':t=await c.revoke(1);break;case'claim':t=await c.claim();break;case'cancel':t=await c.cancel(1);break;case'expire':t=await c.expire(1);break;case'settle':t=await c.settle(1,x.version);break;case'revise':{old=await state();const kept=x.shares.map((v,i)=>({v,i})).filter(p=>p.v!==null);newLabel=String(x.label).slice(0,120);newTerms={encoding:'utf8',text:JSON.stringify({reference:newLabel,shares:x.shares,payee:x.payee})};t=await c.revise(1,x.version,x.payee,hash(newTerms.text),kept.map(p=>addresses[p.i+1]),kept.map(p=>unit(p.v)));break;}default:throw Error('Unknown action')}
 const r=await t.wait();if(newTerms){termsDocument=newTerms;label=newLabel;previous=old.rows.map(p=>p.share)}history.unshift({action:x.type,actor:x.actor,hash:r.hash,gas:String(r.gasUsed),block:r.blockNumber});return state();}
 return{state,action,close:()=>chain.disconnect()};
}
