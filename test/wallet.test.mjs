import {test} from 'node:test';import assert from 'node:assert/strict';import {setup} from './harness.mjs';import {walletClient,quoteEntries} from '../public/wallet-client.js';
test('wallet EIP-1193 integration: create, exact allowance, versioned funding, settlement/refunds and account/network guards',async()=>{
 const h=await setup(6,421614);try{const abi=h.escrow.interface.fragments,addr=await h.escrow.getAddress();let chainId='0x66eee',changed=false;
 const eip=i=>({request:async x=>x.method==='eth_chainId'?chainId:x.method==='eth_accounts'?[h.addresses[changed?6:i]]:h.chain.request(x)});
 const clients=await Promise.all([0,1,2,3].map(i=>walletClient(eip(i),addr,1,abi))),org=clients[0];
 const members=amounts=>amounts.map((n,i)=>h.addresses[i+1]+', '+n).join('\n');
 await org.execute({type:'create',label:'Synthetic shipping quote',payee:h.addresses[4],members:members([60,40,20]),hours:24});assert.equal(org.id,1);assert.equal((await h.escrow.shipment(1)).termsHash,h.hash(org.termsDocument.text));
 await(await h.token.connect(h.signers[1]).approve(addr,0)).wait();
 for(let i=1;i<=3;i++){const amount=String([0,80,50,23][i]);await clients[i].execute({type:'fund',amount,cap:amount});await clients[i].execute({type:'approve',version:1});}
 assert.ok(clients[1].history.some(x=>x.action==='Approve exact token deposit'));assert.equal(await h.token.allowance(h.addresses[1],addr),0n);
 await org.execute({type:'revise',version:1,label:'Revised synthetic quote',payee:h.addresses[4],members:members([72,48,24])});
 await assert.rejects(clients[3].execute({type:'approve',version:2}));
 chainId='0x1';await assert.rejects(clients[3].execute({type:'fund',amount:'1',cap:'24'}),/Arbitrum Sepolia/);chainId='0x66eee';changed=true;await assert.rejects(clients[3].execute({type:'fund',amount:'1',cap:'24'}),/account changed/);changed=false;
 await clients[3].execute({type:'fund',amount:'1',cap:'24'});for(let i=1;i<=3;i++)await clients[i].execute({type:'approve',version:2});await org.execute({type:'settle',version:2});
 for(let i=1;i<=2;i++)await clients[i].execute({type:'claim'});assert.equal(await h.escrow.totalLiability(),0n);assert.equal(await h.token.balanceOf(addr),0n);
 await org.execute({type:'create',label:'Membership edit',payee:h.addresses[4],members:members([6,4,2]),hours:24});assert.equal(org.id,2);
 await org.execute({type:'revise',version:1,label:'Drop one buyer and retain two',payee:h.addresses[4],members:members([7,5])});assert.equal((await h.escrow.shipment(2)).buyers.length,2);await org.execute({type:'revise',version:2,label:'Restore three and add a fourth',payee:h.addresses[4],members:members([3,3,3,3])});assert.equal((await h.escrow.shipment(2)).buyers.length,4);
 }finally{await h.close()}
});
test('wallet quote validation rejects malformed, duplicate, excessive-precision and oversized lists',()=>{const a='0x0000000000000000000000000000000000000001';assert.throws(()=>quoteEntries(a+', 1\n'+a+', 2',6),/Duplicate/);assert.throws(()=>quoteEntries(a+', 0',6),/positive/);assert.throws(()=>quoteEntries(a+', 0.0000001',6));assert.throws(()=>quoteEntries('not an address, 2',6));assert.throws(()=>quoteEntries(Array.from({length:9},(_,i)=>'0x'+String(i+1).padStart(40,'0')+', 1').join('\n'),6),/one to eight/)});
