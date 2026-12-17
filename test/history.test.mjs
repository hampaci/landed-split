import {test} from 'node:test';import assert from 'node:assert/strict';import {setup} from './harness.mjs';import {recoverHistory} from '../public/history.js';
test('read-only history reconstructs quote versions and removed buyers, filters shipments, and resumes bounded scans',async()=>{
 const h=await setup(6,421614);try{const e=h.escrow,a=h.addresses,u=h.unit;const id=await h.create();
 await(await e.connect(h.signers[3]).fund(id,u(7),u(30))).wait();
 await(await e.revise(id,1,a[5],h.hash('new payee and membership'),a.slice(1,3),[72,48].map(u))).wait();
 await(await e.connect(h.signers[3]).claim()).wait();await h.create();
 const options={provider:h.provider,contract:e,shipmentId:id,deploymentTransaction:e.deploymentTransaction().hash};
 let c=await recoverHistory({...options,chunkSize:2,maxRequests:1});assert.equal(c.complete,false);
 const firstNext=c.nextBlock;c=await recoverHistory({...options,checkpoint:c});assert.equal(c.complete,true);assert.ok(c.nextBlock>firstNext);
 assert.deepEqual(c.quotes.map(q=>q.version),[1,2]);assert.equal(c.quotes[0].buyers.length,3);assert.equal(c.quotes[1].buyers.length,2);assert.equal(c.quotes[1].payee,a[5]);assert.deepEqual(c.quotes[1].shares,[u(72),u(48)].map(String));
 assert.equal(c.history.filter(r=>r.action==='QuoteChanged').length,2);assert.ok(c.history.some(r=>r.action.includes('across agreements')&&r.account===a[3]));assert.ok(c.history.every(r=>BigInt(r.feeWei)>=0n));
 await(await e.cancel(id)).wait();const refreshed=await recoverHistory({...options,checkpoint:c});assert.ok(refreshed.history.some(r=>r.action==='Cancelled'));assert.equal(refreshed.complete,true);
 await assert.rejects(recoverHistory({...options,deploymentTransaction:h.token.deploymentTransaction().hash}),/does not match/);
 const other=await recoverHistory({...options,shipmentId:2,checkpoint:c});assert.equal(other.quotes.length,1);assert.equal(other.quotes[0].version,1);assert.equal(other.history.some(r=>r.action==='Funded'),false);
 }finally{await h.close()}
});
